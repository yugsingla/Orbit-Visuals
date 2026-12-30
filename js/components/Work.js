import { html, useEffect, useRef, useState } from "../lib/react.js";
import { projects, stages } from "../content.js";
import { reducedMotion } from "../effects.js";
import { thumbnailProps, youtubeId } from "../youtube.js";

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
      </button>
    </li>
  `;
}

const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a + (b - a) * t;
// How far along we are between two points, eased at both ends.
const ease = (n, from, to) => {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};

const TRACKS = ["The process", "V1 Video", "A1 Sound", "A2 Sound"];

// The six shots of the little edit under the cards. Numbers are % of the timeline.
// raw: [left, width] as it comes off the camera. trim: [left, width] once the slack is cut off both ends.
// level: how loud it was recorded. look: which part of the frame it shows.
const SHOTS = [
  { raw: [0, 15], trim: [2, 11], level: 0.9, look: "8% 30%" },
  { raw: [17, 12], trim: [18, 9], level: 0.4, look: "50% 26%" },
  { raw: [31, 18], trim: [35, 12.5], level: 0.7, look: "88% 62%" },
  { raw: [51, 13], trim: [53, 9], level: 1, look: "46% 74%" },
  { raw: [66, 16], trim: [68, 13], level: 0.35, look: "28% 88%" },
  { raw: [84, 16], trim: [87, 11], level: 0.6, look: "68% 8%" },
];
const GAP = 0.35;
const OVERLAP = 2.6; // how far a sound runs past its picture in an L or J cut
const CUT_LENGTH = SHOTS.reduce((sum, shot) => sum + shot.trim[1] + GAP, -GAP);

// Where every shot is at one moment. "at" runs from 0 to 5: one whole number per stage card.
function drawEdit(at, { pictures, sounds, playhead, client }, size) {
  const trimmed = ease(at, 1, 1.45);
  const tightened = ease(at, 1.4, 1.95);
  const fused = ease(at, 4, 4.3);
  const mixed = ease(at, 3.3, 3.9);
  let next = 0;

  SHOTS.forEach((shot, i) => {
    const arrived = ease(at, i * 0.11, i * 0.11 + 0.4);
    const width = mix(shot.raw[1], shot.trim[1], trimmed);
    const left = mix(mix(shot.raw[0], shot.trim[0], trimmed), next, tightened);
    next += shot.trim[1] + GAP;
    const joined = i < SHOTS.length - 1 ? GAP * fused : 0;
    // Delivery: the last shot leaves first. Each one speeds off to the right and shrinks into the client.
    const order = SHOTS.length - 1 - i;
    const sent = clamp((at - 4.25 - order * 0.06) / 0.36);
    const fly = sent * sent * (3 - 2 * sent);
    const middle = ((left + width / 2) / 100) * size.width;
    const x = (1 - arrived) * 70 + fly * (size.client.x - middle);
    const move = (y, laneMiddle) =>
      `translate3d(${x}px, ${y + fly * fly * (size.client.y - laneMiddle - y)}px, 0) scale(${mix(1, 0.12, fly)})`;
    const shown = arrived * (1 - ease(sent, 0.7, 1));

    const picture = pictures[i].style;
    picture.left = `${left}%`;
    picture.width = `${width + joined}%`;
    picture.opacity = shown;
    picture.transform = move(0, size.lanes[0]);
    // The grade wipes across the shots from left to right.
    const graded = ease(at, 3.02 + i * 0.09, 3.4 + i * 0.09);
    picture.setProperty("--ungraded", `${(1 - graded) * 100}%`);
    picture.borderRadius = `${mix(5, 0, fused)}px`;

    // Every second sound drops to A2 and runs under its neighbours: early in (J cut) and late out (L cut).
    const second = i % 2 === 1;
    const slid = second ? ease(at, 2.02 + i * 0.07, 2.45 + i * 0.07) : 0;
    const spread = second ? ease(at, 2.3 + i * 0.07, 2.75 + i * 0.07) * OVERLAP : 0;
    const spreadEnd = i === SHOTS.length - 1 ? 0 : spread;
    const sound = sounds[i].style;
    sound.left = `${left - spread}%`;
    sound.width = `${width + spread + spreadEnd}%`;
    sound.opacity = shown;
    sound.transform = move(slid * (size.lanes[2] - size.lanes[1]), size.lanes[1]);
    // In the mix the levels even out and the sound turns red.
    sound.setProperty("--level", mix(shot.level, 0.85, mixed));
    sound.setProperty("--ink", mix(0.5, 0.9, mixed));
    sound.setProperty("--red-mix", `${mixed * 100}%`);
  });

  // The client is there from the start of the delivery and lights up as the shots arrive.
  const waiting = ease(at, 3.95, 4.25);
  client.style.opacity = waiting;
  client.style.transform = `translate3d(${(1 - waiting) * 24}px, 0, 0)`;
  client.style.setProperty("--got", ease(at, 4.5, 4.9));
  playhead.style.opacity = 1 - ease(at, 4.2, 4.45);
}

// Scrolling through the section slides the cards and plays the edit under them.
// The playhead crosses the screen at the pace that keeps it on the card for the current stage.
function useProcess({ section, pin, cards, track, lanes, playhead, client }) {
  useEffect(() => {
    const parts = {
      pictures: [...lanes.current.querySelectorAll(".tl-shot")],
      sounds: [...lanes.current.querySelectorAll(".tl-sound")],
      playhead: playhead.current,
      client: client.current,
    };
    const wide = window.matchMedia("(min-width:761px)");
    const still = reducedMotion();
    let frame = 0;
    let last = 0;
    let size;

    const measure = () => {
      const middle = (el) => el.offsetTop + el.offsetHeight / 2;
      const person = client.current;
      size = {
        width: lanes.current.clientWidth,
        track: track.current.scrollWidth,
        lanes: [...lanes.current.querySelectorAll(".tl-lane")].map(middle),
        client: { x: person.offsetLeft + person.offsetWidth / 2, y: middle(person) },
      };
    };

    const readScroll = () => {
      // On phones only the timeline is pinned, so it is measured on its own.
      const box = (wide.matches ? section : pin).current;
      const lead = window.innerHeight * 0.2;
      return clamp((lead - box.getBoundingClientRect().top) / (box.offsetHeight - window.innerHeight + lead));
    };

    const draw = (p) => {
      drawEdit(p * stages.length, parts, size);
      if (still) return;
      track.current.style.transform = `translate3d(${-p * Math.max(0, size.track - size.width)}px, 0, 0)`;
      playhead.current.style.transform = `translate3d(${p * size.width}px, 0, 0)`;
    };

    measure();
    if (still) {
      // Less motion: show the finished edit and leave the cards to scroll sideways.
      draw(0.8);
      return;
    }

    let target = readScroll();
    let current = target;

    const tick = (now) => {
      frame = 0;
      const dt = Math.min(64, now - (last || now));
      last = now;
      const distance = target - current;
      if (Math.abs(distance) < 2e-4) {
        current = target;
        last = 0;
      } else {
        current += distance * (1 - Math.exp(-dt / 110));
        frame = requestAnimationFrame(tick);
      }
      draw(current);
    };
    const onScroll = () => {
      target = readScroll();
      if (target !== current) frame ||= requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      measure();
      target = current = readScroll();
      draw(current);
    });

    draw(current);
    resize.observe(cards.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
}

export function Work({ onOpen }) {
  const section = useRef(null);
  const pin = useRef(null);
  const cards = useRef(null);
  const track = useRef(null);
  const lanes = useRef(null);
  const playhead = useRef(null);
  const client = useRef(null);
  useProcess({ section, pin, cards, track, lanes, playhead, client });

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
        <div ref=${pin} className="tl-pin">
          <div className="tl-frame">
            <ul className="tl-heads mono">
              ${TRACKS.map((name) => html`<li key=${name}>${name}</li>`)}
            </ul>
            <div className="tl-view">
              <div ref=${cards} className="tl-cards">
                <ol ref=${track} className="tl-track">
                  ${stages.map(
                    (stage, i) => html`
                      <li key=${stage.title} className="tl-col">
                        <div className=${`tl-clip${i % 2 ? " light" : ""}`}>
                          <span className="mono">${String(i + 1).padStart(2, "0")}</span>
                          <h3>${stage.title}</h3>
                          <p>${stage.text}</p>
                        </div>
                      </li>
                    `,
                  )}
                </ol>
              </div>
              <div ref=${lanes} className="tl-lanes" aria-hidden="true">
                <div className="tl-lane video">
                  ${SHOTS.map(
                    ({ look }) => html`<span key=${look} className="tl-shot" style=${{ backgroundPosition: look }} />`,
                  )}
                </div>
                <div className="tl-lane">
                  ${SHOTS.map(
                    ({ look }, i) => html`<span key=${look} className="tl-sound" style=${{ "--phase": `${i * -37}px` }} />`,
                  )}
                </div>
                <div className="tl-lane" />
                <div ref=${client} className="tl-client">
                  <svg viewBox="0 0 64 72">
                    <circle cx="32" cy="18" r="14" />
                    <path d="M4 68c0-17 12-28 28-28s28 11 28 28z" />
                  </svg>
                </div>
              </div>
              <div ref=${playhead} className="tl-playhead" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
