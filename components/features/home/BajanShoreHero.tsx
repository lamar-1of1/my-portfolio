"use client";

import Link from "next/link";
import { Outfit } from "next/font/google";
import { useEffect, useRef, useState } from "react";

import { createBajanShoreScene, type BajanShoreScene } from "./bajan-shore-scene";

const display = Outfit({ subsets: ["latin"], weight: ["400", "600"] });

const ASSETS = "/assets/hero/bajan-shore";

/** A sheet of torn paper: a living painting on top, a short introduction below. */
export function BajanShoreHero() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let scene: BajanShoreScene | null = null;
        let current = new AbortController();
        // Add ?hour=18.2 to the address to see the scene at another time of day.
        const wanted = Number.parseFloat(new URLSearchParams(window.location.search).get("hour") ?? "");
        const hour = Number.isFinite(wanted) ? ((wanted % 24) + 24) % 24 : undefined;

        const start = async () => {
            current.abort();
            scene?.destroy();
            scene = null;
            const attempt = new AbortController();
            current = attempt;

            try {
                const created = await createBajanShoreScene(canvas, {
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
        // --u is one hundredth of the poster's height, so the art and the type scale together.
        <section className="relative -mx-8 flex min-h-dvh flex-col overflow-hidden bg-[#f9f7f0] text-[#20201d] [--u:min(max(1dvh,6px),1.64vw)]">
            <div
                role="img"
                aria-label="A painting of a Barbados shoreline above an open laptop. A small whistling frog leaps from a floating sea-grape leaf into the laptop, where Bathsheba and its great rock fill the screen."
                className="relative h-[calc(var(--u)*59)] shrink-0 overflow-hidden"
            >
                {hasFailed && (
                    // eslint-disable-next-line @next/next/no-img-element -- only fetched if the moving scene can't run
                    <img
                        src={`${ASSETS}/still.webp`}
                        alt=""
                        className="absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2"
                    />
                )}
                <canvas
                    ref={canvasRef}
                    className={`absolute inset-0 h-full w-full ${hasFailed ? "invisible" : ""}`}
                />
            </div>

            <div className="relative flex grow flex-col">
                <div className="mx-auto w-full max-w-[calc(var(--u)*70.6)] px-[max(1.5rem,calc(var(--u)*4.7))] pb-[max(1.25rem,calc(var(--u)*3))] pt-[calc(var(--u)*3.2)]">
                    <p className={`${display.className} flex items-center gap-[0.32em] text-[max(1.6rem,calc(var(--u)*4))] font-semibold leading-none tracking-[-0.02em]`}>
                        <FrogMark />
                        Lamar
                    </p>
                    <h1 className={`${display.className} mt-[calc(var(--u)*2.8)] text-balance text-[max(1.6rem,calc(var(--u)*3.75))] leading-[1.1] tracking-[-0.005em]`}>
                        Designing and building calm, useful products from Barbados.
                    </h1>
                    <p className="mt-[calc(var(--u)*2.2)] text-pretty text-[max(0.95rem,calc(var(--u)*1.7))] leading-[1.45]">
                        I design and build polished product pages, platforms and interactive
                        web experiences, with clean structure, motion and responsive detail.
                    </p>
                    <nav aria-label="Main" className="mt-[calc(var(--u)*2.4)] flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[max(0.9rem,calc(var(--u)*1.75))] uppercase">
                        <Link
                            href="/projects"
                            className="mr-1.5 inline-flex h-11 items-center rounded-lg border-[1.5px] border-[#20201d] px-3.5 transition-colors hover:bg-[#20201d] hover:text-[#f9f7f0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#20201d]"
                        >
                            See my work
                        </Link>
                        {[
                            ["About", "/about"],
                            ["Contact", "/contact"],
                        ].map(([label, href]) => (
                            <Link
                                key={href}
                                href={href}
                                className="inline-flex h-11 items-center rounded-lg px-3 transition-colors hover:bg-[#20201d]/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#20201d]"
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                </div>

                {/* Torn edges, only around the lower half of the sheet. Each strip is a pixel
                    slimmer than its picture, or the black outer edge wraps round as a hairline. */}
                <span
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${ASSETS}/torn-side.svg)` }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-[9px] bg-[length:10px_450px] bg-repeat-y [mask-image:linear-gradient(transparent,#000_1.25rem)]"
                />
                <span
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${ASSETS}/torn-side.svg)` }}
                    className="pointer-events-none absolute inset-y-0 right-0 w-[9px] -scale-x-100 bg-[length:10px_450px] bg-[position:0_170px] bg-repeat-y [mask-image:linear-gradient(transparent,#000_1.25rem)]"
                />
                <span
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${ASSETS}/torn-bottom.svg)` }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[9px] bg-[length:600px_10px] bg-bottom bg-repeat-x"
                />
            </div>
        </section>
    );
}

/** The whistling frog, cut down to one ink shape. */
function FrogMark() {
    return (
        <svg viewBox="0 0 100 88" aria-hidden="true" className="h-[0.86em] w-auto" fill="currentColor">
            <path
                fillRule="evenodd"
                d="M8 26c1-8 8-11 14-12C24 5 36 2 42 9c10 2 20 10 28 18 13 12 24 27 24 40 0 10-6 15-15 15H34c-3 0-4-5 0-6l9-2c-6-5-10-11-12-18-2 6-4 11-6 16l-3 8c-1 3-3 3-6 3h-5c-4 0-4-5 0-6l4-1c4-9 8-19 8-30-6-3-15-8-15-20Zm23-14a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm28 60c-3-11 6-21 17-19-13-7-29 5-25 19h8Z"
            />
        </svg>
    );
}
