import type { ReactNode } from "react";

import styles from "./Stage.module.css";
import { StageTitle } from "./StageTitle";

interface StageProps {
    title: ReactNode;
    /** Goes in front of the title. */
    icon?: string;
    /** One or two short sentences. */
    children?: ReactNode;
    facts?: { label: string; value: string }[];
    actions?: ReactNode;
    picture?: ReactNode;
    /** Anything longer, below all of that. */
    more?: ReactNode;
}

/** What is said beside the list: a title, a sentence, a few facts. Every page is one of these. */
export function Stage({ title, icon, children, facts, actions, picture, more }: StageProps) {
    return (
        <article className={styles.stage}>
            <StageTitle title={title} icon={icon} />
            {children && (
                <p className="mt-4 max-w-text text-pretty text-lead text-ink-soft">{children}</p>
            )}
            {facts && (
                <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-4">
                    {facts.filter(({ value }) => value).map(({ label, value }) => (
                        <div key={label}>
                            <dt className="text-small font-medium text-deep">{label}</dt>
                            <dd className="font-medium">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
            {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
            {picture && <div className="mt-8">{picture}</div>}
            {more}
        </article>
    );
}
