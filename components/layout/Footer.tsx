import { BarbadosClock } from "@/components/features/home/BarbadosClock";
import { BarbadosFlag } from "@/components/shared/BarbadosFlag";
import { cn } from "@/lib/utils";

/** One small line at the end of every page, in the mist. */
export function Footer({ className }: { className?: string }) {
    return (
        <footer className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[0.9375rem] font-medium text-ink", className)}>
            {/* The browser's year is right even when the page was built in the one before. */}
            <span suppressHydrationWarning>&copy; {new Date().getFullYear()} Lamar</span>
            <span aria-hidden="true">&middot;</span>
            <span className="whitespace-nowrap">
                <BarbadosFlag className="mr-[0.35em]" />
                Barbados
            </span>
            <BarbadosClock isPlain />
        </footer>
    );
}
