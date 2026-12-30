import { Logo, LogoLeaf } from "@/components/shared/Logo";
import type { LogoItem, LogoVersion } from "@/lib/content/logos";
import { cn } from "@/lib/utils";

import styles from "./logos.module.css";

/* eslint-disable @next/next/no-img-element -- the pictures are already the size they are shown at */

type Shows = "whole" | LogoVersion["shows"];

/** How big the very small ones are, in pixels. */
const SMALL = [88, 48, 24];

/** Each logo's colours, for its card and its pictures. */
export const LOGO_LOOKS: Record<LogoItem["slug"], string> = { "my-logo": styles.lamar, "machel-tv": styles.machel };

const MACHEL = {
    whole: { src: "machel-tv", width: 1200, height: 783, alt: "A laughing man in a hat and sunglasses at a microphone, over the words: MachelTV. Loud mouth, loud politics and everything else in between." },
    round: { src: "machel-tv-round", width: 900, height: 900, alt: "The laughing man in a red circle" },
    wide: { src: "machel-tv-wide", width: 1400, height: 228, alt: "The laughing man beside the name MachelTV in white" },
    light: { src: "machel-tv-wide-dark", width: 1400, height: 228, alt: "The laughing man beside the name MachelTV in black" },
};

/** The logo itself, or one of its versions, in the middle of whatever it is put in. */
export function LogoDrawing({ slug, shows }: { slug: LogoItem["slug"]; shows: Shows }) {
    if (shows === "small") {
        return (
            <div className={styles.small}>
                {SMALL.map((size) =>
                    slug === "my-logo" ? (
                        <span key={size} style={{ width: size, height: size }}>
                            <LogoLeaf className="size-full" />
                        </span>
                    ) : (
                        <img key={size} src="/assets/logos/machel-tv-face.webp" alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false} />
                    ),
                )}
            </div>
        );
    }
    if (slug === "my-logo") return <Logo className={styles.mark} />;

    const { src, width, height, alt } = MACHEL[shows];
    return <img src={`/assets/logos/${src}.webp`} alt={alt} width={width} height={height} loading="lazy" decoding="async" draggable={false} className={styles.mark} />;
}

/** A logo on its own background, or on paper for the light and very small ones. */
export function LogoPicture({ slug, shows = "whole" }: { slug: LogoItem["slug"]; shows?: Shows }) {
    return (
        <div className={cn(LOGO_LOOKS[slug], styles.picture)} data-shows={shows}>
            <LogoDrawing slug={slug} shows={shows} />
        </div>
    );
}
