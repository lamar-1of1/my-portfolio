import { type ReactNode, useId } from "react";

import { cn } from "@/lib/utils";

import styles from "./Touches.module.css";

/** Under the painted faces until their pictures have loaded. */
const UNDER = { water: "#6fc0e2", leaf: "#acc473", coral: "#ee927f", paper: "", yellow: "", lavender: "" };

/** The first three are cut from the painting of the pond, the coral one with its water turned pink. */
const FACES = {
    water: "/assets/stickers/water.webp",
    leaf: "/assets/stickers/leaf.webp",
    coral: "/assets/stickers/coral.webp",
    paper: "#fffdf6",
    yellow: "#f7dc4a",
    lavender: "#d8d0f6",
};

interface StickerProps {
    face: keyof typeof FACES;
    tilt?: "left" | "right";
    /** What is drawn on it, as SVG in a square of 48. */
    children: ReactNode;
    className?: string;
}

/** A small sticker with one corner lifting. In a line of text it is a little taller than the letters. */
export function Sticker({ face, tilt = "left", children, className }: StickerProps) {
    const id = useId();
    const fill = FACES[face];

    return (
        <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
            data-tilt={tilt}
            // The margins take back what is taller than the line, so lines with one stay level with the rest.
            className={cn("-my-[0.2em] inline-block size-[1.36em] align-[-0.34em]", styles.sticker, className)}
        >
            <defs>
                <clipPath id={`${id}face`}>
                    <path d="M14 6.2H34Q41.8 6.2 41.8 14V29.7L29.7 41.8H14Q6.2 41.8 6.2 34V14Q6.2 6.2 14 6.2Z" />
                </clipPath>
                <linearGradient id={`${id}fold`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset=".1" stopColor="#cfd8d6" />
                    <stop offset=".5" stopColor="#fffdf6" />
                </linearGradient>
            </defs>
            <path d="M13 3H35Q45 3 45 13V31L31 45H13Q3 45 3 35V13Q3 3 13 3Z" fill="#fffdf6" />
            <g clipPath={`url(#${id}face)`}>
                <rect width="48" height="48" fill={UNDER[face] || fill} />
                {fill.startsWith("/") && (
                    <image href={fill} x="3" y="3" width="42" height="42" preserveAspectRatio="xMidYMid slice" />
                )}
                {children}
            </g>
            <path d="M45 31L31 45Q33 38 31.5 33Q38 33.5 45 31Z" fill={`url(#${id}fold)`} />
        </svg>
    );
}
