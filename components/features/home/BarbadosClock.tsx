"use client";

import { useSyncExternalStore } from "react";

import { Ripples } from "@/components/shared/Ripples";
import { barbadosSky } from "@/lib/barbados-time";
import { cn } from "@/lib/utils";

const TIME = new Intl.DateTimeFormat("en-US", { timeZone: "America/Barbados", hour: "numeric", minute: "2-digit" });

const watchClock = (update: () => void) => {
    const timer = window.setInterval(update, 5000);
    return () => window.clearInterval(timer);
};
const thisMinute = () => Math.floor(Date.now() / 60_000);

interface BarbadosClockProps {
    /** Without the rings of water, in the colour of the words around it. */
    isPlain?: boolean;
}

/** The time in Barbados now, with the sun or the moon beside it. */
export function BarbadosClock({ isPlain = false }: BarbadosClockProps) {
    // The server cannot know when the page will be read, so it only keeps the room.
    const minute = useSyncExternalStore(watchClock, thisMinute, () => 0);
    const now = new Date(minute * 60_000);
    const isNight = barbadosSky(now).night > 0.5;
    const appear = cn("transition-[opacity,visibility] duration-700 ease-out", !minute && "invisible opacity-0");

    const clock = (
        <>
            {/* Its middle is level with the middle of the numbers. The moon is off to one side of its circle, so it has its own box. */}
            <svg viewBox={isNight ? "1.56 2.44 16 16" : "0 0 20 20"} aria-hidden="true" className="mr-[0.3em] inline-block size-[1em] align-[-0.15em]">
                {isNight ? (
                    <path d="M16.6 12.4A7.2 7.2 0 0 1 7.6 3.4 7.2 7.2 0 1 0 16.6 12.4Z" fill="#8f86d6" />
                ) : (
                    <>
                        <circle cx="10" cy="10" r="4.2" fill="#edc93f" />
                        <path
                            d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"
                            stroke="#edc93f"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                    </>
                )}
            </svg>
            {/* Some browsers put a narrow space before am and pm, and others a plain one. */}
            <span>{TIME.format(now).toLowerCase()}</span>
        </>
    );

    return isPlain ? (
        <span className={cn("whitespace-nowrap tabular-nums", appear)}>{clock}</span>
    ) : (
        <Ripples className={cn("text-ink", appear)}>{clock}</Ripples>
    );
}
