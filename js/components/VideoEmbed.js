import { html } from "../lib/react.js";
import { youtubeId } from "../youtube.js";

// YouTube player that starts on its own.
export function VideoEmbed({ url, title, className, muted }) {
  const src = `https://www.youtube-nocookie.com/embed/${youtubeId(url)}?rel=0&modestbranding=1&playsinline=1&autoplay=1${muted ? "&mute=1" : ""}`;

  return html`
    <iframe
      className=${className}
      src=${src}
      title=${title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
      style=${{ border: 0 }}
    />
  `;
}
