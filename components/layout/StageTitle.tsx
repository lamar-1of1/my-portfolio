"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

import { land } from "@/lib/travel";
import { cn } from "@/lib/utils";

import styles from "./Stage.module.css";

/** A page's title, after its icon if it has one. lib/travel.ts counts on the icon being one em tall, at the left edge. */
export function StageTitle({ title, icon }: { title: ReactNode; icon?: string }) {
    const iconRef = useRef<HTMLImageElement>(null);

    // Before the page is first drawn, so the icon that flew here never blinks.
    useLayoutEffect(() => land(iconRef.current), []);

    return (
        // Level with the name at the top of the list beside it, whose middle is 14px down, or 16px where rows are taller for touch.
        <div
            data-title
            className={cn(
                styles.title,
                "flex items-start gap-[0.32em] text-display beside:mt-[calc(0.875rem-0.55em)] beside:pointer-coarse:mt-[calc(1rem-0.55em)]",
            )}
        >
            {icon && (
                // eslint-disable-next-line @next/next/no-img-element -- already small enough to send as it is
                <img ref={iconRef} src={icon} alt="" width={44} height={44} decoding="sync" className="mt-[0.05em] size-[1em] shrink-0 object-contain" />
            )}
            <h1 className="min-w-0 text-balance">{title}</h1>
        </div>
    );
}
