import { cn } from "@/lib/utils";

/** The flag of Barbados, as tall as the capital letters beside it. The name is always next to it, so it is only for the eye. */
export function BarbadosFlag({ className }: { className?: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- a small drawing
        <img
            src="/flag_bb.svg.svg"
            alt=""
            width={1200}
            height={800}
            className={cn("inline-block h-[0.86em] w-auto rounded-[0.2em] align-[-0.08em] shadow-[0_0_0_1px_rgb(18_50_90/0.12),0_1px_2px_rgb(18_50_90/0.25)]", className)}
        />
    );
}
