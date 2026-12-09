import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { catalogueApi } from "@/lib/api";
import { ScanIsbnDialog } from "./ScanIsbnDialog";

const decode = vi.hoisted(() => vi.fn());
vi.mock("@zxing/browser", () => ({
  BrowserMultiFormatOneDReader: class { decodeFromStream = decode; },
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  decode.mockReset();
});

function show(onAdd = vi.fn()) {
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter>
    <ScanIsbnDialog onClose={vi.fn()} onAdd={onAdd} />
  </MemoryRouter></QueryClientProvider>);
  return onAdd;
}

it("rejects a bad checksum and shows a catalogue match without adding a book", async () => {
  const find = vi.spyOn(catalogueApi, "findDuplicates").mockResolvedValue([
    { id: 7, title: "Matilda", authors: "Roald Dahl", reason: "Same ISBN", publicationYear: 1988 },
  ]);
  const add = show();
  const user = userEvent.setup();
  const isbn = screen.getByRole("textbox", { name: "ISBN" });
  fireEvent.input(isbn, { target: { value: "9780140328722" } });
  await user.click(screen.getByRole("button", { name: "Check My books" }));
  expect(screen.getByText("Enter a valid ISBN from the book.")).toBeInTheDocument();
  expect(find).not.toHaveBeenCalled();
  fireEvent.input(isbn, { target: { value: "978-0-14-032872-1" } });
  await user.click(screen.getByRole("button", { name: "Check My books" }));
  expect(await screen.findByRole("link", { name: "Matilda" })).toHaveAttribute("href", "/catalogue/7");
  expect(find).toHaveBeenCalledWith(expect.objectContaining({ isbn: "9780140328721" }));
  expect(add).not.toHaveBeenCalled();
});

it("gives a new book's ISBN to the review form only on request", async () => {
  vi.spyOn(catalogueApi, "findDuplicates").mockResolvedValue([]);
  const add = show();
  fireEvent.input(screen.getByRole("textbox", { name: "ISBN" }), { target: { value: "0140328726" } });
  await userEvent.click(screen.getByRole("button", { name: "Check My books" }));
  const review = await screen.findByRole("button", { name: "Review a new book" });
  expect(add).not.toHaveBeenCalled();
  await userEvent.click(review);
  await waitFor(() => expect(add).toHaveBeenCalledExactlyOnceWith("0140328726"));
});

it("uses the phone camera locally and releases it after reading an ISBN", async () => {
  vi.stubGlobal("isSecureContext", true);
  const stopTrack = vi.fn();
  const stopDecoder = vi.fn();
  const stream = { getTracks: () => [{ stop: stopTrack }] };
  const media = { getUserMedia: vi.fn().mockResolvedValue(stream) };
  const mediaDescriptor = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: media });
  let read: ((result: { getText: () => string }) => void) | undefined;
  decode.mockImplementation(async (_stream, _video, callback) => {
    read = callback;
    return { stop: stopDecoder };
  });
  try {
    show();
    await userEvent.click(screen.getByRole("button", { name: "Start camera" }));
    await waitFor(() => expect(decode).toHaveBeenCalledTimes(1));
    expect(media.getUserMedia).toHaveBeenCalledWith({ video: { facingMode: { ideal: "environment" } }, audio: false });
    act(() => read?.({ getText: () => "9780140328721" }));
    expect(screen.getByRole("textbox", { name: "ISBN" })).toHaveValue("9780140328721");
    expect(stopTrack).toHaveBeenCalled();
    expect(stopDecoder).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Start camera" })).toBeInTheDocument();
  } finally {
    if (mediaDescriptor) Object.defineProperty(navigator, "mediaDevices", mediaDescriptor);
    else Reflect.deleteProperty(navigator, "mediaDevices");
  }
});
