import { html, useEffect, useRef } from "../lib/react.js";
import { about, hero, profile } from "../content.js";
import { reducedMotion } from "../effects.js";

// Turns **words** into highlighted text.
const highlight = (text) =>
  text.split("**").map((part, i) => (i % 2 ? html`<mark key=${i} className="hl">${part}</mark>` : part));

// Lights up the marked words in red, one after another, when their paragraph scrolls into view.
function useHighlights(box) {
  useEffect(() => {
    const paragraphs = [...box.current.querySelectorAll("p")];
    const light = (p) =>
      p.querySelectorAll(".hl").forEach((mark, i) => {
        mark.style.setProperty("--hd", `${300 + i * 450}ms`);
        mark.classList.add("lit");
      });
    if (reducedMotion()) return paragraphs.forEach(light);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          light(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.7 },
    );
    paragraphs.forEach((p) => observer.observe(p));
    return () => observer.disconnect();
  }, []);
}

export function About() {
  const last = about.paragraphs.length - 1;
  const body = useRef(null);
  useHighlights(body);

  return html`
    <section id="about" className="sec about">
      <div className="about-head">
        <h2 className="mono label">About</h2>
        <h3 className="big2">${about.title}</h3>
      </div>
      <div ref=${body} className="about-body">
        ${about.paragraphs.map(
          (text, i) => html`<p key=${i} className=${`copy${i === last ? "" : " muted"}`}>${highlight(text)}</p>`,
        )}
      </div>
      <figure className="portrait">
        <img src=${profile.photo} alt=${`Illustrated portrait of ${profile.name}, ${hero.role.toLowerCase()}, wearing red headphones`} width="900" height="1200" loading="lazy" draggable="false" />
      </figure>
      <dl className="stats wide">
        ${about.stats.map(
          ({ label, value }) => html`
            <div key=${label}>
              <dt className="mono muted">${label}</dt>
              <dd className="big">${value}</dd>
            </div>
          `,
        )}
      </dl>
      <div className="wide tools-box">
        <h3 className="mono label">Tools</h3>
        <ul className="tools">
          ${about.tools.map((tool) => html`<li key=${tool} className="mono">${tool}</li>`)}
        </ul>
      </div>
    </section>
  `;
}
