import { html, useEffect, useRef } from "../lib/react.js";
import { hasMouse } from "../effects.js";

// Custom arrow that replaces the mouse pointer.
export function Cursor() {
  const ref = useRef(null);

  useEffect(() => {
    if (!hasMouse()) return;
    const cursor = ref.current;
    const root = document.documentElement;
    let visible = false;
    root.classList.add("has-cursor");

    const show = (on) => {
      cursor.style.opacity = on ? 1 : 0;
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      cursor.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      if (!visible) show((visible = true));
    };
    const onLeave = () => show((visible = false));
    // Video players draw their own pointer, so hide ours on top of them.
    const onOver = (e) => e.target.tagName === "IFRAME" && show(false);
    const onOut = (e) => e.target.tagName === "IFRAME" && visible && show(true);

    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerover", onOver, true);
    document.addEventListener("pointerout", onOut, true);
    root.addEventListener("mouseleave", onLeave);
    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver, true);
      document.removeEventListener("pointerout", onOut, true);
      root.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return html`<img ref=${ref} className="cur" src="images/cursor.png" alt="" aria-hidden="true" draggable="false" />`;
}
