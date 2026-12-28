import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The palette's own type sizes (app/globals.css). Without this, "text-title" and a
// text colour would be taken for the same thing and one of them dropped.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display", "section", "title", "lead", "body", "small"] }] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
