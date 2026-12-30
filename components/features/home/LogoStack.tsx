import type { CSSProperties, ReactNode } from "react";

import card from "@/components/features/projects/ProjectCard.module.css";
import { Arrive } from "@/components/shared/Arrive";
import { Logo } from "@/components/shared/Logo";
import { cn } from "@/lib/utils";

import styles from "./LogoStack.module.css";
import stack from "./ProjectStack.module.css";
import { StackList } from "./StackList";

interface LogoCard {
    name: string;
    /** In at most 40 letters, so it fits on one line under the name. */
    line: string;
    look: string;
    icon: ReactNode;
    logo: ReactNode;
}

/** MachelTV's are backgrounds and not pictures, so browsers do not offer to save them. They are made by design-samples/logos/make.cjs. */
const LOGOS: LogoCard[] = [
    {
        name: "My logo",
        line: "A leaf resting on water.",
        look: styles.lamar,
        icon: <Logo className={styles.leaf} />,
        logo: <Logo className={styles.mark} />,
    },
    {
        name: "MachelTV",
        line: "A logo and banner for YouTube.",
        look: styles.machel,
        icon: <span className={styles.face} />,
        logo: (
            <div
                role="img"
                aria-label="A laughing man in a hat and sunglasses at a microphone, over the words: MachelTV. Loud mouth, loud politics and everything else in between."
                className={cn(styles.mark, styles.machelMark)}
            />
        ),
    },
];

/** Logos as a stack of cards, like the projects above them. There is nothing more to open, so these have no arrow. */
export function LogoStack() {
    return (
        <StackList className={cn(stack.stack, stack.pair)} style={{ "--last": LOGOS.length - 1 } as CSSProperties}>
            {LOGOS.map(({ name, line, look, icon, logo }, i) => (
                <Arrive as="li" key={name} className={stack.place} style={{ "--at": i } as CSSProperties}>
                    <div className={cn(card.card, look)}>
                        <div data-head className={card.top}>
                            <span aria-hidden="true" className={card.tile}>
                                {icon}
                            </span>
                            <div className={card.words}>
                                <h3 className={card.name}>{name}</h3>
                                <p className={card.line}>{line}</p>
                            </div>
                        </div>
                        <div className={cn(card.cover, styles.cover)}>{logo}</div>
                    </div>
                </Arrive>
            ))}
        </StackList>
    );
}
