import { easeCurve } from "@/lib/motion";
import { holdWheel } from "@/lib/wheel";

// Where a section's label lands: just below the menu and its blur.
const desktopScrollOffset = 120;
const mobileScrollOffset = 80;

const getScrollOffset = () =>
    window.matchMedia("(width >= 48rem) and (height >= 36rem)").matches
        ? desktopScrollOffset
        : mobileScrollOffset;

const cubicBezierY = (y1: number, y2: number, t: number) => {
    const oneMinusT = 1 - t;
    return (
        3 * oneMinusT * oneMinusT * t * y1 +
        3 * oneMinusT * t * t * y2 +
        t * t * t
    );
};

const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function getHashTarget(hash: string) {
    const targetId = decodeURIComponent(hash.replace("#", ""));

    if (!targetId || targetId === "home") {
        return null;
    }

    return document.getElementById(targetId);
}

export function getScrollTopForHash(hash: string) {
    const target = getHashTarget(hash);

    if (!target) {
        return 0;
    }

    // Sections start with different padding, so line up on the label instead.
    const label = target.querySelector("[data-section-label]") ?? target;

    return Math.max(
        0,
        label.getBoundingClientRect().top + window.scrollY - getScrollOffset(),
    );
}

interface ScrollOptions {
    /** In milliseconds. Left out, it depends on the distance. */
    duration?: number;
    /** Starts slowly as well as ending slowly. */
    isGentle?: boolean;
    onDone?: () => void;
}

export function animateScrollTo(top: number, { duration: wanted, isGentle = false, onDone }: ScrollOptions = {}) {
    if (prefersReducedMotion()) {
        window.scrollTo({ top, behavior: "auto" });
        onDone?.();
        return;
    }

    const startTop = window.scrollY;
    const distance = top - startTop;

    if (Math.abs(distance) < 2) {
        onDone?.();
        return;
    }

    const duration = wanted ?? Math.min(1100, Math.max(420, Math.abs(distance) * 0.55));
    const startTime = performance.now();
    const letGo = holdWheel();

    const step = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = cubicBezierY(
            isGentle ? 0 : easeCurve[1],
            isGentle ? 1 : easeCurve[3],
            progress,
        );

        window.scrollTo(0, startTop + distance * easedProgress);

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            letGo();
            onDone?.();
        }
    };

    window.requestAnimationFrame(step);
}

export function scrollToHash(hash: string) {
    animateScrollTo(getScrollTopForHash(hash));
}
