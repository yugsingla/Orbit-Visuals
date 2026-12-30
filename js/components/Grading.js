import { html, useEffect, useRef, useState } from "../lib/react.js";
import { grading } from "../content.js";
import { reducedMotion } from "../effects.js";

const easeOut = (n) => 1 - Math.pow(1 - n, 3);
const easeInOut = (n) => (n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2);

// Before and after slider. Plays a short wipe the first time it is seen.
export function Grading() {
  const [split, setSplit] = useState(50);
  const box = useRef(null);
  const touched = useRef(false);

  useEffect(() => {
    if (reducedMotion()) return;
    const wipeIn = 1100;
    const settle = 1000;
    let frame = 0;
    setSplit(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          if (touched.current) return;
          const t = now - start;
          if (t >= wipeIn + settle) return setSplit(50);
          setSplit(t < wipeIn ? 100 * easeOut(t / wipeIn) : 100 - 50 * easeInOut((t - wipeIn) / settle));
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(box.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const drag = (e) => {
    const { left, width } = box.current.getBoundingClientRect();
    setSplit(Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100)));
  };

  return html`
    <section id="grade" className="sec grade">
      <div>
        <h2 className="mono label">Color grading</h2>
        <h3 className="big2">${grading.title}</h3>
        <p className="muted copy">${grading.text}</p>
      </div>
      <div
        ref=${box}
        className="ba"
        onPointerDown=${(e) => {
          touched.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove=${(e) => e.buttons && drag(e)}
      >
        <div className="frame">
          <img src=${grading.before} alt="Flat log footage of a photographer in an autumn forest, before color grading" width="1920" height="1080" loading="lazy" draggable="false" />
          <span className="mono tag r">Log</span>
        </div>
        <div className="frame" style=${{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <img src=${grading.after} alt="The same autumn forest shot after color grading by Yug Singla" width="1920" height="1080" loading="lazy" draggable="false" />
          <span className="mono tag">Graded</span>
        </div>
        <div className="divider" style=${{ left: `${split}%` }}>
          <span className="knob" aria-hidden="true">◂▸</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value=${Math.round(split)}
          onChange=${(e) => {
            touched.current = true;
            setSplit(+e.target.value);
          }}
          aria-label="Compare log and graded"
          className="range"
        />
      </div>
    </section>
  `;
}
