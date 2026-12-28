"use client";

import { type ComponentPropsWithoutRef, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import styles from "./Arrive.module.css";

/** Between one thing and the next when several come into view together, in milliseconds, and the most of those there can be. */
const GAP = 60;
const MOST_GAPS = 6;

let watcher: IntersectionObserver | undefined;

function onSeen(entries: IntersectionObserverEntry[]) {
    let gaps = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
        // Still further down the page. Anything further up has been passed already, so it is simply there.
        if (!isIntersecting && boundingClientRect.top >= 0) continue;
        if (isIntersecting) {
            (target as HTMLElement).style.setProperty("--wait", `${Math.min(gaps, MOST_GAPS) * GAP}ms`);
            gaps += 1;
        }
        target.setAttribute("data-here", "");
        watcher?.unobserve(target);
    }
}

interface ArriveProps extends ComponentPropsWithoutRef<"div"> {
    as?: "div" | "h2" | "h3" | "li" | "p";
    /** For what is on the first screen, which comes in with the page. */
    isFirst?: boolean;
}

/** Comes in softly the first time it is scrolled to, one after another when there are several. */
export function Arrive({ as = "div", isFirst = false, className, ...rest }: ArriveProps) {
    const ref = useRef<HTMLDivElement>(null);
    // They all take the same props, so to TypeScript they can all be the one.
    const Tag = as as "div";

    useEffect(() => {
        const element = ref.current;
        if (isFirst || !element || element.hasAttribute("data-here")) return;
        element.setAttribute("data-waiting", "");
        watcher ??= new IntersectionObserver(onSeen, { rootMargin: "0px 0px -7% 0px" });
        watcher.observe(element);
        return () => watcher?.unobserve(element);
    }, [isFirst]);

    return <Tag ref={ref} className={cn(isFirst ? styles.first : styles.arrive, className)} {...rest} />;
}
