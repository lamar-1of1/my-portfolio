import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProjectMedia } from "@/components/shared/ProjectMedia";
import { featuredProjects } from "./home-content";
import { SectionHeader } from "./SectionHeader";

function statusDotClass(status: string) {
    const normalizedStatus = status.toLowerCase();

    if (normalizedStatus === "new") return "bg-emerald-500";
    if (normalizedStatus.includes("progress")) return "bg-amber-500";
    return "bg-zinc-400";
}

export function FeaturedProjectsSection() {
    return (
        <section
            id="featured-projects"
            className="relative z-20 mx-auto max-w-7xl bg-zinc-50 px-0 py-14 md:px-8 md:py-20 lg:px-12"
        >
            <SectionHeader number={2} title="Projects" meta="Case studies" />

            <div className="grid gap-6 lg:grid-cols-2">
                {featuredProjects.map((project, index) => (
                    <Link
                        key={project.id}
                        href={project.liveUrl}
                        className="group flex min-w-0 flex-col rounded-2xl border border-zinc-950/10 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] duration-300 hover:border-zinc-950/15 hover:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.3)] motion-reduce:transition-none"
                    >
                        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-zinc-100">
                            <ProjectMedia
                                project={project}
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                // Videos don't zoom on hover.
                                videoClassName="absolute inset-0 h-full w-full object-cover"
                            />
                            <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-zinc-800 shadow-sm backdrop-blur">
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${statusDotClass(project.projectStatus)}`}
                                />
                                {project.projectStatus}
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col px-3 pb-3 pt-5 sm:px-4 sm:pb-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                                <span className="text-emerald-700">
                                    {(index + 1).toString().padStart(2, "0")}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{project.tag}</span>
                                <span aria-hidden="true">·</span>
                                <span>{project.year}</span>
                            </div>

                            <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
                                {project.title}
                            </h3>
                            <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-zinc-600">
                                {project.subtitle}
                            </p>

                            <ul className="mt-4 flex flex-wrap gap-1.5">
                                {project.techStack.slice(0, 5).map((tech) => (
                                    <li
                                        key={tech}
                                        className="rounded-full bg-emerald-500/[0.08] px-2.5 py-1 text-xs font-medium text-emerald-700"
                                    >
                                        {tech}
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-6 flex items-center justify-between gap-4 border-t border-dashed border-zinc-950/10 pt-4">
                                <span className="truncate text-sm text-zinc-500">
                                    {project.role}
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-zinc-950">
                                    View case study
                                    <ArrowUpRight
                                        size={16}
                                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    />
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
