interface SectionHeaderProps {
    number: number;
    title: string;
    meta?: string;
}

/** Editorial section label: "01  ABOUT ———————— WHO AM I?" */
export function SectionHeader({ number, title, meta }: SectionHeaderProps) {
    return (
        <div data-section-label className="mb-8 flex items-center gap-3 md:mb-10 md:gap-4">
            <span className="text-xs font-semibold tabular-nums text-emerald-600">
                {number.toString().padStart(2, "0")}
            </span>
            <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em] text-zinc-950">
                {title}
            </span>
            <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-zinc-950/10" />
            {meta && (
                <span className="shrink-0 text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">
                    {meta}
                </span>
            )}
        </div>
    );
}
