import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import styles from "./Touches.module.css";

const Ring = () => (
    <svg viewBox="0 0 12 20" aria-hidden="true" className={styles.ring}>
        <path d="M10.5 4.5Q6 10 10.5 15.5M5.5 2Q-1 10 5.5 18" />
    </svg>
);

/** A few words with rings of water either side, where others would use brackets. For dates, times and headings. */
export function Ripples({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <span className={cn(styles.ripples, className)}>
            <Ring />
            {children}
            <Ring />
        </span>
    );
}
