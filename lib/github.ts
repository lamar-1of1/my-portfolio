import { GITHUB } from "@/lib/content/socials";

const USER = GITHUB.split("/").at(-1);

export interface Day {
    /** As 2026-05-31. */
    date: string;
    count: number;
    /** From 0, nothing, to 4, among the busiest. GitHub decides. */
    level: number;
}

/**
 * The last year on GitHub, a day at a time from a Sunday, or nothing if GitHub cannot be reached. It comes from
 * the same public calendar as the profile page, which needs no key, and is looked at again every six hours.
 */
export async function getActivity(): Promise<Day[] | null> {
    try {
        const answer = await fetch(`https://github.com/users/${USER}/contributions`, {
            next: { revalidate: 6 * 60 * 60 },
            signal: AbortSignal.timeout(8000),
        });
        if (!answer.ok) return null;
        const page = await answer.text();

        // Each day is a cell, and how much was done on it is in a label that names the cell.
        const counts = new Map<string, number>();
        for (const [, id, count] of page.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+) contribution/g)) {
            counts.set(id, Number(count.replaceAll(",", "")));
        }
        const days: Day[] = [];
        for (const [cell] of page.matchAll(/<td[^>]*\bdata-date=[^>]*>/g)) {
            const read = (name: string) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";
            days.push({ date: read("data-date"), count: counts.get(read("id")) ?? 0, level: Number(read("data-level")) });
        }
        return days.length ? days.sort((a, b) => a.date.localeCompare(b.date)) : null;
    } catch {
        return null;
    }
}
