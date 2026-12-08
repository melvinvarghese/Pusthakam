import { openExternal } from "@/lib/api";
import { supportUrl, type CopyrightPlacement } from "@/lib/copyright";

export function CopyrightNotice({ placement }: { placement: CopyrightPlacement }) {
  const href = supportUrl(placement);

  return (
    <span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title="Pusthakam support and documentation"
        className="underline decoration-current/40 underline-offset-2 transition-colors hover:text-white hover:decoration-current"
        onClick={(e) => {
          e.preventDefault();
          void openExternal(href);
        }}
      >
        © Pusthakam
      </a>
    </span>
  );
}
