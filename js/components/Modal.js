import { html, useEffect, useRef } from "../lib/react.js";

// Full-screen overlay. Closes with Esc, the button, or (lightbox only) a click outside the video.
export function Modal({ label, onClose, lightbox, children }) {
  const closeButton = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("modal-open");
    closeButton.current.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && document.activeElement === closeButton.current) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("modal-open");
      document.body.style.overflow = overflow;
      previousFocus?.focus?.();
    };
  }, []);

  const onBackdrop = (e) => {
    if (e.target === e.currentTarget || e.target.classList.contains("lb-box")) onClose();
  };

  return html`
    <div
      className=${lightbox ? "modal lb" : "modal"}
      role="dialog"
      aria-modal="true"
      aria-label=${label}
      onClick=${lightbox ? onBackdrop : undefined}
    >
      ${
        lightbox
          ? html`
              <button ref=${closeButton} className="lb-x" onClick=${onClose} aria-label="Close">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            `
          : html`<button ref=${closeButton} className="btn modal-close" onClick=${onClose}>Close (Esc)</button>`
      }
      ${children}
    </div>
  `;
}
