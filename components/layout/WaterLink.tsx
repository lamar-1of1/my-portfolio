"use client";

import Link from "next/link";
import { type ComponentProps, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import styles from "./WaterLink.module.css";

type WaterLinkProps = Omit<ComponentProps<typeof Link>, "children"> & {
    label: string;
    /** Keeps the water in, for the page the link points to. */
    isFull?: boolean;
};

/** Pixels between two points on the water's surface. */
const STEP = 4;
/** How far below the top edge the water settles, so no crest is ever cut off. */
const BRIM = 8;

/**
 * A button that fills with water when pointed at. The surface is a row of joined
 * springs, so it swells where the pointer enters and ripples as it moves across.
 * The words change colour at the waterline.
 */
export function WaterLink({ label, isFull = false, className, ...props }: WaterLinkProps) {
    const linkRef = useRef<HTMLAnchorElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sunkRef = useRef<HTMLSpanElement>(null);
    const fillRef = useRef<(isFull: boolean) => void>(() => {});

    useEffect(() => {
        const link = linkRef.current;
        const canvas = canvasRef.current;
        const sunk = sunkRef.current;
        const pen = canvas?.getContext("2d");
        if (!link || !canvas || !sunk || !pen) return;

        const palette = getComputedStyle(link);
        const colour = (name: string) => palette.getPropertyValue(`--color-${name}`).trim();
        const [foam, mist, shallow, lagoon, pond, deep] = ["foam", "mist", "shallow", "lagoon", "pond", "deep"].map(colour);

        // Without the palette the plain CSS background stays, which looks the same when empty.
        if (![foam, mist, shallow, lagoon, pond, deep].every(Boolean)) return;

        const still = window.matchMedia("(prefers-reduced-motion: reduce)");
        let width = 0;
        let height = 0;
        let heights = new Float32Array(0);
        let speeds = new Float32Array(0);
        let level = 0; // 0 is empty, 1 is full
        let rise = 0; // how fast the level is changing
        let isPointed = false;
        let isKept = false;
        let frame = 0;
        let last = 0;
        let clock = 0;
        let pointerX = 0;

        const surface = (x: number, layer: number) => {
            const at = Math.min(heights.length - 1, Math.max(0, x / STEP));
            const i = Math.floor(at);
            const ripple = heights[i] + ((heights[i + 1] ?? heights[i]) - heights[i]) * (at - i);
            // Two slow swells of different lengths never quite repeat.
            const swell =
                Math.sin(x * 0.052 + clock * 1.9 + layer * 2.1) * 1.25 +
                Math.sin(x * 0.027 - clock * 1.25 + layer * 4.4) * 1.35;
            const empty = height + 9 + layer * 2;
            const full = BRIM - layer * 3.2;
            const y = empty + (full - empty) * level + swell * (1 + layer * 0.2) + ripple * (1 - layer * 0.35);
            // Crests ease off as they near the top edge instead of being cut flat by it.
            const top = 5 - layer * 1.4;
            return y >= top ? y : top - 3 * Math.tanh((top - y) / 3);
        };

        const trace = (layer: number) => {
            pen.beginPath();
            pen.moveTo(0, surface(0, layer));
            for (let x = STEP / 2; x <= width + STEP; x += STEP / 2) pen.lineTo(x, surface(x, layer));
        };
        const pour = (layer: number, paint: string | CanvasGradient) => {
            trace(layer);
            pen.lineTo(width + STEP, height + 2);
            pen.lineTo(0, height + 2);
            pen.closePath();
            pen.fillStyle = paint;
            pen.fill();
        };

        const draw = () => {
            const ratio = canvas.width / width;
            pen.setTransform(ratio, 0, 0, ratio, 0, 0);

            const empty = pen.createLinearGradient(0, 0, width, height);
            empty.addColorStop(0, pond);
            empty.addColorStop(1, deep);
            pen.fillStyle = empty;
            pen.fillRect(0, 0, width, height);

            if (level > 0.001) {
                pen.globalAlpha = 0.45;
                pour(2, lagoon);
                pen.globalAlpha = 1;
                pour(1, lagoon);
                const water = pen.createLinearGradient(0, 0, 0, height);
                water.addColorStop(0.1, mist);
                water.addColorStop(0.6, shallow);
                water.addColorStop(1, lagoon);
                pour(0, water);
                // A thin line of foam that swells and breaks along the crest.
                pen.lineCap = "round";
                pen.strokeStyle = foam;
                for (let x = 0; x < width; x += 3) {
                    const weight = Math.sin(x * 0.085 + clock * 0.9) + Math.sin(x * 0.041 - clock * 0.6);
                    if (weight < 0.1) continue;
                    pen.lineWidth = Math.min(1.7, weight * 1.15);
                    pen.beginPath();
                    pen.moveTo(x, surface(x, 0));
                    pen.lineTo(x + 3, surface(x + 3, 0));
                    pen.stroke();
                }
            }

            const line: string[] = [];
            for (let x = 0; x <= width; x += STEP) line.push(`${x}px ${surface(x, 0).toFixed(1)}px`);
            sunk.style.clipPath = `polygon(${line.join(",")},${width}px ${height + 40}px,0 ${height + 40}px)`;
        };

        const isWanted = () => isPointed || isKept;

        const tick = (now: number) => {
            frame = 0;
            if (!width) return;
            const seconds = last ? Math.min((now - last) / 1000, 0.034) : 0.016;
            last = now;
            clock += seconds;

            // The level is a soft spring: it swells a little past full, then settles.
            const goal = isWanted() ? 1 : 0;
            const pull = goal ? 40 : 30;
            const drag = goal ? 8.6 : 9.4;
            const steps = 3;
            const slice = seconds / steps;
            for (let s = 0; s < steps; s++) {
                rise += ((goal - level) * pull - rise * drag) * slice;
                level = Math.max(0, level + rise * slice);
                for (let i = 0; i < heights.length; i++) {
                    const left = heights[i - 1] ?? heights[i];
                    const right = heights[i + 1] ?? heights[i];
                    speeds[i] += ((left + right - 2 * heights[i]) * 900 - heights[i] * 55 - speeds[i] * 3.6) * slice;
                }
                for (let i = 0; i < heights.length; i++) heights[i] += speeds[i] * slice;
            }
            draw();

            if (goal || level > 0.002 || Math.abs(rise) > 0.01) frame = requestAnimationFrame(tick);
            else {
                level = rise = last = 0;
                heights.fill(0);
                speeds.fill(0);
                draw();
            }
        };
        const run = () => {
            if (!width) return;
            if (still.matches) {
                level = isWanted() ? 1 : 0;
                draw();
            } else if (!frame) {
                last = 0;
                frame = requestAnimationFrame(tick);
            }
        };

        /** Pushes the surface up (or down) around x. */
        const push = (x: number, force: number) => {
            for (let i = 0; i < heights.length; i++) {
                const away = (i * STEP - x) / 11;
                speeds[i] -= force * Math.exp(-away * away);
            }
        };
        const xOf = (event: PointerEvent) => event.clientX - link.getBoundingClientRect().left;

        const onEnter = (event: PointerEvent) => {
            isPointed = true;
            pointerX = xOf(event);
            push(pointerX, 130);
            run();
        };
        const onMove = (event: PointerEvent) => {
            const x = xOf(event);
            push(x, Math.min(34, Math.abs(x - pointerX) * 4));
            pointerX = x;
        };
        const onDown = (event: PointerEvent) => push(xOf(event), -150);
        const onLeave = () => {
            isPointed = link.matches(":focus-visible");
            run();
        };
        const onFocus = () => {
            if (!link.matches(":focus-visible")) return;
            isPointed = true;
            run();
        };
        const onBlur = () => {
            isPointed = link.matches(":hover");
            run();
        };

        const sizes = new ResizeObserver(() => {
            width = link.clientWidth;
            height = link.clientHeight;
            if (!width) return;
            const ratio = Math.max(2, window.devicePixelRatio || 1);
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            heights = new Float32Array(Math.ceil(width / STEP) + 2);
            speeds = new Float32Array(heights.length);
            draw();
            link.dataset.live = "true";
            if (isWanted()) run();
        });
        sizes.observe(link);

        fillRef.current = (next) => {
            isKept = next;
            run();
        };

        link.addEventListener("pointerenter", onEnter);
        link.addEventListener("pointermove", onMove);
        link.addEventListener("pointerdown", onDown);
        link.addEventListener("pointerleave", onLeave);
        link.addEventListener("focus", onFocus);
        link.addEventListener("blur", onBlur);
        return () => {
            cancelAnimationFrame(frame);
            sizes.disconnect();
            link.removeEventListener("pointerenter", onEnter);
            link.removeEventListener("pointermove", onMove);
            link.removeEventListener("pointerdown", onDown);
            link.removeEventListener("pointerleave", onLeave);
            link.removeEventListener("focus", onFocus);
            link.removeEventListener("blur", onBlur);
        };
    }, []);

    useEffect(() => fillRef.current(isFull), [isFull]);

    return (
        <Link {...props} ref={linkRef} className={cn(styles.water, className)}>
            <canvas ref={canvasRef} aria-hidden="true" className={styles.pool} />
            <span className="relative">{label}</span>
            <span ref={sunkRef} aria-hidden="true" className={styles.sunk}>
                {label}
            </span>
        </Link>
    );
}
