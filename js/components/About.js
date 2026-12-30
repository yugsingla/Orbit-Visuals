import { html } from "../lib/react.js";
import { about, profile } from "../content.js";

// Turns **words** into highlighted text.
const highlight = (text) =>
  text.split("**").map((part, i) => (i % 2 ? html`<mark key=${i} className="hl">${part}</mark>` : part));

export function About() {
  const last = about.paragraphs.length - 1;

  return html`
    <section id="about" className="sec about">
      <div className="about-head">
        <h2 className="mono label">About</h2>
        <h3 className="big2">${about.title}</h3>
      </div>
      <div className="about-body">
        ${about.paragraphs.map(
          (text, i) => html`<p key=${i} className=${`copy${i === last ? "" : " muted"}`}>${highlight(text)}</p>`,
        )}
      </div>
      <figure className="portrait">
        <img src=${profile.photo} alt=${`Portrait of ${profile.name}`} loading="lazy" draggable="false" />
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
      <div className="wide">
        <h3 className="mono label">Tools</h3>
        <ul className="tools">
          ${about.tools.map((tool) => html`<li key=${tool} className="mono">${tool}</li>`)}
        </ul>
      </div>
    </section>
  `;
}
