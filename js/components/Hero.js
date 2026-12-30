import { html, useEffect, useRef, useState } from "../lib/react.js";
import { hero, profile, projects } from "../content.js";
import { reducedMotion } from "../effects.js";
import { Planet } from "./Planet.js";
import { loadYouTubeApi, thumbnailProps, youtubeId } from "../youtube.js";

const PLAYER_OPTIONS = {
  autoplay: 1,
  mute: 1,
  controls: 0,
  disablekb: 1,
  fs: 0,
  modestbranding: 1,
  rel: 0,
  iv_load_policy: 3,
  cc_load_policy: 0,
  playsinline: 1,
};

// Thumbnail that turns into a muted, looping YouTube preview.
function ClipCard({ video, playing, delay }) {
  const box = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const id = youtubeId(video);

  // Start the players one after another instead of all at once.
  useEffect(() => {
    if (!playing) {
      setMounted(false);
      setReady(false);
      return;
    }
    const timer = setTimeout(() => setMounted(true), delay);
    return () => clearTimeout(timer);
  }, [playing, delay]);

  useEffect(() => {
    if (!mounted || !id) return;
    const container = box.current;
    const slot = container.appendChild(document.createElement("div"));
    let player = null;
    let cancelled = false;
    let timer = 0;

    loadYouTubeApi().then((YT) => {
      if (cancelled) return;
      player = new YT.Player(slot, {
        videoId: id,
        playerVars: PLAYER_OPTIONS,
        events: {
          onReady: ({ target }) => {
            target.mute();
            target.playVideo();
          },
          onStateChange: ({ data, target }) => {
            const { PLAYING, ENDED, PAUSED, CUED, UNSTARTED } = YT.PlayerState;
            clearTimeout(timer);
            if (data === PLAYING) {
              // Wait for YouTube's own title and buttons to fade before showing the player.
              timer = setTimeout(() => !cancelled && setReady(true), 2800);
              return;
            }
            setReady(false);
            if (data === ENDED) target.seekTo(0);
            if ([ENDED, PAUSED, CUED, UNSTARTED].includes(data)) target.playVideo();
          },
        },
      });
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      try {
        player?.destroy();
      } catch {
        // The player was removed before it finished loading.
      }
      container.innerHTML = "";
    };
  }, [mounted, id]);

  return html`
    <div className="hm-card" aria-hidden="true">
      <img ...${thumbnailProps(id)} />
      <div ref=${box} className=${`hm-yt${ready ? " rdy" : ""}`} />
      <span className="hm-shade" />
    </div>
  `;
}

// Endless strip of clips. Slows down while the mouse is over it.
function ClipStrip() {
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const strip = ref.current;
    let rate = 1;
    let goal = 1;
    let frame = 0;

    const tick = () => {
      rate += (goal - rate) * 0.08;
      const settled = Math.abs(goal - rate) <= 0.005;
      if (settled) rate = goal;
      const animation = strip.querySelector(".hm-track").getAnimations()[0];
      if (animation) animation.playbackRate = rate;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const setGoal = (value) => {
      goal = value;
      frame ||= requestAnimationFrame(tick);
    };
    const onEnter = (e) => e.pointerType === "mouse" && setGoal(0.25);
    const onLeave = () => setGoal(1);

    strip.addEventListener("pointerenter", onEnter);
    strip.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      strip.removeEventListener("pointerenter", onEnter);
      strip.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const playing = onScreen && !reducedMotion();
  // The list is rendered twice so the loop has no visible seam.
  const clips = [...projects, ...projects];

  return html`
    <div ref=${ref} className="hm" aria-label="Selected clips">
      <div className="hm-track">
        ${clips.map((p, i) => html`<${ClipCard} key=${i} video=${p.video} playing=${playing} delay=${i * 350} />`)}
      </div>
    </div>
  `;
}

export function Hero() {
  return html`
    <section className="hero">
      <${Planet} />
      <h1>
        <span className="sr-only">${profile.brand}: ${profile.name}, ${hero.role}</span>
        ${profile.brand
          .toUpperCase()
          .split(" ")
          .map(
            (word) => html`
              <span key=${word} className="line" aria-hidden="true">
                ${[...word].map((letter, i) => html`<span key=${i} className="ch">${letter}</span>`)}
              </span>
            `,
          )}
      </h1>
      <p className="hero-brand mono">${profile.name}</p>
      <p className="hero-role">${hero.role}</p>
      <p className="hero-tag">${hero.tagline}</p>
      <${ClipStrip} />
      <div className="cta">
        <a className="btn primary" href="#work">Explore work</a>
        <a className="btn" href="#contact">DM me</a>
      </div>
    </section>
  `;
}
