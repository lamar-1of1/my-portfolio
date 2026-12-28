"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import {
    PAINTING_FOCUS,
    createPebblesScene,
    type PebblesScene,
} from "./pebbles-scene";

/**
 * The Pebbles Beach painting, swapped for the moving version once it loads.
 * Without WebGL the still painting stays; with reduced motion nothing moves.
 */
export function PebblesHero() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let scene: PebblesScene | null = null;
        let current = new AbortController();

        const start = async () => {
            current.abort();
            scene?.destroy();
            scene = null;
            const attempt = new AbortController();
            current = attempt;

            try {
                const created = await createPebblesScene(canvas, {
                    still: motionQuery.matches,
                    signal: attempt.signal,
                });
                if (attempt.signal.aborted) {
                    created?.destroy();
                    return;
                }
                scene = created;
                if (created) setIsReady(true);
            } catch (error) {
                if (!attempt.signal.aborted) {
                    console.warn("Hero scene unavailable, showing the still painting.", error);
                }
            }
        };

        // If the browser drops the canvas, go back to the still painting.
        const onLost = () => setIsReady(false);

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
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <Image
                src="/assets/hero/pebbles-still.webp"
                alt=""
                fill
                preload
                sizes="100vw"
                className={`object-cover transition-opacity duration-500 ${isReady ? "opacity-0 delay-500" : "opacity-100"}`}
                style={{
                    objectPosition: `${PAINTING_FOCUS.x * 100}% ${PAINTING_FOCUS.y * 100}%`,
                }}
            />
            <canvas
                ref={canvasRef}
                className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${isReady ? "opacity-100" : "opacity-0"}`}
            />
        </div>
    );
}
