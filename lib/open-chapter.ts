import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { chaptersOf } from "@/lib/content/stories";
import { watchScroll } from "@/lib/open-stop";

const boxOf = (id: string) => document.getElementById(id)?.getBoundingClientRect();

/**
 * The parts of the project that is open, and the one being read: the last to have come above two fifths of the
 * screen. `isNear` is while any of them is around, so not at the top of the page or past the end of the story.
 */
export function useOpenChapter() {
    const chapters = chaptersOf(usePathname().split("/projects/")[1] ?? "");

    const read = () => {
        const [first, last] = [chapters.at(0), chapters.at(-1)].map((chapter) => chapter && boxOf(chapter.id));
        const height = window.innerHeight;
        if (!first || !last || first.top > height * 0.8 || last.bottom < height * 0.2) return "";
        return `near ${chapters.findLast(({ id }) => (boxOf(id)?.top ?? Infinity) < height * 0.4)?.id ?? ""}`;
    };
    const state = useSyncExternalStore(watchScroll, read, () => "");

    return { chapters, isNear: state !== "", open: chapters.find(({ id }) => state === `near ${id}`) };
}
