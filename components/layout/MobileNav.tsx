"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

import { mirrorPond } from "@/components/features/home/leaf-pond-scene";
import { Logo, LogoLeaf } from "@/components/shared/Logo";
import { GithubIcon, InstagramIcon, XIcon } from "@/components/shared/SocialIcons";
import { GITHUB, INSTAGRAM, X } from "@/lib/content/socials";
import { findStop, STOPS, type Stop } from "@/lib/content/stops";
import { glideTo, useOpenStop, watchScroll } from "@/lib/open-stop";
import { cn } from "@/lib/utils";

import styles from "./MobileNav.module.css";

const HOME = STOPS[0];
const MIDDLE = STOPS.slice(1, -1);
const LAST = STOPS[STOPS.length - 1];

const SOCIALS = [
    { href: INSTAGRAM, label: "Instagram", icon: <InstagramIcon className="size-5.5" /> },
    { href: X, label: "X", icon: <XIcon className="size-5" /> },
    { href: GITHUB, label: "GitHub", icon: <GithubIcon className="size-5.5" /> },
];

/** Longer than the panel takes to close, in case the browser never says it has finished. */
const CLOSE_TIME = 640;

/**
 * Whether the pond has scrolled up so far that the logo and the lines are no longer on water. Its
 * lower edge is a bowl, so at the sides that is well before the last of it has gone.
 */
const isPastWater = () => {
    const pond = document.getElementById("pond")?.getBoundingClientRect();
    return !pond || pond.top + pond.height * 0.45 < 46;
};

/** Whether the page's own title has gone up under the bar. */
const isTitleGone = () => (document.querySelector("main h1")?.getBoundingClientRect().bottom ?? Infinity) < 60;

/**
 * The phone's navigation: the logo and three lines, white on the water of the pond. Once the pond
 * has scrolled away they are blue over a soft blur, and the name of the page comes between them as
 * soon as its title has gone by.
 * When the lines are pressed, a sheet of paper with the menu on it comes down over the whole page, behind
 * the header's own pond, which stays across the top.
 */
export function MobileNav() {
    const router = useRouter();
    const pathname = usePathname();
    const place = useOpenStop();
    const menuId = useId();
    const isPast = useSyncExternalStore(watchScroll, isPastWater, () => false);
    const isNamed = useSyncExternalStore(watchScroll, isTitleGone, () => false);
    const [isOpen, setIsOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const menuRef = useRef<HTMLDialogElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const waveRef = useRef<HTMLDivElement>(null);
    const waterRef = useRef<HTMLCanvasElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const timerRef = useRef<number | undefined>(undefined);
    const nextRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        const menu = menuRef.current;
        if (!menu) return;

        // The menu is only for phones, so it closes if the window grows into the other layout.
        const wide = window.matchMedia("(width >= 48rem) and (height >= 36rem)");
        const onWide = () => {
            if (wide.matches) menu.close();
        };
        // iOS scrolls the page behind an open menu that has nothing to scroll itself.
        const hold = (event: TouchEvent) => {
            const rows = menu.querySelector("nav");
            const isInRows = event.target instanceof Node && rows?.contains(event.target);
            if (!rows || !isInRows || rows.scrollHeight <= rows.clientHeight) event.preventDefault();
        };
        wide.addEventListener("change", onWide);
        menu.addEventListener("touchmove", hold, { passive: false });
        return () => {
            wide.removeEventListener("change", onWide);
            menu.removeEventListener("touchmove", hold);
            window.clearTimeout(timerRef.current);
            mirrorPond(null);
        };
    }, []);

    const open = () => {
        const menu = menuRef.current;
        const pond = document.getElementById("pond");
        if (menu && pond) {
            // The menu's pond starts exactly over the page's own, so nothing seems to change. This is read while
            // the menu is still hidden, where it already knows how much of the pond it will show.
            const water = Number.parseFloat(getComputedStyle(menu).paddingTop);
            waveRef.current?.style.setProperty("--from", `${pond.getBoundingClientRect().bottom - water}px`);
        }
        menu?.showModal();
        closeRef.current?.focus({ preventScroll: true });
        mirrorPond(waterRef.current);
        // Settles the closed panel first, so there is something to open from.
        panelRef.current?.getBoundingClientRect();
        setIsOpen(true);
    };

    /** Puts the page's own bar back in the same frame as the menu's goes, so it never blinks. */
    const finish = () => {
        flushSync(() => {
            setIsOpen(false);
            setIsClosing(false);
        });
        menuRef.current?.close();
    };

    /** The panel lifts away first, then the page changes. */
    const close = (href?: string) => {
        const menu = menuRef.current;
        if (!menu?.open || timerRef.current !== undefined) return;
        nextRef.current = href;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            finish();
            return;
        }
        setIsClosing(true);
        timerRef.current = window.setTimeout(finish, CLOSE_TIME);
    };

    const onClosed = () => {
        mirrorPond(null);
        window.clearTimeout(timerRef.current);
        timerRef.current = undefined;
        setIsClosing(false);
        setIsOpen(false);
        const next = nextRef.current;
        nextRef.current = undefined;
        // SmoothScroll glides down to a section once its page has opened.
        if (next && !glideTo(next)) router.push(next, { scroll: !next.includes("#") });
    };

    /** For links in the menu. Opening one in a new tab still works as usual. */
    const leaveFor = (href: string, event: { preventDefault: () => void }) => {
        event.preventDefault();
        close(href);
    };

    // The title in plain sight says the same, so this is only for the eye.
    const name = (
        <span aria-hidden="true" data-shown={isNamed || undefined} className={styles.name}>
            {STOPS[findStop(place)]?.label}
        </span>
    );

    return (
        <>
            <div data-past={isPast || undefined} className={cn(styles.bar, styles.onPond, isOpen && styles.away)}>
                <Haze />
                <Link
                    href={HOME.href}
                    aria-label="Lamar, home"
                    onNavigate={(event) => {
                        if (glideTo(HOME.href)) event.preventDefault();
                    }}
                    className={cn("focus-ring", styles.home)}
                >
                    <Logo className="size-7.5" />
                </Link>
                {name}
                <button
                    type="button"
                    aria-label="Open menu"
                    aria-haspopup="dialog"
                    aria-controls={menuId}
                    aria-expanded={isOpen}
                    onClick={open}
                    className={cn("focus-ring", styles.toggle)}
                >
                    <MenuGlyph />
                </button>
            </div>

            <dialog
                id={menuId}
                ref={menuRef}
                aria-label="Menu"
                data-expanded={(isOpen && !isClosing) || undefined}
                onClose={onClosed}
                onCancel={(event) => {
                    event.preventDefault();
                    close();
                }}
                className={styles.menu}
            >
                <div
                    ref={panelRef}
                    aria-hidden="true"
                    onTransitionEnd={(event) => {
                        if (isClosing && event.propertyName === "transform") finish();
                    }}
                    className={styles.panel}
                />
                <div ref={waveRef} aria-hidden="true" data-past={isPast || undefined} className={styles.wave}>
                    <canvas ref={waterRef} />
                </div>
                {/* The same bar in the same place, so it seems to stay while the paper comes down. */}
                <div data-past={isPast || undefined} className={styles.bar}>
                    <Haze />
                    <Link href={HOME.href} aria-label="Lamar, home" onNavigate={(event) => leaveFor(HOME.href, event)} className={cn("focus-ring", styles.home)}>
                        <Logo className="size-7.5" />
                    </Link>
                    {name}
                    <button
                        ref={closeRef}
                        type="button"
                        aria-label="Close menu"
                        onClick={() => close()}
                        className={cn("focus-ring", styles.toggle)}
                    >
                        <MenuGlyph />
                    </button>
                </div>

                {/* Starts afresh on each page, so lists opened on the last one fold away. */}
                <nav key={pathname} aria-label="Phone" className={styles.rows}>
                    <MenuLink stop={{ ...HOME, label: "Home" }} onNavigate={(event) => leaveFor(HOME.href, event)} />
                    {MIDDLE.map((stop) => {
                        if (stop.isTitle) {
                            const inside = MIDDLE.filter((other) => other.section === stop.section && other !== stop);
                            return (
                                <FoldingRow key={stop.section} title={stop} stops={inside} leaveFor={leaveFor} />
                            );
                        }
                        return stop.section ? null : (
                            <MenuLink key={stop.href} stop={stop} onNavigate={(event) => leaveFor(stop.href, event)} />
                        );
                    })}
                    <div className={styles.talk}>
                        <Link
                            href={LAST.href}
                            aria-current={place === LAST.href ? "page" : undefined}
                            onNavigate={(event) => leaveFor(LAST.href, event)}
                            className={cn("focus-ring", styles.talkLink)}
                        >
                            {LAST.label}
                        </Link>
                        {SOCIALS.map(({ href, label, icon }) => (
                            <a key={href} href={href} target="_blank" rel="noreferrer" aria-label={label} className={cn("focus-ring", styles.social)}>
                                {icon}
                            </a>
                        ))}
                    </div>
                </nav>
            </dialog>
        </>
    );
}

/** The blur behind the bar, in layers. */
function Haze() {
    return (
        <div aria-hidden="true" className={styles.haze}>
            <span />
            <span />
            <span />
            <span />
            <span />
        </div>
    );
}

/**
 * Three lines, the outer two short. They grow to full length as they swing through the middle into
 * a cross, while the middle one draws back into its end. After uiverse.io/Subu19/plastic-skunk-56 (MIT).
 */
function MenuGlyph() {
    return (
        <svg viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" aria-hidden="true" className={styles.glyph}>
            <path d="M6 12H44" />
            <path d="M6 25H44" />
            <path d="M6 38H44" />
        </svg>
    );
}

interface MenuLinkProps {
    stop: Stop;
    /** The open page is in the folded list under this one, so it has the leaf for now. */
    isStandIn?: boolean;
    onNavigate: (event: { preventDefault: () => void }) => void;
    className?: string;
}

function MenuLink({ stop: { href, label, icon }, isStandIn, onNavigate, className }: MenuLinkProps) {
    const pathname = usePathname();
    const isCurrent = useOpenStop() === href;
    const hasLeaf = isCurrent || isStandIn;
    return (
        <Link
            href={href}
            aria-current={isCurrent ? (pathname === href ? "page" : "location") : undefined}
            onNavigate={onNavigate}
            className={cn("focus-ring", styles.link, hasLeaf && "text-deep", className)}
        >
            {/* Always as wide as the leaf, so every name starts in the same place. */}
            <span className="flex w-4.5 shrink-0">{hasLeaf && <LogoLeaf className="size-4.5 text-pond" />}</span>
            {icon && (
                // eslint-disable-next-line @next/next/no-img-element -- already small enough to send as it is
                <img src={icon} alt="" width={28} height={28} className="size-7 shrink-0 object-contain" />
            )}
            {label}
        </Link>
    );
}

interface FoldingRowProps {
    title: Stop;
    stops: Stop[];
    leaveFor: (href: string, event: { preventDefault: () => void }) => void;
}

/** The arrow beside the name slides a list open beneath. The name goes to its page or section. */
function FoldingRow({ title, stops, leaveFor }: FoldingRowProps) {
    const listId = useId();
    const pathname = usePathname();
    const isInside = stops.some(({ href }) => href === pathname);
    const [isOpen, setIsOpen] = useState(isInside);

    return (
        <div>
            <div className="flex items-center">
                <MenuLink stop={title} isStandIn={isInside && !isOpen} onNavigate={(event) => leaveFor(title.href, event)} />
                <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={listId}
                    aria-label={`${isOpen ? "Hide" : "Show"} ${title.label.toLowerCase()}`}
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn("focus-ring", styles.arrow)}
                >
                    <ChevronDown aria-hidden="true" className="size-5" />
                </button>
            </div>
            <div
                inert={!isOpen}
                data-open={isOpen || undefined}
                onTransitionEnd={(event) => {
                    // On a short phone the list can open past the bottom of the screen.
                    if (isOpen && event.target === event.currentTarget) {
                        event.currentTarget.parentElement?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                    }
                }}
                className={styles.fold}
            >
                <ul id={listId}>
                    {stops.map((stop) => (
                        <li key={stop.href}>
                            <MenuLink stop={stop} onNavigate={(event) => leaveFor(stop.href, event)} className={styles.inner} />
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
