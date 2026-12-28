import { StopLink } from "@/components/layout/StopLink";
import gloss from "@/components/shared/Gloss.module.css";
import { getProjectBySlug } from "@/lib/content/projects";
import type { Stop } from "@/lib/content/stops";
import { STORIES } from "@/lib/content/stories";
import { cn } from "@/lib/utils";

import styles from "./ProjectCard.module.css";

/* eslint-disable @next/next/no-img-element -- the covers are already the size they are shown at */

/** The colours around each cover. */
const LOOKS: Record<string, string> = {
    "st-joseph-unveiling-our-legacy": styles.parish,
    "taste-barbados": styles.taste,
    wuna: styles.studio,
};

/** The home pages of the real sites, put together by design-samples/cards/sites.cjs and covers.cjs. */
const cover = (slug: string, shape: "tall" | "wide" | "small") => `/assets/cards/${slug}-${shape}.webp`;

interface ProjectCardProps {
    project: Stop;
    /** One to its site and one to its page. Without them its name leads to its page. */
    hasButtons?: boolean;
    /** When the card is wider than it is tall, as a media query. */
    wideWhen?: string;
}

/** A project's own site, over a blur of its colours. Pressing it anywhere opens the project, and its icon flies to the title. */
export function ProjectCard({ project, hasButtons = false, wideWhen }: ProjectCardProps) {
    const { href, icon, label } = project;
    const slug = href.split("/").at(-1) ?? "";
    const { liveUrl, subtitle } = getProjectBySlug(slug) ?? {};
    const iconId = `${slug}-card`;

    return (
        <div className={cn(styles.card, LOOKS[slug])} data-buttons={hasButtons || undefined}>
            <picture className={styles.cover}>
                {wideWhen && <source media={wideWhen} srcSet={cover(slug, "wide")} width={1452} height={968} />}
                <img src={cover(slug, hasButtons ? "small" : "tall")} alt="" width={1080} height={1440} loading="lazy" decoding="async" draggable={false} />
            </picture>
            <div className={styles.words}>
                <div className={styles.top}>
                    {icon && (
                        <span aria-hidden="true" className={cn(gloss.tile, styles.tile)}>
                            <img id={iconId} src={icon} alt="" width={40} height={40} draggable={false} />
                        </span>
                    )}
                    <h3 className={styles.name}>
                        {hasButtons ? (
                            label
                        ) : (
                            <StopLink stop={project} sends={iconId} className={styles.whole}>
                                {label}
                            </StopLink>
                        )}
                    </h3>
                </div>
                <p className={styles.line}>{STORIES[slug]?.short ?? subtitle}</p>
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
