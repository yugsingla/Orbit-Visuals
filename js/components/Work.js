import { html, useEffect, useRef, useState } from "../lib/react.js";
import { projects, stages } from "../content.js";
import { reducedMotion } from "../effects.js";
import { thumbnailProps, youtubeId } from "../youtube.js";

const TRACKS = ["V1 Main cut", "V2 Graphics", "A1 Sound", "Color"];

// What each track holds at each stage, as [start, width] in percent. The timeline fills up
// as the edit moves forward: graphics and sound arrive in the fine cut, color in the grade.
const CLIPS = [
  { graphics: [], sound: [], color: [] },
  { graphics: [], sound: [[0, 46]], color: [] },
  { graphics: [[6, 24], [52, 34]], sound: [[0, 100]], color: [] },
  { graphics: [[0, 32], [44, 42]], sound: [[0, 100]], color: [[0, 100]] },
  { graphics: [[0, 100]], sound: [[0, 100]], color: [[0, 100]] },
];

function Lane({ kind, clips }) {
  return html`
    <div className="tl-lane" aria-hidden="true">
      ${clips.map(
        ([left, width]) =>
          html`<span key=${left} className=${`tl-bit ${kind}`} style=${{ left: `${left}%`, width: `${width}%` }} />`,
      )}
    </div>
  `;
}

// One project. Hovering shows the thumbnail, then a muted preview behind the title.
function ProjectRow({ project, onOpen }) {
  const [hot, setHot] = useState(false);
  const [preview, setPreview] = useState(false);
  const [ready, setReady] = useState(false);
  const timer = useRef(0);
  const id = youtubeId(project.video);

  const enter = () => {
    setHot(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPreview(true), 450);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setHot(false);
    setPreview(false);
    setReady(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return html`
    <li>
      <button
        className=${`row${hot ? " hot" : ""}`}
        onClick=${() => {
          leave();
          onOpen(project);
        }}
        onPointerEnter=${(e) => e.pointerType === "mouse" && enter()}
        onPointerLeave=${leave}
        onFocus=${enter}
        onBlur=${leave}
      >
        <span className="row-bg" aria-hidden="true">
          <img ...${thumbnailProps(id)} />
          ${
            preview &&
            html`
              <iframe
                className=${ready ? "rdy" : ""}
                onLoad=${() => setTimeout(() => setReady(true), 600)}
                tabindex=${-1}
                title=""
                src=${`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&modestbranding=1&rel=0&playsinline=1&disablekb=1&iv_load_policy=3`}
                allow="autoplay; encrypted-media"
              />
            `
          }
          <span className="row-shade" />
        </span>
        <span className="row-thumb"><img ...${thumbnailProps(id)} /></span>
        <span className="rt"><span className="big">${project.title}</span></span>
        <span className="view">View</span>
      </button>
    </li>
  `;
}

const clamp = (n) => Math.min(1, Math.max(0, n));
const easeInOut = (n) => (1 - Math.cos(Math.PI * n)) / 2;

// While the section is pinned, scrolling moves the timeline and its playhead.
function useTimelineScrub(section, track, playhead) {
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia("(min-width:761px)").matches) return;
    // The track slides between these two points. The playhead travels before and after them.
    const from = 0.12;
    const to = 0.78;
    let frame = 0;
    let last = 0;

    const readScroll = () => {
      const lead = window.innerHeight * 0.45;
      const { top } = section.current.getBoundingClientRect();
      return clamp((lead - top) / (section.current.offsetHeight - window.innerHeight + lead));
    };

    const draw = (p) => {
      const body = track.current.parentElement;
      const start = body.querySelector(".tl-heads").offsetWidth;
      const rest = playhead.current.offsetLeft;
      const end = body.clientWidth - 9;
      const overflow = Math.max(0, track.current.scrollWidth - (body.clientWidth - start));
      track.current.style.transform = `translateX(${-clamp((p - from) / (to - from)) * overflow}px)`;

      let x = rest;
      if (p < from) x = start + (rest - start) * easeInOut(p / from);
      else if (p > to) x = rest + (end - rest) * easeInOut((p - to) / (1 - to));
      playhead.current.style.transform = `translateX(${x - rest}px)`;

      // Light up the stage under the playhead.
      const line = playhead.current.getBoundingClientRect().left;
      const columns = [...track.current.children];
      const under = columns.findLastIndex((col) => col.getBoundingClientRect().left <= line);
      columns.forEach((col, i) => col.classList.toggle("on", i === Math.max(0, under)));
    };

    let target = readScroll();
    let current = target;

    const tick = (now) => {
      frame = 0;
      const dt = Math.min(64, now - (last || now));
      last = now;
      const distance = target - current;
      if (Math.abs(distance) < 3e-4) {
        current = target;
        last = 0;
      } else {
        current += distance * (1 - Math.exp(-dt / 70));
        frame = requestAnimationFrame(tick);
      }
      draw(current);
    };
    const onScroll = () => {
      target = readScroll();
      frame ||= requestAnimationFrame(tick);
    };

    draw(current);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
}

export function Work({ onOpen }) {
  const section = useRef(null);
  const track = useRef(null);
  const playhead = useRef(null);
  useTimelineScrub(section, track, playhead);

  return html`
    <section id="work" ref=${section} className="pin">
      <span id="process" className="anchor" />
      <div className="pin-stage">
        <div className="pin-work">
          <h2 className="work-title">Selected work</h2>
          <ul className="rows">
            ${projects.map((p) => html`<${ProjectRow} key=${p.id} project=${p} onOpen=${onOpen} />`)}
          </ul>
        </div>
        <div className="tl-frame">
          <div className="tl-bar">
            <span>Edit timeline: scroll to scrub</span>
            <span className="muted">${stages.length} stages</span>
          </div>
          <div className="tl-body">
            <ul className="tl-heads">
              ${TRACKS.map((name) => html`<li key=${name}>${name}</li>`)}
            </ul>
            <div ref=${playhead} className="tl-playhead" aria-hidden="true" />
            <ol ref=${track} className="tl-track">
              ${stages.map(
                (stage, i) => html`
                  <li key=${stage.title} className="tl-col">
                    <div className="tl-clip">
                      <h3>${stage.title}</h3>
                      <p>${stage.text}</p>
                    </div>
                    <${Lane} kind="graphics" clips=${CLIPS[i]?.graphics ?? []} />
                    <${Lane} kind="sound" clips=${CLIPS[i]?.sound ?? []} />
                    <${Lane} kind="color" clips=${CLIPS[i]?.color ?? []} />
                  </li>
                `,
              )}
            </ol>
          </div>
        </div>
      </div>
    </section>
  `;
}
