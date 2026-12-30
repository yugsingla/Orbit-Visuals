import { html, useEffect, useRef, useState } from "../lib/react.js";
import { projects, stages } from "../content.js";
import { reducedMotion } from "../effects.js";
import { thumbnailProps, youtubeId } from "../youtube.js";

const TRACKS = ["V1 Main cut", "V2 Graphics", "A1 Sound", "Color"];

// What sits on each track at each stage, so the empty tracks show what the stage means.
// v2: pieces as [left %, width %, kind]. A "clip" is a frame of the footage, a "title" is a graphic.
// a1: how loud the sound is (raw recording, then the mix, then the final).
// color: the footage straight from the camera in log, then graded.
const CLIP_SPOTS = [
  [0, 17],
  [20, 17],
  [40, 17],
  [60, 17],
  [80, 18],
];
const MIXED = [
  [0, 22, "clip"],
  [26, 20, "title"],
  [50, 24, "clip"],
  [78, 20, "title"],
];
const STAGE_TRACKS = [
  { v2: CLIP_SPOTS.map(([left, width]) => [left, width, "clip"]), a1: "raw", color: "log" },
  {
    v2: [
      [4, 26, "clip"],
      [34, 30, "clip"],
    ],
    a1: "raw",
    color: "log",
  },
  { v2: MIXED, a1: "mix", color: "log" },
  { v2: MIXED, a1: "mix", color: "graded" },
  { v2: MIXED, a1: "final", color: "graded" },
];

function StageTracks({ stage }) {
  const { v2, a1, color } = STAGE_TRACKS[stage] ?? STAGE_TRACKS[0];
  return html`
    <div className="tl-lane" aria-hidden="true">
      ${v2.map(
        ([left, width, kind], i) => html`
          <span
            key=${left}
            className=${`tl-bit ${kind} ${color}`}
            style=${{ left: `${left}%`, width: `${width}%`, "--shift": `${(i * 29) % 100}%` }}
          />
        `,
      )}
    </div>
    <div className="tl-lane" aria-hidden="true">
      <span className=${`tl-bit wave ${a1}`} />
    </div>
    <div className="tl-lane" aria-hidden="true">
      <span className=${`tl-bit strip ${color}`} />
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
        <span className="mono muted">${project.id}</span>
        <span className="rt"><span className="big">${project.title}</span></span>
        <span className="mono muted view">View</span>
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
          <h2 className="mono label">My best projects</h2>
          <ul className="rows">
            ${projects.map((p) => html`<${ProjectRow} key=${p.id} project=${p} onOpen=${onOpen} />`)}
          </ul>
        </div>
        <div className="tl-frame">
          <div className="tl-bar mono">
            <span>Edit timeline: scroll to scrub</span>
          </div>
          <div className="tl-body">
            <ul className="tl-heads mono">
              ${TRACKS.map((name, i) => html`<li key=${name} className=${i === 3 ? "accent" : ""}>${name}</li>`)}
            </ul>
            <div ref=${playhead} className="tl-playhead" aria-hidden="true" />
            <ol ref=${track} className="tl-track">
              ${stages.map(
                (stage, i) => html`
                  <li key=${stage.title} className="tl-col">
                    <div className=${`tl-clip${i % 2 ? " light" : ""}`}>
                      <span className="mono">${String(i + 1).padStart(2, "0")} / V1</span>
                      <h3>${stage.title}</h3>
                      <p>${stage.text}</p>
                    </div>
                    <${StageTracks} stage=${i} />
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
