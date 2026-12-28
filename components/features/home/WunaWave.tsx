"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { startWunaWave } from "./wuna-wave-scene";

/**
 * Wuna's wave, moving as it does on its own site. Where that cannot be drawn, a picture of it. Whatever has data-ride
 * beside it, inside the nearest data-wave, floats on it: the number is how far along it is.
 */
export function WunaWave() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isPicture, setIsPicture] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
        let stop: (() => void) | null = null;
        const riders = [...(canvas.closest("[data-wave]")?.querySelectorAll<HTMLElement>("[data-ride]") ?? [])].map(
            (element) => ({ element, at: Number(element.dataset.ride) }),
        );
        const start = () => {
            stop?.();
            stop = startWunaWave(canvas, calm.matches, riders);
            setIsPicture(!stop);
        };
        const onLost = () => setIsPicture(true);

        start();
        calm.addEventListener("change", start);
        canvas.addEventListener("webglcontextlost", onLost);
        return () => {
            calm.removeEventListener("change", start);
            canvas.removeEventListener("webglcontextlost", onLost);
            stop?.();
        };
    }, []);

    return (
        <>
            <canvas ref={canvasRef} className={`absolute inset-0 size-full ${isPicture ? "invisible" : ""}`} />
            {isPicture && (
                <Image
                    src="/assets/showcase/wuna-wave-cut.webp"
                    alt=""
                    fill
                    sizes="(min-width: 48rem) 61rem, 660px"
                    className="object-cover"
                />
            )}
        </>
    );
}
