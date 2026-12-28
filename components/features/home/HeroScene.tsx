"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import {
    COAST_FOCUS,
    createBathshebaScene,
    type BathshebaScene,
} from "./bathsheba-scene";

/**
 * The Bathsheba photo, with the moving flowers drawn over it once they load.
 * Without WebGL the photo simply stays; with reduced motion the flowers hold still.
 */
export function HeroScene() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const photoRef = useRef<HTMLImageElement>(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        const photo = photoRef.current;
        if (!canvas || !photo) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let scene: BathshebaScene | null = null;
        let current = new AbortController();

        const start = async () => {
            current.abort();
            scene?.destroy();
            scene = null;
            const attempt = new AbortController();
            current = attempt;

            try {
                await photo.decode();
                const created = await createBathshebaScene(canvas, photo, {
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
                    console.warn("Hero scene unavailable, showing the photo.", error);
                }
            }
        };

        start();
        motionQuery.addEventListener("change", start);

        return () => {
            motionQuery.removeEventListener("change", start);
            current.abort();
            scene?.destroy();
        };
    }, []);

    return (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#04182c]">
            <Image
                ref={photoRef}
                src="/assets/hero/bathsheba.webp"
                alt=""
                fill
                preload
                sizes="100vw"
                className="object-cover"
                style={{
                    objectPosition: `${COAST_FOCUS.x * 100}% ${COAST_FOCUS.y * 100}%`,
                }}
            />
            <canvas
                ref={canvasRef}
                className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${isReady ? "opacity-100" : "opacity-0"}`}
            />
            {/* Keeps the menu readable over the sky. */}
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0b2c55]/45 to-transparent" />
        </div>
    );
}
