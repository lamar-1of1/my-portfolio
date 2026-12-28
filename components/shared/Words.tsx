import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import styles from "./Touches.module.css";

/** Quiet grey words. Put the ones that matter in <b> and they are in ink. */
export function Words({ children, className }: { children: ReactNode; className?: string }) {
    return <span className={cn(styles.words, className)}>{children}</span>;
}
