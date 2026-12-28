import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import styles from "./Touches.module.css";

/** A link to another site, underlined with a row of dots. It can be pressed a little above and below, for thumbs. */
export function DottedLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a href={href} target="_blank" rel="noreferrer" className={cn("focus-ring relative after:absolute after:inset-x-0 after:-inset-y-2", styles.dotted)}>
            {children}
        </a>
    );
}
