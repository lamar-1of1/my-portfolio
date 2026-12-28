"use client";

import { useEffect, useRef, useState } from "react";

import {
    BEACH_ASSETS,
    BEACH_FOCUS,
    createLivingBeachScene,
    type BeachLook,
    type LivingBeachScene,
} from "./living-beach-scene";

/**
 * A Barbados beach that moves, as a painting or as the photo it was painted from.
 * It fills whatever box it is put in. With reduced motion it holds still; without
 * WebGL a still picture is shown.
 */
export function LivingBeach({ look = "painted" }: { look?: BeachLook }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let scene: LivingBeachScene | null = null;
        let current = new AbortController();

        const start = async () => {
            current.abort();
            scene?.destroy();
            scene = null;
            const attempt = new AbortController();
            current = attempt;

            try {
                const created = await createLivingBeachScene(canvas, {
                    look,
                    still: motionQuery.matches,
                    signal: attempt.signal,
                });
                if (attempt.signal.aborted) {
                    created?.destroy();
                    return;
                }
                scene = created;
                setHasFailed(!created);
            } catch (error) {
                if (!attempt.signal.aborted) {
                    console.warn("Moving scene unavailable, showing the still picture.", error);
                    setHasFailed(true);
                }
            }
        };

        const onLost = () => setHasFailed(true);

        start();
        motionQuery.addEventListener("change", start);
        canvas.addEventListener("webglcontextlost", onLost);

        return () => {
            motionQuery.removeEventListener("change", start);
            canvas.removeEventListener("webglcontextlost", onLost);
            current.abort();
            scene?.destroy();
        };
    }, [look]);

    return (
        <div
            role="img"
            aria-label="Sunset over a turquoise bay in Barbados: a palm sways above the sand, boats rock at anchor, and a yellow building stands over the water on a pier."
            className="absolute inset-0 overflow-hidden bg-[#7fb4cf]"
        >
            {hasFailed && (
                // eslint-disable-next-line @next/next/no-img-element -- only fetched if the moving scene can't run
                <img
                    src={`${BEACH_ASSETS[look]}/still.webp`}
                    alt=""
                    style={{ objectPosition: `${BEACH_FOCUS.x * 100}% ${BEACH_FOCUS.y * 100}%` }}
                    className="absolute inset-0 h-full w-full object-cover"
                />
            )}
            <canvas
                ref={canvasRef}
                className={`absolute inset-0 h-full w-full ${hasFailed ? "invisible" : ""}`}
            />
        </div>
    );
}
