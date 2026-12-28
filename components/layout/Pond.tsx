"use client";

import { useEffect, useRef, useState } from "react";

import { createPondScene, type PondScene } from "./pond-scene";

/**
 * A living painting of a pond that rises from the bottom edge of the page.
 * It is see-through above the water, so it can close any page or footer.
 */
export function Pond() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let scene: PondScene | null = null;
        let current = new AbortController();
        // Add ?hour=18 to the address to see the pond at another time of day.
        const wanted = Number.parseFloat(new URLSearchParams(window.location.search).get("hour") ?? "");
        const hour = Number.isFinite(wanted) ? ((wanted % 24) + 24) % 24 : undefined;

        const start = async () => {
            current.abort();
            scene?.destroy();
            scene = null;
            const attempt = new AbortController();
            current = attempt;

            try {
                const created = await createPondScene(canvas, {
                    still: motionQuery.matches,
                    hour,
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
                    console.warn("Moving pond unavailable, showing the still painting.", error);
                    setHasFailed(true);
                }
            }
        };

        const onLost = () => setHasFailed(true);

        // It sits at the end of the page, so nothing is loaded until it is nearly in view.
        const approach = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                approach.disconnect();
                start();
                motionQuery.addEventListener("change", start);
            },
            { rootMargin: "600px" },
        );
        approach.observe(canvas);
        canvas.addEventListener("webglcontextlost", onLost);

        return () => {
            approach.disconnect();
            motionQuery.removeEventListener("change", start);
            canvas.removeEventListener("webglcontextlost", onLost);
            current.abort();
            scene?.destroy();
        };
    }, []);

    return (
        <div
            role="img"
            aria-label="A painting of sea-grape leaves floating on a pond."
            className="relative h-[min(max(31.5dvh,189px),51.5vw)] w-full overflow-hidden"
        >
            {hasFailed && (
                // eslint-disable-next-line @next/next/no-img-element -- only fetched if the moving scene can't run
                <img
                    src="/assets/hero/leaf-pond/still.webp"
                    alt=""
                    className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
                />
            )}
            <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${hasFailed ? "invisible" : ""}`} />
        </div>
    );
}
