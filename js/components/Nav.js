import { html, useEffect, useRef, useState } from "../lib/react.js";
import { profile } from "../content.js";

const LINKS = [
  ["work", "Work"],
  ["process", "Process"],
  ["grade", "Color"],
  ["about", "About"],
  ["contact", "Contact"],
];

// Timecode at 24 frames per second. Scrolling the page scrubs it, from 0 to 1 minute.
function Timecode() {
  const ref = useRef(null);

  useEffect(() => {
    let frame = 0;
    const pad = (n) => String(n).padStart(2, "0");
    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const frames = Math.round((range > 0 ? Math.min(1, window.scrollY / range) : 0) * 60 * 24);
      const seconds = Math.floor(frames / 24);
      ref.current.textContent = [0, Math.floor(seconds / 60), seconds % 60, frames % 24].map(pad).join(":");
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return html`<span ref=${ref} className="tc" aria-hidden="true">00:00:00:00</span>`;
}

export function Nav() {
  const [open, setOpen] = useState(false);

  return html`
    <header className="nav">
      <div className="nav-l">
        <span className="rec" aria-hidden="true" />
        <span className="brand">${profile.brand}</span>
        <span className="muted remote">Remote</span>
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
