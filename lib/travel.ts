import { animateScrollTo } from "@/lib/smooth-scroll";

/** Each trip up the page, in milliseconds: longer from further down, within reason. */
const SHORTEST = 650;
const LONGEST = 1300;

/** A copy of the icon that was pressed, while it is on its way to the next page's title. */
let flying: HTMLElement | undefined;
/** Counts the trips, so a newer one replaces one still under way. */
let trip = 0;

/** Lifts a copy of the icon off the page and carries it to where the next title's icon will be. */
function fly(icon: HTMLElement, title: HTMLElement, duration: number) {
    const from = icon.getBoundingClientRect();
    const box = title.getBoundingClientRect();
    const size = Number.parseFloat(getComputedStyle(title).fontSize);
    // Every title starts in the same place, so this page's says where the next one's goes once the page is
    // back at the top. The icon is as tall as the letters, in the middle of a line 1.1 times that.
    const left = box.left;
    const top = box.top + window.scrollY + size * 0.05;
    // Some icons are on a tile, which is their padding and stays behind.
    const edge = Number.parseFloat(getComputedStyle(icon).paddingLeft) || 0;

    const holder = document.createElement("div");
    holder.setAttribute("aria-hidden", "true");
    holder.style.cssText = `position: fixed; left: ${left}px; top: ${top}px; z-index: 5; pointer-events: none;`;
    const copy = icon.cloneNode() as HTMLElement;
    copy.removeAttribute("class");
    copy.style.cssText = `display: block; width: ${size}px; height: ${size}px; max-width: none; object-fit: contain; transform-origin: 0 0;`;
    holder.append(copy);
    document.body.append(holder);

    // Across a little ahead of up, so it follows a soft curve.
    holder.animate({ translate: [`0 ${from.top + edge - top}px`, "0 0"] }, { duration, easing: "cubic-bezier(0.5, 0, 0.15, 1)" });
    copy.animate(
        { translate: [`${from.left + edge - left}px 0`, "0 0"], scale: [`${(from.width - 2 * edge) / size}`, "1"] },
        { duration, easing: "cubic-bezier(0.35, 0, 0.15, 1)" },
    );
    return holder;
}

/**
 * Leaves for another page in one motion: the words fade, the page glides back up to the pond, and the
 * icon that was pressed flies to the top, where the next page opens around it. `go` changes the page.
 */
export function travel(icon: HTMLElement | null, go: () => void) {
    trip += 1;
    const mine = trip;
    const path = window.location.pathname;
    flying?.remove();
    flying = undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        go();
        return;
    }

    const article = document.querySelector<HTMLElement>("main article");
    const title = article?.querySelector<HTMLElement>("[data-title]");
    const duration = Math.min(LONGEST, Math.max(SHORTEST, window.scrollY * 0.45));
    article?.setAttribute("data-leaving", "");
    if (icon && title) {
        flying = fly(icon, title, duration);
        // On the page itself the icon has left. In the list beside it, it stays.
        if (article?.contains(icon)) icon.style.visibility = "hidden";
    }

    // Unless something else has been pressed in the meantime.
    const arrive = () => {
        if (mine === trip && window.location.pathname === path) go();
    };
    if (window.scrollY < 2) window.setTimeout(arrive, duration);
    else animateScrollTo(0, { duration, isGentle: true, onDone: arrive });
}

/** Called by each new title. Its own icon takes over from the copy, in the same place and without a blink. */
export function land(icon: HTMLElement | null) {
    const copy = flying;
    if (!copy) return;
    flying = undefined;
    if (!icon) {
        copy.remove();
        return;
    }
    icon.setAttribute("data-landed", "");
    requestAnimationFrame(() => requestAnimationFrame(() => copy.remove()));
}
