"use client";

import { useState } from "react";

import { Arrive } from "@/components/shared/Arrive";
import type { Stop } from "@/lib/content/stops";

import styles from "./MoreProjects.module.css";
import { ProjectCard } from "./ProjectCard";

/** Other projects' cards: a row to swipe through on phones, side by side on wider screens. */
export function MoreProjects({ projects }: { projects: Stop[] }) {
    const [current, setCurrent] = useState(0);

    return (
        <div className={styles.projects}>
            {projects.length > 1 && (
                <div aria-hidden="true" className={styles.bars}>
                    {projects.map(({ href }, i) => (
                        <span key={href} data-current={i === current || undefined} />
                    ))}
                </div>
            )}
            <ul
                className={styles.row}
                onScroll={({ currentTarget: row }) => {
                    const [first, second] = row.children as HTMLCollectionOf<HTMLElement>;
                    if (second) setCurrent(Math.round(row.scrollLeft / (second.offsetLeft - first.offsetLeft)));
                }}
            >
                {projects.map((project) => (
                    <Arrive as="li" key={project.href} className={styles.place}>
                        <ProjectCard project={project} hasButtons />
                    </Arrive>
                ))}
            </ul>
        </div>
    );
}
