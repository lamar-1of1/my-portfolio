"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

import { createLeafPondScene, POND_IMAGES, type LeafPondScene } from "@/components/features/home/leaf-pond-scene";
import { findStop, STOPS } from "@/lib/content/stops";

/** On upright screens the moving scene looks a little further right, so this does too. */
function StillPond() {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- already the size it is shown at
        <img
            src="/assets/hero/leaf-pond/still-top.webp"
            alt=""
            className="absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 transition-opacity duration-700 starting:opacity-0 [@media(max-aspect-ratio:82/100)]:-translate-x-[calc(50%+7.7vw)]"
        />
    );
}

/**
 * The site's header: a living painting of a pond across the top of every page.
 * It sits in the layout, so it keeps moving while the page below it changes. Its colours
 * follow the time of day in Barbados and the project that is open, carried in by a swell
 * that runs down or up the list with you. The page opens on bare paper and the water comes in
 * over it. The still painting is only for browsers that cannot show the moving one.
 */
export function PondHeader() {
    // Asked for with the page itself, so the water comes in as early as it can.
    for (const src of POND_IMAGES) preload(src, { as: "image", fetchPriority: "high" });

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<LeafPondScene | null>(null);
    const [state, setState] = useState<"loading" | "opening" | "full" | "failed">("loading");

    const pathname = usePathname();
    const lastPathRef = useRef(pathname);
    useEffect(() => {
        const from = lastPathRef.current;
        if (from === pathname) return;
        lastPathRef.current = pathname;
        sceneRef.current?.change(STOPS[findStop(pathname)]?.scene, findStop(pathname) < findStop(from) ? -1 : 1);
    }, [pathname]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        const phoneQuery = window.matchMedia("(width < 48rem) or (height < 36rem)");
        let current = new AbortController();
        // Add ?hour=18 to the address to see the pond at another time of day.
        const wanted = Number.parseFloat(new URLSearchParams(window.location.search).get("hour") ?? "");
        const hour = Number.isFinite(wanted) ? ((wanted % 24) + 24) % 24 : undefined;

        const start = async () => {
            current.abort();
            sceneRef.current?.destroy();
            sceneRef.current = null;
            const attempt = new AbortController();
            current = attempt;
            const path = lastPathRef.current;
            const still = motionQuery.matches;

            try {
                const created = await createLeafPondScene(canvas, {
                    still,
                    hour,
                    scene: STOPS[findStop(path)]?.scene,
                    hasBar: () => phoneQuery.matches,
                    onFull: () => setState((now) => (now === "failed" ? now : "full")),
                    signal: attempt.signal,
                });
                if (attempt.signal.aborted) {
                    created?.destroy();
                    return;
                }
                sceneRef.current = created;
                // The page may have changed while the painting was loading.
                if (lastPathRef.current !== path) created?.change(STOPS[findStop(lastPathRef.current)]?.scene, 1);
                // A pond that holds still is full from the start.
                setState(!created ? "failed" : still ? "full" : "opening");
            } catch (error) {
                if (!attempt.signal.aborted) {
                    console.warn("Moving scene unavailable, showing the still painting.", error);
                    setState("failed");
                }
            }
        };

        const onLost = () => setState("failed");

        start();
        motionQuery.addEventListener("change", start);
        canvas.addEventListener("webglcontextlost", onLost);

        return () => {
            motionQuery.removeEventListener("change", start);
            canvas.removeEventListener("webglcontextlost", onLost);
            current.abort();
            sceneRef.current?.destroy();
            sceneRef.current = null;
        };
    }, []);

    return (
        // On phones the logo and the menu wait for it to be full (see MobileNav.module.css).
        <header id="pond" data-state={state} className="relative shrink-0">
            <div
                role="img"
                aria-label="A painting of sea-grape leaves floating on a pond."
                className="relative h-(--pond-height) overflow-hidden"
            >
                {state === "failed" ? <StillPond /> : <noscript><StillPond /></noscript>}
                <canvas
                    ref={canvasRef}
                    // Its first frame is bare paper, so there is nothing to fade in, except when it holds still.
                    className={`absolute inset-0 h-full w-full motion-reduce:transition-opacity motion-reduce:duration-700 ${state === "opening" || state === "full" ? "" : "opacity-0"}`}
                />
            </div>
        </header>
    );
}
