// Intro screen: stays up for at least 1.2 seconds, and never longer than 4.5.
(() => {
  const loader = document.getElementById("ld");
  const root = document.documentElement;
  const start = Date.now();
  let done = false;

  root.classList.add("ld-lock");

  const hide = () => {
    if (done) return;
    done = true;
    loader.classList.add("out");
    root.classList.remove("ld-lock");
    setTimeout(() => loader.remove(), 900);
  };

  window.addEventListener("load", () => setTimeout(hide, Math.max(0, 1200 - (Date.now() - start))));
  setTimeout(hide, 4500);
})();
