import { Arrive } from "@/components/shared/Arrive";

import styles from "./Stroke.module.css";

interface StrokeProps {
    /** What floats on it. */
    paint: "leaf" | "flowers";
}

/** One stroke of the pond's paint, between two parts of a page. Cut from the painting by design-samples/strokes/strokes.cjs. */
export function Stroke({ paint }: StrokeProps) {
    return (
        <Arrive aria-hidden="true" className="pointer-events-none mb-8 [--rise:0rem] md:mb-10">
            {/* eslint-disable-next-line @next/next/no-img-element -- already small enough to send as it is */}
            <img src={`/assets/strokes/${paint}.webp`} alt="" width={1062} height={230} loading="lazy" decoding="async" className={styles.stroke} />
        </Arrive>
    );
}
