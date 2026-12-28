import type { CSSProperties } from "react";

import type { ProjectColours } from "@/lib/content/stops";

/** The site's water colours, changed for a project's own. Everything inside follows: links, buttons, headings and painted strokes. */
export const colourVars = ({ strokes, ...colours }: ProjectColours) =>
    ({
        ...Object.fromEntries(Object.entries(colours).map(([name, value]) => [`--color-${name}`, value])),
        "--stroke-tint": strokes,
    }) as CSSProperties;

/** The same for a whole page, the menu beside it included. */
export function colourSheet(colours: ProjectColours) {
    return `:root{${Object.entries(colourVars(colours)).map(([name, value]) => `${name}:${value}`).join(";")}}`;
}
