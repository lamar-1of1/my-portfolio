import type { ReactNode } from "react";

import { Arrive } from "@/components/shared/Arrive";
import { Ripples } from "@/components/shared/Ripples";
import { Sticker } from "@/components/shared/Sticker";
import { Words } from "@/components/shared/Words";

interface Job {
    place: string;
    role: string;
    when: string;
    sticker: ReactNode;
}

const SIZE = "my-0.5 size-12";

/** Newest first. */
const JOBS: Job[] = [
    {
        place: "Taste Barbados",
        role: "Co-founder, product designer, full-stack developer",
        when: "2026",
        sticker: (
            <Sticker face="coral" className={SIZE}>
                <image href="/assets/projects/taste-barbados.png" x="7" y="7" width="33" height="33" />
            </Sticker>
        ),
    },
    {
        place: "District Emergency Organisation",
        role: "Web coordinator, full-stack developer",
        when: "2025 \u2013 2026",
        sticker: (
            <Sticker face="yellow" tilt="right" className={SIZE}>
                <image href="/assets/projects/st-joseph.png" x="7" y="7" width="34" height="34" />
            </Sticker>
        ),
    },
    {
        place: "Caribbean Science Foundation",
        role: "Web development workshop",
        when: "2020",
        sticker: (
            <Sticker face="lavender" className={SIZE}>
                <path
                    d="M19 16l-7 7 7 7M29 16l7 7-7 7"
                    fill="none"
                    stroke="#1d2b3a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Sticker>
        ),
    },
];

export function Experience() {
    return (
        <section className="mt-12 md:mt-14">
            <Arrive as="h3" className="text-[1.0625rem] font-medium">
                <Words>
                    <Ripples>Experience</Ripples>
                </Words>
            </Arrive>
            <ul className="mt-5 grid gap-5.5">
                {JOBS.map(({ place, role, when, sticker }) => (
                    <Arrive as="li" key={place} className="flex gap-4">
                        {sticker}
                        <Words className="min-w-0 text-pretty">
                            <b className="block">{place}</b>
                            <span className="block">{role}</span>
                            <span className="block text-small">{when}</span>
                        </Words>
                    </Arrive>
                ))}
            </ul>
        </section>
    );
}
