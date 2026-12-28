import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { STOPS } from "@/lib/content/stops";
import { scrollToHash } from "@/lib/smooth-scroll";

/** The sections of the home page by id, in the order they come down it, and the address of the stop each is for. */
const SECTIONS = new Map(
    STOPS.flatMap(({ href, at = href.split("/#")[1] }): [string, string][] => (at ? [[at, href]] : [])),
);

export const watchScroll = (update: () => void) => {
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
    };
};

/** The last section to have come up past the middle of the screen. Nothing on pages without any. */
const readSection = () => {
    const sections = [...SECTIONS.keys()].map((id) => document.getElementById(id)).filter((section) => section !== null);
    const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (isAtEnd) return sections.at(-1)?.id ?? "";
    return sections.findLast((section) => section.getBoundingClientRect().top < window.innerHeight * 0.45)?.id ?? "";
};

/** The address of the stop that is open: the page's, or that of the section that has been reached on the home page. */
export function useOpenStop() {
    const pathname = usePathname();
    const section = useSyncExternalStore(watchScroll, readSection, () => "");
    return SECTIONS.get(section) ?? pathname;
}

/** Glides to a place on the page that is already open, or its top. Says whether it could: other pages need opening first. */
export function glideTo(href: string) {
    const { pathname, hash } = new URL(href, window.location.href);
    if (pathname !== window.location.pathname) return false;
    if (hash !== window.location.hash) window.history.pushState(null, "", href);
    scrollToHash(hash);
    return true;
}
