"use client";

import { MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Projects", href: "/projects" },
    { label: "Contact", href: "/contact" },
];

const isCurrent = (href: string, pathname: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** The main menu: a slip of cream paper floating at the top of every page. */
export function PaperNav() {
    const pathname = usePathname();

    return (
        <MotionConfig reducedMotion="user">
            <motion.nav
                // Fixed to the screen, so the marker must ignore how far the page is scrolled.
                layoutRoot
                aria-label="Main"
                className="fixed inset-x-0 top-4 z-30 mx-auto w-fit rounded-full bg-[#fdfbf4] p-1.5 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgb(18_70_120/0.07),0_1px_3px_rgb(18_70_120/0.18),0_10px_26px_-8px_rgb(18_70_120/0.38)] md:top-6"
            >
                <ul className="flex items-center gap-0.5">
                    {links.map(({ label, href }) => {
                        const current = isCurrent(href, pathname);
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={current ? "page" : undefined}
                                    className={`relative isolate flex h-11 items-center rounded-full px-3 text-[0.9375rem] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fae] min-[360px]:px-4 md:px-5 md:text-base ${
                                        current ? "text-[#fdfbf4]" : "text-[#20201d] hover:bg-[#1f6fae]/10"
                                    }`}
                                >
                                    {current && (
                                        <motion.span
                                            layoutId="paper-nav-current"
                                            aria-hidden="true"
                                            transition={{ type: "spring", stiffness: 420, damping: 36 }}
                                            className="absolute inset-0 -z-10 rounded-full bg-[#1f6fae]"
                                        />
                                    )}
                                    {label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </motion.nav>
        </MotionConfig>
    );
}
