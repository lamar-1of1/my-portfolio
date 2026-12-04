import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { aboutJourney, aboutToolkit } from "./home-content";
import { SectionHeader } from "./SectionHeader";

// Most recent role first.
const experience = [...aboutJourney].reverse();

const quickFacts = [
    { label: "Location", value: "Barbados / Remote" },
    { label: "Focus", value: "Product design & full-stack" },
    { label: "Status", value: "Open to new projects" },
];

export function AboutSection() {
    return (
        <section
            id="about"
            className="relative z-20 mx-auto w-full max-w-7xl bg-zinc-50 px-0 py-14 md:px-8 md:py-20 lg:px-12"
        >
            <SectionHeader number={1} title="About" meta="Who am I?" />

            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
                {/* Bio */}
                <div className="min-w-0 px-5 md:px-6 lg:pr-0">
                    <h2 className="max-w-xl text-3xl font-semibold leading-[1.15] tracking-tight text-zinc-950 md:text-4xl">
                        Designing and building calm, useful products{" "}
                        <span className="whitespace-nowrap text-emerald-600">from Barbados.</span>
                    </h2>

                    <div className="mt-6 max-w-xl space-y-4 text-base leading-7 text-zinc-600">
                        <p>
                            I&apos;m a designer and developer with a passion for digital
                            experiences that are clear, functional and driven by impact.
                        </p>
                        <p>
                            I keep the process direct: understand the goal, design the
                            system, build the experience, then refine until the result
                            feels calm, fast and ready to use.
                        </p>
                    </div>

                    <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-zinc-950/10 pt-6">
                        {quickFacts.map(({ label, value }) => (
                            <div key={label} className="min-w-0">
                                <dt className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">
                                    {label}
                                </dt>
                                <dd className="mt-1.5 text-sm font-semibold text-zinc-950">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {/* Experience */}
                <div className="min-w-0 rounded-2xl border border-zinc-950/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <div className="flex items-center justify-between gap-4 border-b border-zinc-950/[0.07] px-5 py-4 sm:px-6">
                        <h3 className="text-sm font-semibold text-zinc-950">Experience</h3>
                        <span className="text-xs font-medium text-zinc-500">
                            Most recent first
                        </span>
                    </div>

                    <ol className="px-5 py-6 sm:px-6">
                        {experience.map((item, index) => {
                            const Icon = item.icon;
                            const isLast = index === experience.length - 1;

                            return (
                                <li
                                    key={item.title}
                                    className={`relative flex gap-4 sm:gap-5 ${isLast ? "" : "pb-8"}`}
                                >
                                    {!isLast && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute bottom-0 left-5 top-10 w-px -translate-x-1/2 bg-zinc-950/10"
                                        />
                                    )}

                                    <span
                                        className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl ${"logoSrc" in item && item.logoSrc
                                            ? "border border-zinc-950/10 bg-white"
                                            : "bg-emerald-500/[0.08] text-emerald-700"
                                            }`}
                                    >
                                        {"logoSrc" in item && item.logoSrc ? (
                                            <Image
                                                src={item.logoSrc}
                                                alt=""
                                                width={40}
                                                height={40}
                                                className="h-8 w-8 object-contain"
                                            />
                                        ) : (
                                            <Icon size={18} strokeWidth={1.8} />
                                        )}
                                    </span>

                                    <div className="min-w-0 flex-1 pt-0.5">
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-zinc-500">
                                            <span className="tabular-nums">{item.period}</span>
                                            <span aria-hidden="true">·</span>
                                            <span>{item.location}</span>
                                        </div>

                                        <h4 className="mt-1.5 text-base font-semibold leading-6 tracking-tight text-zinc-950 sm:text-lg">
                                            {item.title}
                                        </h4>

                                        {"href" in item && item.href ? (
                                            <a
                                                href={item.href}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-0.5 block w-fit text-sm font-medium text-zinc-600 transition-colors hover:text-emerald-700"
                                            >
                                                {item.company.split(" ").slice(0, -1).join(" ")}{" "}
                                                {/* Keep the arrow on the same line as the last word. */}
                                                <span className="whitespace-nowrap">
                                                    {item.company.split(" ").at(-1)}
                                                    <ArrowUpRight size={14} className="ml-1 inline-block align-[-2px]" />
                                                </span>
                                            </a>
                                        ) : (
                                            <p className="mt-0.5 text-sm font-medium text-zinc-600">
                                                {item.company}
                                            </p>
                                        )}

                                        <p className="mt-3 text-sm leading-6 text-zinc-500">
                                            {item.copy}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </div>

            {/* Toolkit */}
            <div className="mt-12 md:mt-14">
                <div className="mb-4 flex items-baseline justify-between gap-4 px-5 md:px-6">
                    <h3 className="text-sm font-semibold text-zinc-950">Toolkit</h3>
                    <span className="text-xs font-medium text-zinc-500">
                        What I use day to day
                    </span>
                </div>

                <div className="relative overflow-hidden py-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-zinc-50 to-transparent" />
                    <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-zinc-50 to-transparent" />

                    {/* The list is repeated once so the loop has no gap. */}
                    <ul className="tech-stack-marquee flex w-max gap-2">
                        {[...aboutToolkit, ...aboutToolkit].map(({ label, icon: Icon }, index) => (
                            <li
                                key={`${label}-${index}`}
                                aria-hidden={index >= aboutToolkit.length}
                                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border border-zinc-950/10 bg-white px-3.5 text-xs font-bold text-zinc-700"
                            >
                                <Icon size={15} className="text-emerald-700" />
                                {label}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
