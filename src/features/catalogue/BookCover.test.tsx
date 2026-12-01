import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BookCover } from "./BookCover";
import { appApi, catalogueApi } from "@/lib/api";
import { fetchIsbnCover, prepareImage } from "@/lib/images";
import { coverLookupOptions } from "@/lib/coverLookup";

vi.mock("@/lib/api", () => ({ appApi: { setting: vi.fn() }, catalogueApi: { getCover: vi.fn(), setCover: vi.fn() }, toApiError: (error: Error) => ({ message: error.message }) }));
vi.mock("@/lib/images", () => ({ fetchIsbnCover: vi.fn(), prepareImage: vi.fn() }));
function mount({ editable = true, compact = false, isbn = "9780140328721" as string | null } = {}, client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })) {
  return render(<QueryClientProvider client={client}>
    <BookCover id={1} title="Matilda" isbn={isbn} editable={editable} compact={compact} />
  </QueryClientProvider>);
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(appApi.setting).mockResolvedValue(null);
  vi.mocked(catalogueApi.getCover).mockResolvedValue(null);
  vi.mocked(catalogueApi.setCover).mockResolvedValue(undefined);
  vi.mocked(fetchIsbnCover).mockResolvedValue("cover-png");
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
});
describe("BookCover", () => {
  it("keeps saved covers and manual uploads available when lookups are off", async () => {
    vi.mocked(appApi.setting).mockResolvedValue("false");
    vi.mocked(catalogueApi.getCover).mockResolvedValue("saved-png");
    vi.mocked(prepareImage).mockResolvedValue("uploaded-png");
    mount();
    expect(await screen.findByAltText("Cover of Matilda")).toHaveAttribute("src", "data:image/png;base64,saved-png");
    await userEvent.upload(screen.getByLabelText("Choose book cover"), new File(["png"], "cover.png", { type: "image/png" }));
    await waitFor(() => expect(catalogueApi.setCover).toHaveBeenCalledWith(1, "uploaded-png"));
    expect(fetchIsbnCover).not.toHaveBeenCalled();
  });

  it("waits for the library preference before making an external request", async () => {
    let finish!: (value: string | null) => void;
    vi.mocked(appApi.setting).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    mount();
    await screen.findByText("No cover available");
    expect(fetchIsbnCover).not.toHaveBeenCalled();
    await act(async () => finish("false"));
    await screen.findByText("Online cover lookups are turned off in Library Settings.");
    expect(fetchIsbnCover).not.toHaveBeenCalled();
  });

  it("does not save a late download after the switch is turned off", async () => {
    let finish!: (value: string) => void;
    vi.mocked(fetchIsbnCover).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const client = new QueryClient();
    mount({}, client);
    await waitFor(() => expect(fetchIsbnCover).toHaveBeenCalledOnce());
    act(() => client.setQueryData(coverLookupOptions.queryKey, false));
    await act(async () => finish("late-png"));
    await screen.findByText("Online cover lookups are turned off in Library Settings.");
    expect(catalogueApi.setCover).not.toHaveBeenCalled();
    expect(screen.queryByAltText("Cover of Matilda")).not.toBeInTheDocument();
  });

  it("fails closed if the library preference cannot be read", async () => {
    vi.mocked(appApi.setting).mockRejectedValue(new Error("Unavailable"));
    const client = new QueryClient();
    mount({}, client);
    await waitFor(() => expect(client.getQueryState(coverLookupOptions.queryKey)?.status).toBe("error"));
    expect(fetchIsbnCover).not.toHaveBeenCalled();
    expect(screen.queryByAltText("Cover of Matilda")).not.toBeInTheDocument();
  });

  it("does not download or offer retry when online cover lookups are disabled", async () => {
    vi.mocked(appApi.setting).mockResolvedValue("false");
    mount();
    expect(await screen.findByText("Online cover lookups are turned off in Library Settings.")).toBeInTheDocument();
    expect(fetchIsbnCover).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Retry ISBN cover" })).not.toBeInTheDocument();
    expect(screen.queryByAltText("Cover of Matilda")).not.toBeInTheDocument();
  });

  it("shows a saved cover without contacting the ISBN provider", async () => {
    vi.mocked(catalogueApi.getCover).mockResolvedValue("saved-png");
    mount();
    expect(await screen.findByAltText("Cover of Matilda")).toHaveAttribute("src", "data:image/png;base64,saved-png");
    expect(fetchIsbnCover).not.toHaveBeenCalled();
  });
  it("automatically retrieves and saves an ISBN cover for offline reuse", async () => {
    vi.mocked(catalogueApi.setCover).mockImplementation(async () => { vi.mocked(catalogueApi.getCover).mockResolvedValue("cover-png"); });
    mount();
    expect(await screen.findByAltText("Cover of Matilda")).toHaveAttribute("src", "data:image/png;base64,cover-png");
    expect(fetchIsbnCover).toHaveBeenCalledWith("9780140328721");
    expect(catalogueApi.setCover).toHaveBeenCalledWith(1, "cover-png");
  });
  it("shows covers in compact catalogue rows without requiring write permission", async () => {
    mount({ editable: false, compact: true });
    expect(await screen.findByAltText("Cover of Matilda")).toBeInTheDocument();
    expect(catalogueApi.setCover).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: "Book cover" })).not.toBeInTheDocument();
  });
  it("tries a direct ISBN image after download conversion fails and explains failure with retry", async () => {
    const user = userEvent.setup();
    vi.mocked(fetchIsbnCover).mockRejectedValueOnce(new Error("Cover download failed"));
    mount({ editable: false });
    const direct = await screen.findByAltText("Cover of Matilda");
    expect(direct).toHaveAttribute("src", "https://covers.openlibrary.org/b/isbn/9780140328721-M.jpg?default=false");
    fireEvent.error(direct);
    expect(await screen.findByText("No cover available")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Cover download failed");
    await user.click(screen.getByRole("button", { name: "Retry ISBN cover" }));
    await waitFor(() => expect(screen.getByAltText("Cover of Matilda")).toHaveAttribute("src", "data:image/png;base64,cover-png"));
  });
  it("shows a useful placeholder when no ISBN or saved cover exists", async () => {
    mount({ isbn: null });
    expect(await screen.findByText("No cover available")).toBeInTheDocument();
    expect(fetchIsbnCover).not.toHaveBeenCalled();
  });
});
