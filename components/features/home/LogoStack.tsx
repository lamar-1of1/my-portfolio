import type { CSSProperties } from "react";

import { LogoCard } from "@/components/features/logos/LogoCard";
import { Arrive } from "@/components/shared/Arrive";
import { LOGOS } from "@/lib/content/logos";
import { cn } from "@/lib/utils";

import styles from "./ProjectStack.module.css";
import { StackList } from "./StackList";

/** The logos as a stack of cards, like the projects above them. */
export function LogoStack() {
    return (
        <StackList className={cn(styles.stack, styles.pair)} style={{ "--last": LOGOS.length - 1 } as CSSProperties}>
            {LOGOS.map((logo, i) => (
                <Arrive as="li" key={logo.slug} className={styles.place} style={{ "--at": i } as CSSProperties}>
                    <LogoCard logo={logo} />
                </Arrive>
            ))}
        </StackList>
    );
}
