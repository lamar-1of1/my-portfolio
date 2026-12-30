import type { CSSProperties } from "react";

import { ProjectCard } from "@/components/features/projects/ProjectCard";
import { Arrive } from "@/components/shared/Arrive";
import { cardData } from "@/lib/content/projects";
import { STOPS } from "@/lib/content/stops";

import styles from "./ProjectStack.module.css";
import { StackList } from "./StackList";

const PROJECTS = cardData.flatMap(({ slug }) => STOPS.find(({ href }) => href === `/projects/${slug}`) ?? []);

/** The projects as a stack of cards: scrolling lays each over the one before, whose name stays in sight. */
export function ProjectStack() {
    return (
        <StackList className={styles.stack} style={{ "--last": PROJECTS.length - 1 } as CSSProperties}>
            {PROJECTS.map((project, i) => (
                <Arrive as="li" key={project.href} className={styles.place} style={{ "--at": i } as CSSProperties}>
                    <ProjectCard project={project} />
                </Arrive>
            ))}
        </StackList>
    );
}
