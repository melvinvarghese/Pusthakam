import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import type { IScannerControls } from "@zxing/browser";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { catalogueApi, toApiError } from "@/lib/api";
import { normalizeIsbn } from "@/lib/isbnLookup";

function validIsbn(value: string): string | null {
  const isbn = normalizeIsbn(value);
  if (!isbn) return null;
  if (isbn.length === 10) {
    const sum = [...isbn].reduce((total, digit, i) => total + (digit === "X" ? 10 : Number(digit)) * (10 - i), 0);
    return sum % 11 === 0 ? isbn : null;
  }
  const sum = [...isbn].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return /^97[89]/.test(isbn) && sum % 10 === 0 ? isbn : null;
}

async function isbnReader() {
  const [{ BrowserMultiFormatOneDReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
    import("@zxing/browser"), import("@zxing/library"),
  ]);
  return new BrowserMultiFormatOneDReader(new Map<import("@zxing/library").DecodeHintType, unknown>([
    [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]],
    [DecodeHintType.TRY_HARDER, true],
  ]));
}

export function ScanIsbnDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (isbn: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const camera = useRef<{ attempt: number; stream?: MediaStream; controls?: IScannerControls }>({ attempt: 0 });
  const [isbn, setIsbn] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [readingPhoto, setReadingPhoto] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const canUseCamera = window.isSecureContext && typeof navigator.mediaDevices?.getUserMedia === "function";
  const lookup = useMutation({
    mutationFn: (checked: string) => catalogueApi.findDuplicates({
      id: null, title: "", isbn: checked, firstAuthor: null, publicationYear: null,
    }),
  });

  function releaseCamera() {
    const active = camera.current;
    active.controls?.stop();
    active.stream?.getTracks().forEach((track) => track.stop());
    camera.current = { attempt: active.attempt + 1 };
  }
  useEffect(() => releaseCamera, []);

  function stopCamera() {
    releaseCamera();
    setCameraOn(false);
  }

  async function readPhoto(file: File) {
    stopCamera();
    const attempt = camera.current.attempt;
    lookup.reset();
    setMessage(null);
    if (file.size > 20 * 1024 * 1024) {
      setMessage("Choose a photo smaller than 20 MB.");
      return;
    }
    setReadingPhoto(true);
    try {
      const reader = await isbnReader();
      const bitmap = await createImageBitmap(file);
      try {
        if (camera.current.attempt !== attempt) return;
        const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not read image");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const scanned = validIsbn(reader.decodeFromCanvas(canvas).getText());
        if (!scanned) throw new Error("No ISBN found");
        setIsbn(scanned);
        setMessage("ISBN detected. Check it against My books.");
      } finally {
        bitmap.close();
      }
    } catch {
      if (camera.current.attempt === attempt) {
        setMessage("Could not read an ISBN from this photo. Try a close, level photo of the barcode or enter the ISBN below.");
      }
    } finally {
      if (camera.current.attempt === attempt) setReadingPhoto(false);
    }
  }

  async function startCamera() {
    const attempt = ++camera.current.attempt;
    setMessage(null);
    setCameraOn(true);
    try {
      const reader = await isbnReader();
      if (camera.current.attempt !== attempt) return;
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (camera.current.attempt !== attempt) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      camera.current.stream = stream;
      const controls = await reader.decodeFromStream(stream, video.current ?? undefined, (result) => {
        if (camera.current.attempt !== attempt || !result) return;
        const scanned = validIsbn(result.getText());
        if (!scanned) return;
        setIsbn(scanned);
        setMessage("ISBN detected. Check it against My books.");
        lookup.reset();
        stopCamera();
      });
      if (camera.current.attempt !== attempt) controls.stop();
      else camera.current.controls = controls;
    } catch {
      if (camera.current.attempt === attempt) {
        stopCamera();
        setMessage("Could not open the camera. You can enter the ISBN below.");
      }
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = validIsbn(isbn);
    if (!checked) return setMessage("Enter a valid ISBN from the book.");
    stopCamera();
    setMessage(null);
    lookup.mutate(checked);
  }

  return <Modal title="Scan or enter ISBN" onClose={onClose}>
    <div className="space-y-4">
      {canUseCamera ? <>
        <Button disabled={lookup.isPending || readingPhoto} onClick={() => { if (cameraOn) stopCamera(); else void startCamera(); }}>
          {cameraOn ? "Stop camera" : "Start camera"}
        </Button>
        {cameraOn && <p className="text-sm text-muted">Point the rear camera at the ISBN barcode on the book.</p>}
      </> : <p className="text-sm text-muted">Live scanning requires HTTPS. You can still take or choose a barcode photo.</p>}
      <video hidden={!cameraOn} ref={video} muted playsInline className="w-full rounded-md bg-ink" aria-label="ISBN scanner preview" />
      <TextField label="Take or choose a barcode photo" type="file" accept="image/*" capture="environment"
        disabled={readingPhoto || lookup.isPending} onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void readPhoto(file);
        }} />
      {readingPhoto && <p role="status">Reading barcode photo…</p>}
      <form onSubmit={submit} className="space-y-3">
        <TextField label="ISBN" value={isbn} disabled={readingPhoto} onChange={(event) => { setIsbn(event.target.value); lookup.reset(); setMessage(null); }} maxLength={40} required />
        <Button type="submit" disabled={lookup.isPending || readingPhoto}>{lookup.isPending ? "Checking…" : "Check My books"}</Button>
      </form>
      {message && <p role="status">{message}</p>}
      {lookup.error && <p role="alert" className="text-danger">{toApiError(lookup.error).message}</p>}
      {lookup.data && (lookup.data.length > 0 ? <div>
        <h3 className="font-semibold">Already in My books</h3>
        <ul className="list-disc pl-5">
          {lookup.data.map((book) => <li key={book.id}>
            <Link to={`/catalogue/${book.id}`} onClick={onClose} className="text-primary underline">{book.title}</Link>
            {book.authors && ` · ${book.authors}`}
          </li>)}
        </ul>
      </div> : <div className="space-y-2">
        <p>There’s no matching book in My books.</p>
        <Button onClick={() => { if (lookup.variables) onAdd(lookup.variables); }}>Review a new book</Button>
      </div>)}
    </div>
  </Modal>;
}
