import { html, useEffect, useRef, useState } from "../lib/react.js";
import { profile } from "../content.js";
import { reducedMotion } from "../effects.js";

const LINKS = [
  ["work", "Work"],
  ["process", "Process"],
  ["grade", "Color"],
  ["about", "About"],
  ["contact", "Contact"],
];

// Running timecode at 24 frames per second, counted from page load.
function Timecode() {
  const ref = useRef(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const start = performance.now();
    const pad = (n) => String(n).padStart(2, "0");
    const timer = setInterval(() => {
      const frames = Math.floor(((performance.now() - start) / 1000) * 24);
      const seconds = Math.floor(frames / 24);
      const minutes = Math.floor(seconds / 60);
      ref.current.textContent = [Math.floor(minutes / 60), minutes % 60, seconds % 60, frames % 24].map(pad).join(":");
    }, 80);
    return () => clearInterval(timer);
  }, []);

  return html`<span ref=${ref} className="mono tc" aria-hidden="true">00:00:00:00</span>`;
}

export function Nav() {
  const [open, setOpen] = useState(false);

  return html`
    <header className="nav">
      <div className="nav-l">
        <span className="rec" aria-hidden="true" />
        <span className="mono">${profile.brand} / Remote</span>
      </div>
      <div className="nav-r">
        <${Timecode} />
        <nav className="links" aria-label="Primary">
          ${LINKS.map(([id, label]) => html`<a key=${id} href=${`#${id}`}>${label}</a>`)}
        </nav>
        <button className="burger" aria-expanded=${open} aria-controls="mnav" onClick=${() => setOpen(!open)}>
          ${open ? "Close" : "Menu"}
        </button>
      </div>
      ${
        open &&
        html`
          <nav id="mnav" className="mnav" aria-label="Mobile">
            ${LINKS.map(
              ([id, label]) => html`<a key=${id} href=${`#${id}`} onClick=${() => setOpen(false)}>${label}</a>`,
            )}
          </nav>
        `
      }
    </header>
  `;
}
