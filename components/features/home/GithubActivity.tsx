import type { CSSProperties } from "react";

import { Arrive } from "@/components/shared/Arrive";
import { DottedLink } from "@/components/shared/DottedLink";
import { Ripples } from "@/components/shared/Ripples";
import { Words } from "@/components/shared/Words";
import { GITHUB } from "@/lib/content/socials";
import { type Day, getActivity } from "@/lib/github";

import styles from "./GithubActivity.module.css";

const inWords = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

const times = (count: number) => `${count.toLocaleString("en-US")} contribution${count === 1 ? "" : "s"}`;

/** The month's name over the first week that starts in it, unless it would run into the end or the next one. */
const monthOver = (weeks: Day[][], i: number) => {
    const month = (week?: Day[]) => week?.[0].date.slice(0, 7);
    const isNew = i === 0 ? month(weeks[0]) === month(weeks[2]) : month(weeks[i]) !== month(weeks[i - 1]);
    return isNew && i < weeks.length - 2 ? inWords(weeks[i][0].date, { month: "short" }) : undefined;
};

/** A year on GitHub, a square a day, in the colours of the pond. A phone has half a year above the other. */
export async function GithubActivity() {
    const days = await getActivity();
    if (!days) return null;

    const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days.slice(i * 7, i * 7 + 7));
    const middle = Math.ceil(weeks.length / 2);
    const total = days.reduce((sum, { count }) => sum + count, 0);

    return (
        <section aria-labelledby="github-title" className="mt-12 md:mt-14">
            <Arrive as="h3" id="github-title" className="text-[1.0625rem] font-medium">
                <Words>
                    <Ripples>GitHub</Ripples>
                </Words>
            </Arrive>
            <Arrive as="p" className="mt-5 text-pretty">
                <Words>
                    <b>{times(total)}</b> in the last year. See more on <DottedLink href={GITHUB}>my profile</DottedLink>.
                </Words>
            </Arrive>
            <Arrive className="mt-5">
                <div role="img" aria-label={`A calendar of ${times(total)} in the last year`} className={styles.year}>
                    {[weeks.slice(0, middle), weeks.slice(middle)].map((half, side) => (
                        <div key={side} className={styles.half}>
                            {half.map((week, i) => (
                                <div key={week[0].date} className={styles.week} style={{ "--nth": side * middle + i } as CSSProperties}>
                                    <span className={styles.month}>{monthOver(half, i)}</span>
                                    {week.map(({ date, count, level }) => (
                                        <span
                                            key={date}
                                            title={`${times(count)} on ${inWords(date, { month: "long", day: "numeric" })}`}
                                            data-level={level}
                                            className={styles.day}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </Arrive>
        </section>
    );
}
