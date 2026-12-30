import { html, useEffect, useState } from "../lib/react.js";
import { profile } from "../content.js";

const LINKS = [
  ["work", "Work"],
  ["process", "Process"],
  ["grade", "Color"],
  ["about", "About"],
  ["contact", "Contact"],
];

// Which section is on screen, so its link can light up.
function useActiveSection() {
  const [active, setActive] = useState("");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = "";
      for (const [id] of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return active;
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  return html`
    <header className="nav">
      <a
        className="nav-brand"
        href="./"
        onClick=${(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        ${profile.brand}
        <span className="nav-name">${profile.name}</span>
      </a>
      <div className="nav-r">
        <nav className="links" aria-label="Primary">
          ${LINKS.map(
            ([id, label]) =>
              html`<a key=${id} href=${`#${id}`} aria-current=${active === id ? "true" : undefined}>${label}</a>`,
          )}
        </nav>
        <button className="burger" aria-expanded=${open} aria-controls="mnav" onClick=${() => setOpen(!open)}>
          ${open ? "Close" : "Menu"}
        </button>
      </div>
      <span className="nav-prog" aria-hidden="true" />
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
