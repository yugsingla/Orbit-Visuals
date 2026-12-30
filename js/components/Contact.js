import { html } from "../lib/react.js";
import { contact, profile } from "../content.js";

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" };
const instagram = profile.socials.find((s) => s.label === "Instagram");
const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(contact.emailSubject)}&body=${encodeURIComponent(contact.emailBody)}`;

// "https://www.instagram.com/some_name/" -> "@some_name"
const handle = (url) => `@${url.replace(/\/+$/, "").split("/").pop()}`;

export function Contact() {
  const details = [
    ["Email", html`<a href=${`mailto:${profile.email}`}>${profile.email}</a>`],
    ...profile.socials.map((s) => [
      s.label,
      html`<a href=${s.href} ...${EXTERNAL}>${s === instagram ? handle(s.href) : profile.name}</a>`,
    ]),
    ["Location", profile.location],
    ["Availability", profile.availability],
  ];

  return html`
    <section id="contact" className="sec contact">
      <div className="ct-main">
        <h2 className="mono label">Contact</h2>
        <h3 className="ct-title">${contact.title}</h3>
        <p className="ct-copy muted">${contact.text}</p>
        <dl className="ct-info">
          ${details.map(
            ([label, value]) => html`
              <div key=${label}>
                <dt className="mono">${label}</dt>
                <dd>${value}</dd>
              </div>
            `,
          )}
        </dl>
      </div>
      <aside className="ct-card">
        <h3>Get in touch</h3>
        <p className="muted">Have a project in mind?</p>
        <p className="muted">Let's talk.</p>
        <div className="ct-meta">
          <span className="mono muted">Average response time</span>
          <span className="mono">${contact.responseTime}</span>
        </div>
        ${instagram && html`<a className="btn primary" href=${instagram.href} ...${EXTERNAL}>Chat on Instagram</a>`}
        <a className="btn" href=${gmail} ...${EXTERNAL}>Send an email</a>
      </aside>
      <footer className="ct-foot">
        <div>
          <span className="mono ct-brand">${profile.brand}</span>
          <span className="muted">${contact.footer}</span>
        </div>
        <span className="muted">© ${new Date().getFullYear()} ${profile.name}. All rights reserved.</span>
      </footer>
    </section>
  `;
}
