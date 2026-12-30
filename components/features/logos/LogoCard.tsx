import { ArrowRight } from "lucide-react";

import styles from "@/components/features/projects/ProjectCard.module.css";
import { StopLink } from "@/components/layout/StopLink";
import type { LogoItem } from "@/lib/content/logos";
import { STOPS } from "@/lib/content/stops";
import { cn } from "@/lib/utils";

import { LOGO_LOOKS, LogoDrawing } from "./LogoPicture";
import looks from "./logos.module.css";

/** A logo's name on its own colour, over the logo itself. Pressing it anywhere opens its page, and its icon flies to the title, as on a project's card. */
export function LogoCard({ logo: { slug, name, short, icon } }: { logo: LogoItem }) {
    const stop = STOPS.find(({ href }) => href === `/logos/${slug}`);
    const iconId = `${slug}-card`;

    return stop && (
        <div className={cn(styles.card, LOGO_LOOKS[slug])}>
            <div data-head className={styles.top}>
                <span aria-hidden="true" className={styles.tile}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- already small enough to send as it is */}
                    <img id={iconId} src={icon} alt="" width={40} height={40} draggable={false} />
                </span>
                <div className={styles.words}>
                    <h3 className={styles.name}>
                        <StopLink stop={stop} sends={iconId} className={styles.whole}>
                            {name}
                        </StopLink>
                    </h3>
                    <p className={styles.line}>{short}</p>
                </div>
                <span aria-hidden="true" className={styles.arrow}>
                    <ArrowRight />
                </span>
            </div>
            <div className={cn(styles.cover, looks.cover)}>
                <LogoDrawing slug={slug} shows="whole" />
            </div>
        </div>
    );
}
