import { createRoot, Fragment, html, useEffect, useState } from "./lib/react.js";
import { profile } from "./content.js";
import { useReveal, useScrollProgress, useSmoothWheel } from "./effects.js";
import { Cursor } from "./components/Cursor.js";
import { Nav } from "./components/Nav.js";
import { Hero } from "./components/Hero.js";
import { Work } from "./components/Work.js";
import { Grading } from "./components/Grading.js";
import { About } from "./components/About.js";
import { Contact } from "./components/Contact.js";
import { Modal } from "./components/Modal.js";
import { VideoEmbed } from "./components/VideoEmbed.js";

function App() {
  const [reelOpen, setReelOpen] = useState(false);
  const [project, setProject] = useState(null);

  useReveal();
  useScrollProgress();
  useSmoothWheel();

  // Space bar opens the showreel, unless something on the page has focus.
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.code === "Space" && !reelOpen && !project && (tag === "BODY" || !tag)) {
        e.preventDefault();
        setReelOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reelOpen, project]);

  return html`
    <${Fragment}>
      <div className="grain" aria-hidden="true" />
      <${Cursor} />
      <a className="skip" href="#work">Skip to work</a>
      <${Nav} />
      <main>
        <${Hero} />
        <${Work} onOpen=${setProject} />
        <${Grading} />
        <${About} />
        <${Contact} />
      </main>
      ${
        reelOpen &&
        html`
          <${Modal} label="Showreel" onClose=${() => setReelOpen(false)}>
            <${VideoEmbed} url=${profile.showreel} title="Video" className="mvid" muted />
          <//>
        `
      }
      ${
        project &&
        html`
          <${Modal} label=${`${project.title} video`} onClose=${() => setProject(null)} lightbox>
            <div className="lb-box">
              <${VideoEmbed} url=${project.video} title=${`${project.title} video`} className="lb-vid" />
            </div>
          <//>
        `
      }
    <//>
  `;
}

createRoot(document.getElementById("root")).render(html`<${App} />`);
