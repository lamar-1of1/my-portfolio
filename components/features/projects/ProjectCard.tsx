import { ArrowRight } from "lucide-react";

import { StopLink } from "@/components/layout/StopLink";
import { getProjectBySlug } from "@/lib/content/projects";
import type { Stop } from "@/lib/content/stops";
import { STORIES } from "@/lib/content/stories";
import { cn } from "@/lib/utils";

import styles from "./ProjectCard.module.css";
import { ProjectFilm } from "./ProjectFilm";

/* eslint-disable @next/next/no-img-element -- the pictures are already the size they are shown at */

/** Each project's own colour. */
const LOOKS: Record<string, string> = {
    "st-joseph-unveiling-our-legacy": styles.parish,
    "taste-barbados": styles.taste,
    wuna: styles.studio,
    "bzara-beauty": styles.salon,
};

/** The real site's home page, long enough to run on behind the buttons. Made by design-samples/cards/sites.cjs and pictures.cjs. */
const picture = (slug: string) => `/assets/cards/${slug}-window.webp`;

interface ProjectCardProps {
    project: Stop;
    /** One to its site and one to its page. Without them its name leads to its page. */
    hasButtons?: boolean;
}

/** A project's name on its own colour, and below it a film of its site, or a picture that fades out behind the buttons. Pressing it anywhere opens the project, and its icon flies to the title. */
export function ProjectCard({ project, hasButtons = false }: ProjectCardProps) {
    const { href, icon, label } = project;
    const slug = href.split("/").at(-1) ?? "";
    const { liveUrl, subtitle } = getProjectBySlug(slug) ?? {};
    const iconId = `${slug}-card`;

    return (
        <div className={cn(styles.card, LOOKS[slug])} data-buttons={hasButtons || undefined}>
            <div data-head className={styles.top}>
                {icon && (
                    <span aria-hidden="true" className={styles.tile}>
                        <img id={iconId} src={icon} alt="" width={40} height={40} draggable={false} />
                    </span>
                )}
                <div className={styles.words}>
                    <h3 className={styles.name}>
                        {hasButtons ? (
                            label
                        ) : (
                            <StopLink stop={project} sends={iconId} className={styles.whole}>
                                {label}
                            </StopLink>
                        )}
                    </h3>
                    {!hasButtons && <p className={styles.line}>{STORIES[slug]?.short ?? subtitle}</p>}
                </div>
                {!hasButtons && (
                    <span aria-hidden="true" className={styles.arrow}>
                        <ArrowRight />
                    </span>
                )}
            </div>
            <div className={styles.cover}>
                {hasButtons ? (
                    <img src={picture(slug)} alt="" width={1170} height={1080} loading="lazy" decoding="async" draggable={false} className={styles.window} />
                ) : (
                    <ProjectFilm name={slug} title={label} isFurtherDown isInCard />
                )}
            </div>
            {hasButtons && (
                <div className={styles.buttons}>
                    {liveUrl && (
                        <a href={liveUrl} target="_blank" rel="noreferrer" className={styles.visit}>
                            Visit the site<span className="sr-only">: {label}</span>
                        </a>
                    )}
                    <StopLink stop={project} sends={iconId} className={cn(styles.more, styles.whole)}>
                        Read more<span className="sr-only">: {label}</span>
                    </StopLink>
                </div>
            )}
        </div>
    );
}
