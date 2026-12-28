import type { ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { Mist } from "@/components/layout/Mist";
import { MobileNav } from "@/components/layout/MobileNav";
import { StopList } from "@/components/layout/StopList";
import { cn } from "@/lib/utils";

import styles from "./SiteFrame.module.css";

interface SiteFrameProps {
    /** Fits the whole page in the window, with nothing to scroll to. For pages that only say a little. */
    isOneScreen?: boolean;
    children: ReactNode;
}

/**
 * The list stays in view while whatever is beside it, and the pond above, change. Phones have
 * a bar over the pond instead, upright or on their side, which opens the same list across the whole screen.
 */
export function SiteFrame({ isOneScreen = false, children }: SiteFrameProps) {
    return (
        <>
            <MobileNav />
            <Mist />
            {/* In front of the mist. Only the footer is in its thickest part. */}
            <div
                className={cn(
                    "relative mx-auto grid w-full max-w-208 gap-x-10 pb-10 pt-[clamp(1.5rem,4dvh,3.5rem)] beside:max-w-6xl beside:grid-cols-[15rem_minmax(0,1fr)] beside:pb-14 beside:lg:grid-cols-[18.5rem_minmax(0,1fr)] beside:lg:gap-x-32",
                    isOneScreen && cn(styles.oneScreen, "pb-6 beside:pb-8"),
                )}
            >
                {/* On phones otherwise always a screen tall, so even a short page scrolls. */}
                <div className={cn("beside:col-start-2", !isOneScreen && "min-h-lvh beside:min-h-0")}>{children}</div>
                <StopList className="hidden self-start beside:sticky beside:top-6 beside:col-start-1 beside:row-start-1 beside:row-end-3 beside:-mt-1.5 beside:block" />
                <Footer className={cn("beside:col-start-2 beside:row-start-2", isOneScreen ? "mt-8" : "mt-20 beside:mt-24")} />
            </div>
        </>
    );
}
