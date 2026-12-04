import Link from "next/link";
import {
    ArrowDown,
    ArrowUpRight,
    LayoutGrid,
    UserRoundCheck,
    Zap,
} from "lucide-react";

import { ProjectMedia } from "@/components/shared/ProjectMedia";
import { cardData } from "@/lib/content/projects";

const projectCount = cardData.length;
const spotlightProject =
    cardData.find((project) => project.slug === "taste-barbados") ?? cardData[0];
const spotlightHost = spotlightProject.liveUrl?.startsWith("http")
    ? new URL(spotlightProject.liveUrl).host.replace(/^www\./, "")
    : `/projects/${spotlightProject.slug}`;

const heroStats = [
    {
        icon: LayoutGrid,
        label: "Selected work",
        value: `${projectCount.toString().padStart(2, "0")} ${projectCount === 1 ? "Project" : "Projects"}`,
        copy: "Product-style builds with responsive layouts, detail pages and polished interactions.",
    },
    {
        icon: UserRoundCheck,
        label: "Current role",
        value: "2025 – 2026",
        copy: "Frontend development, content structure and upkeep for a public-facing DEO website.",
    },
    {
        icon: Zap,
        label: "Focus",
        value: "Responsive UI",
        copy: "Clean layouts, accessible states, mobile-first structure and fast frontends.",
    },
];

export function HeroSection() {
    return (
        <section
            id="home"
            className="relative z-[45] -mx-8 -mt-24 overflow-hidden bg-zinc-50 md:-mt-28"
        >

            {/* Same insets as the sections below: page gutter (px-8), then the section's own padding. */}
            <div className="relative z-10 px-8">
                <div className="mx-auto w-full max-w-7xl px-5 pb-14 pt-32 md:px-8 md:pb-20 md:pt-44 lg:px-12">
                    <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
                        <div className="min-w-0">
                            <span className="inline-flex items-center gap-2.5 text-xs font-medium text-zinc-700">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                                </span>
                                Available for projects
                            </span>

                            <h1 className="mt-6 max-w-2xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.04em] text-zinc-950 sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
                                Product designer &amp;{" "}
                                <span className="whitespace-nowrap bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent">
                                    full-stack
                                </span>{" "}
                                developer.
                            </h1>

                            <p className="mt-6 max-w-lg text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
                                I design and build polished product pages, platforms and
                                interactive web experiences from Barbados, with clean
                                structure, motion and responsive detail.
                            </p>

                            <div className="mt-9 flex flex-wrap items-center gap-3">
                                <Link
                                    href="/#featured-projects"
                                    className="group inline-flex h-12 items-center gap-2 rounded-full bg-zinc-950 pl-5 pr-4 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                                >
                                    View my work
                                    <ArrowDown
                                        size={16}
                                        className="transition-transform duration-300 group-hover:translate-y-0.5"
                                    />
                                </Link>
                                <Link
                                    href="/#contact"
                                    className="inline-flex h-12 items-center rounded-full border border-zinc-950/15 bg-white px-5 text-sm font-semibold text-zinc-950 transition-colors hover:border-zinc-950/30 hover:bg-zinc-50"
                                >
                                    Let&apos;s talk
                                </Link>
                            </div>
                        </div>

                        <Link
                            href={`/projects/${spotlightProject.slug}`}
                            aria-label={`Latest project: ${spotlightProject.title}`}
                            className="group relative block min-w-0 pb-8 lg:pb-0"
                        >
                            <div className="rounded-2xl border border-zinc-950/10 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-20px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:-translate-y-1 motion-reduce:transition-none">
                                <div className="flex items-center gap-3 px-2 pb-2 pt-1">
                                    <div aria-hidden="true" className="flex gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-950/10" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-950/10" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-950/10" />
                                    </div>
                                    <span className="mx-auto truncate rounded-md bg-zinc-100 px-3 py-1 text-[11px] font-medium text-zinc-500">
                                        {spotlightHost}
                                    </span>
                                    <span aria-hidden="true" className="w-[42px]" />
                                </div>

                                <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-zinc-100">
                                    <ProjectMedia
                                        project={spotlightProject}
                                        className="absolute inset-0 h-full w-full object-cover"
                                    />
                                </div>
                            </div>

                            <div className="absolute -bottom-1 left-5 flex items-center gap-4 rounded-xl border border-zinc-950/10 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_24px_-12px_rgba(0,0,0,0.18)] sm:left-8 lg:-bottom-7">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
                                        Latest project
                                    </p>
                                    <p className="mt-0.5 truncate text-sm font-semibold text-zinc-950">
                                        {spotlightProject.title}
                                    </p>
                                </div>
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform duration-300 group-hover:rotate-45">
                                    <ArrowUpRight size={15} />
                                </span>
                            </div>
                        </Link>
                    </div>

                    <div className="mt-16 grid gap-3 sm:grid-cols-3 md:mt-24">
                        {heroStats.map(({ icon: Icon, label, value, copy }) => (
                            <div
                                key={label}
                                className="rounded-xl border border-zinc-950/10 bg-white/70 p-5 backdrop-blur"
                            >
                                <div className="flex items-center gap-2.5 text-sm font-medium text-zinc-600">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-700">
                                        <Icon size={14} />
                                    </span>
                                    {label}
                                </div>
                                <p className="mt-4 text-2xl font-semibold tracking-tight text-zinc-950">
                                    {value}
                                </p>
                                <p className="mt-1.5 text-sm leading-6 text-zinc-500">
                                    {copy}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
