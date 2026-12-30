// Helpers for YouTube links, thumbnails and the player API.

export function youtubeId(url) {
  const match =
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(
      url || "",
    );
  return match ? match[1] : "";
}

// Props for an <img>: the largest thumbnail, or the smaller one when a video has no large version.
export function thumbnailProps(id) {
  const fallback = `https://i.ytimg.com/vi/${id}/sddefault.jpg`;
  const useFallback = ({ currentTarget: img }) => {
    if (img.src !== fallback) img.src = fallback;
  };
  return {
    src: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    onError: useFallback,
    onLoad: (e) => e.currentTarget.naturalWidth <= 120 && useFallback(e),
    alt: "",
    draggable: "false",
    loading: "lazy",
  };
}

// Loads the YouTube player API once and resolves with it.
let api;
export function loadYouTubeApi() {
  api ??= new Promise((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(script);
  });
  return api;
}
