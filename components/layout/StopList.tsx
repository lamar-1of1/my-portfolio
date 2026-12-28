"use client";

import { motion, MotionConfig } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useId, useState } from "react";

import { StopLink } from "@/components/layout/StopLink";
import { Logo, LogoLeaf } from "@/components/shared/Logo";
import { GithubIcon, InstagramIcon, XIcon } from "@/components/shared/SocialIcons";
import { GITHUB, INSTAGRAM, X } from "@/lib/content/socials";
import { STOPS, type Stop } from "@/lib/content/stops";
import { easeCurve } from "@/lib/motion";
import { useOpenChapter } from "@/lib/open-chapter";
import { glideTo, useOpenStop } from "@/lib/open-stop";
import { cn } from "@/lib/utils";

import styles from "./StopList.module.css";

const HOME = STOPS[0];
const MIDDLE = STOPS.slice(1, -1);
const LAST = STOPS[STOPS.length - 1];

/** Tall enough for a thumb, closer together for a mouse. */
const HEIGHT = "min-h-11 md:pointer-fine:min-h-8.5";
/** The leaf has the first column to itself. Everything else starts at the second. */
const ROW = cn("relative flex items-center pl-9", HEIGHT);
const LINK = "focus-ring items-center rounded-field transition-colors duration-200 ease-out hover:text-deep";

/**
 * Two levels, both starting at the same edge. The first is medium weight, with the titles of sections in gray.
 * The second, inside a section, is regular weight.
 */
const FIRST = "text-[0.9375rem] font-medium";
const SECOND = "text-[0.9375rem] font-normal";

/** The logo and name, which lead home. */
function HomeLink({ className }: { className?: string }) {
    const isOpen = useOpenStop() === HOME.href;
    return (
        <Link
            href={HOME.href}
            aria-current={isOpen ? "page" : undefined}
            onNavigate={(event) => {
                if (glideTo(HOME.href)) event.preventDefault();
            }}
            className={cn(LINK, "flex min-h-11 w-fit gap-2 pr-2 text-[1.3125rem] font-semibold tracking-tight md:pointer-fine:min-h-10", isOpen && "text-deep", className)}
        >
            <Logo className="size-7 text-pond" />
            {HOME.label}
        </Link>
    );
}

function Leaf() {
    return (
        <motion.span
            layoutId="open-stop"
            className="pointer-events-none absolute left-0 grid size-7 place-items-center text-pond"
        >
            <LogoLeaf className="size-4.5" />
        </motion.span>
    );
}

interface RowProps {
    stop: Stop;
    /** Inside a section. */
    isNested?: boolean;
    /** Its section is folded away, so the leaf is on the title instead. */
    isHidden?: boolean;
}

/** Only the icon and the name can be clicked, with a little room around them, not the whole row. */
function Row({ stop, isNested, isHidden }: RowProps) {
    const { href, label } = stop;
    const isCurrent = useOpenStop() === href;
    return (
        <li className={cn(ROW, !isNested && "mt-2 first:mt-0")}>
            {isCurrent && !isHidden && <Leaf />}
            <StopLink
                stop={stop}
                aria-current={isCurrent ? "page" : undefined}
                iconClassName="size-6 shrink-0 object-contain"
                className={cn(
                    LINK,
                    HEIGHT,
                    "-ml-2 inline-flex gap-2.5 px-2",
                    isNested ? SECOND : FIRST,
                    isCurrent && "text-deep",
                )}
            >
                {label}
            </StopLink>
        </li>
    );
}

/**
 * The parts of the open project's story, under its name while they are on the screen, with a mark that slides to
 * the one being read. Only where the window is tall enough for the list to stay in view with them in it.
 */
function Chapters() {
    const { chapters, isNear, open } = useOpenChapter();
    if (!chapters.length) return null;

    return (
        <li
            inert={!isNear}
            className={cn(
                "hidden transition-[grid-template-rows,opacity] duration-500 ease-(--ease-water) motion-reduce:transition-none [@media(min-height:44rem)]:grid",
                isNear ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
            )}
        >
            <ol aria-label="Parts of this page" className="relative min-h-0 overflow-hidden before:absolute before:inset-y-2 before:left-[2.9375rem] before:w-0.5 before:rounded-button before:bg-line">
                {chapters.map(({ id, title }) => (
                    <li key={id} className="relative flex items-center pl-[4.375rem]">
                        {id === open?.id && (
                            <motion.span
                                layoutId="open-chapter"
                                transition={{ duration: 0.45, ease: easeCurve }}
                                className="absolute left-[2.9375rem] h-4.5 w-0.5 rounded-button bg-pond"
                            />
                        )}
                        <a
                            href={`#${id}`}
                            aria-current={id === open?.id ? "location" : undefined}
                            className={cn(LINK, "-ml-2 flex min-h-7.5 px-2 text-small", id === open?.id ? "text-deep" : "text-ink-soft")}
                        >
                            {title}
                        </a>
                    </li>
                ))}
            </ol>
        </li>
    );
}

const SOCIALS = [
    { href: INSTAGRAM, label: "Instagram", icon: <InstagramIcon className="size-4.5" /> },
    { href: X, label: "X", icon: <XIcon className="size-4" /> },
    { href: GITHUB, label: "GitHub", icon: <GithubIcon className="size-4.5" /> },
];

/** Ways to get in touch, under the last row, with the first icon in line with its name. */
function Socials() {
    return (
        <li className={ROW}>
            {SOCIALS.map(({ href, label, icon }) => (
                <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className={cn(LINK, HEIGHT, "inline-flex px-2 text-ink-soft first:-ml-2")}
                >
                    {icon}
                </a>
            ))}
        </li>
    );
}

interface SectionProps {
    title: Stop;
    stops: Stop[];
}

/** The arrow right beside the title folds away the links under it. The title leads to its own page or section. */
function Section({ title, stops }: SectionProps) {
    const { href, label } = title;
    const listId = useId();
    const pathname = usePathname();
    const isCurrent = useOpenStop() === href;
    const isInside = stops.some((stop) => stop.href === pathname);
    const [isOpen, setIsOpen] = useState(true);

    // Arriving at the title's page or section, or a page inside, opens the list.
    const [lastPath, setLastPath] = useState(pathname);
    if (lastPath !== pathname) {
        setLastPath(pathname);
        if (isCurrent || isInside) setIsOpen(true);
    }

    const hasLeaf = isCurrent || (isInside && !isOpen);
    const colour = hasLeaf ? "text-deep" : "text-ink-soft";

    return (
        <li className="mt-2 first:mt-0">
            <div className={ROW}>
                {hasLeaf && <Leaf />}
                <StopLink
                    stop={title}
                    aria-current={isCurrent ? (pathname === href ? "page" : "location") : undefined}
                    onClick={() => setIsOpen(true)} // also when its page is already open
                    className={cn(LINK, HEIGHT, FIRST, colour, "-ml-2 inline-flex pl-2 pr-0.5")}
                >
                    {label}
                </StopLink>
                <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={listId}
                    aria-label={`${isOpen ? "Hide" : "Show"} ${label.toLowerCase()}`}
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(LINK, HEIGHT, colour, "flex w-11 cursor-pointer md:pointer-fine:w-7")}
                >
                    <ChevronRight
                        aria-hidden="true"
                        className={cn(
                            "size-3.5 translate-y-px transition-transform duration-300 ease-out motion-reduce:transition-none", // level with the small letters
                            isOpen && "rotate-90",
                        )}
                    />
                </button>
            </div>
            <div
                id={listId}
                inert={!isOpen}
                className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
                )}
            >
                {/* Nothing is cut off once it is open, so the leaf can float in from another section. */}
                <ul className={cn("min-h-0", isOpen ? "overflow-visible [transition:overflow_0s_300ms_allow-discrete]" : "overflow-hidden")}>
                    {stops.map((stop) => (
                        <Fragment key={stop.href}>
                            <Row stop={stop} isNested isHidden={!isOpen} />
                            {stop.href === pathname && <Chapters />}
                        </Fragment>
                    ))}
                </ul>
            </div>
        </li>
    );
}

/**
 * Everything on the site in one short list, under the logo and name. The leaf from the
 * logo floats to whichever page is open. Phones have components/layout/MobileNav.tsx instead.
 */
export function StopList({ className }: { className?: string }) {
    return (
        <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: easeCurve }}>
            <nav aria-label="Main" className={className}>
                <div className={styles.unveil}>
                    <HomeLink className="mb-2" />
                    <ul className="border-t border-line pt-2">
                        {MIDDLE.map((stop) => {
                            const { href, section, isTitle } = stop;
                            if (isTitle) {
                                const inside = MIDDLE.filter((other) => other.section === section && other !== stop);
                                return <Section key={section} title={stop} stops={inside} />;
                            }
                            return section ? null : <Row key={href} stop={stop} />; // the title shows the ones in a section
                        })}
                    </ul>
                    <ul className="mt-2 border-t border-line pt-2">
                        <Row stop={LAST} />
                        <Socials />
                    </ul>
                </div>
            </nav>
        </MotionConfig>
    );
}
