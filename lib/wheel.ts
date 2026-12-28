import Lenis from "lenis";

/** Glides the page along after the wheel, as heavy things move. Fingers and keys scroll it as they always do. */
let glide: Lenis | undefined;
/** How many things are moving the page themselves. */
let holds = 0;

/** Starts it, unless less motion was asked for. Gives back what ends it. */
export function startWheel() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    glide = new Lenis({
        autoRaf: true,
        // These scroll by themselves.
        prevent: (node) => node.matches("dialog[open]") || (node.matches("textarea") && node.scrollHeight > node.clientHeight),
    });
    if (holds) glide.stop();
    return () => {
        glide?.destroy();
        glide = undefined;
    };
}

/** Stops the wheel while something else moves the page. Gives back what lets it go again. */
export function holdWheel() {
    holds += 1;
    glide?.stop();
    let isHeld = true;
    return () => {
        if (!isHeld) return;
        isHeld = false;
        holds -= 1;
        if (!holds) glide?.start();
    };
}
