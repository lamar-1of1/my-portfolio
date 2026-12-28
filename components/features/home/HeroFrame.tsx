import type { ReactNode } from "react";

/**
 * Holds the header picture in from the screen edges. The navbar's tab is cut into
 * its top edge, so the space above (pt-3 / md:pt-4) must match pictureTop in Navbar.
 * The picture inside should fill this box (absolute inset-0), not the screen.
 */
export function HeroFrame({ children }: { children: ReactNode }) {
    return (
        <section id="home" className="page-container pb-6 pt-3 md:pb-8 md:pt-4">
            <div
                data-hero-scene
                className="relative h-[calc(100svh-2.25rem)] min-h-[26rem] overflow-hidden rounded-[1.75rem] md:h-[calc(100svh-3rem)] md:rounded-[2.25rem]"
            >
                {children}
            </div>
        </section>
    );
}
