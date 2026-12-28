"use client";

import { useEffect, useRef, useState } from "react";

import { createPaintedScene, type PaintedScene } from "./painted-bathsheba-scene";

/**
 * A watercolour and coloured pencil Bathsheba that moves, filling the screen.
 * With reduced motion it is drawn once and holds still; without WebGL a
 * finished picture is shown instead.
 */
export function PaintedBathsheba() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let scene: PaintedScene | null = null;
        let current = new AbortController();

        const start = async () => {
            current.abort();
            scene?.destroy();
            scene = null;
            const attempt = new AbortController();
            current = attempt;

            try {
                const created = await createPaintedScene(canvas, {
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
                    console.warn("Moving scene unavailable, showing the still painting.", error);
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
    }, []);

    return (
        <section
            role="img"
            aria-label="A painting of Bathsheba beach in Barbados: waves roll in past the great rock while someone works on a laptop on the sand."
            className="relative -mx-8 h-dvh overflow-hidden bg-[#faf7ef]"
        >
            {hasFailed && (
                // eslint-disable-next-line @next/next/no-img-element -- only fetched if the moving scene can't run
                <img
                    src="/assets/hero/bathsheba-painted/still.webp"
                    alt=""
                    className="absolute inset-0 h-full w-full object-contain object-bottom"
                />
            )}
            <canvas
                ref={canvasRef}
                className={`absolute inset-0 h-full w-full ${hasFailed ? "invisible" : ""}`}
            />
        </section>
    );
}
