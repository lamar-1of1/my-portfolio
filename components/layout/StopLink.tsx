"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ComponentProps, useRef } from "react";

import type { Stop } from "@/lib/content/stops";
import { glideTo } from "@/lib/open-stop";
import { travel } from "@/lib/travel";

interface StopLinkProps extends Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> {
    stop: Stop;
    /** The size of its icon. */
    iconClassName?: string;
    iconId?: string;
    /** The iconId of another link to the same place, whose icon this one sends instead of showing its own. */
    sends?: string;
}

/** A link with the icon of the project it leads to, which flies up to become part of that page's title. */
export function StopLink({ stop: { href, icon }, iconClassName, iconId, sends, children, ...rest }: StopLinkProps) {
    const router = useRouter();
    const iconRef = useRef<HTMLImageElement>(null);

    return (
        <Link
            {...rest}
            href={href}
            onNavigate={(event) => {
                if (glideTo(href)) {
                    event.preventDefault();
                    return;
                }
                // SmoothScroll glides down to a section once its page has opened.
                const isSection = href.includes("#");
                const sent = sends ? document.getElementById(sends) : iconRef.current;
                // Nothing to carry and nowhere to glide back from: just an ordinary link.
                if (!sent && !isSection && window.scrollY < 2) return;
                event.preventDefault();
                travel(sent, () => router.push(href, { scroll: !isSection }));
            }}
        >
            {icon && !sends && (
                // eslint-disable-next-line @next/next/no-img-element -- already small enough to send as it is
                <img ref={iconRef} id={iconId} src={icon} alt="" width={40} height={40} className={iconClassName} />
            )}
            {children}
        </Link>
    );
}
