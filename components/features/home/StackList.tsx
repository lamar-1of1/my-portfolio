"use client";

import { type ComponentProps, useEffect, useRef } from "react";

/** How far from covering a card, in pixels, the next one counts as having done it. */
const NEARLY = 2;

/**
 * The list the cards are stacked in. A card gets data-covered once the next one lies over all but its coloured top,
 * for the corners of its film (ProjectStack.module.css), which stops as well.
 */
export function StackList(props: ComponentProps<"ul">) {
    const ref = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const cards = [...(ref.current?.children ?? [])] as HTMLElement[];
        let frame = 0;

        const look = () => {
            frame = 0;
            const tops = cards.map((card) => card.getBoundingClientRect().top);
            const heads = cards.map((card) => card.querySelector<HTMLElement>("[data-head]")?.offsetHeight ?? 0);
            cards.forEach((card, i) => {
                const isCovered = tops[i + 1] - tops[i] <= heads[i] + NEARLY && tops[i + 1] > tops[i];
                card.toggleAttribute("data-covered", isCovered);
                if (isCovered) card.querySelector("video")?.pause();
            });
        };
        const onMove = () => {
            frame ||= requestAnimationFrame(look);
        };

        look();
        window.addEventListener("scroll", onMove, { passive: true });
        window.addEventListener("resize", onMove);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onMove);
            window.removeEventListener("resize", onMove);
        };
    }, []);

    return <ul ref={ref} {...props} />;
}
