import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment } from "react";

import { AllProjectsLink } from "@/components/features/projects/AllProjectsLink";
import { MoreProjects } from "@/components/features/projects/MoreProjects";
import { ProjectFilm } from "@/components/features/projects/ProjectFilm";
import { Stage } from "@/components/layout/Stage";
import { WaterLink } from "@/components/layout/WaterLink";
import { Arrive } from "@/components/shared/Arrive";
import { DottedLink } from "@/components/shared/DottedLink";
import { Stroke } from "@/components/shared/Stroke";
import { ToolTiles } from "@/components/shared/ToolTiles";
import { cardData, getProjectBySlug } from "@/lib/content/projects";
import { findStop, otherProjects, STOPS } from "@/lib/content/stops";
import { chapterId, MADE_WITH, STORIES } from "@/lib/content/stories";
import { TOOLS } from "@/lib/content/tool-logos";
import { shareAs } from "@/lib/share";

type ProjectPageProps = {
    params: Promise<{
        slug: string;
    }>;
};

/** Any other address here is a broken link. */
export const dynamicParams = false;

export function generateStaticParams() {
    return cardData.map((project) => ({
        slug: project.slug,
    }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
    const { slug } = await params;
    const project = getProjectBySlug(slug);

    if (!project) {
        return {
            title: "Project not found | Lamar",
        };
    }

    const title = `${project.title} | Lamar`;
    const description = STORIES[slug]?.line ?? project.subtitle;
    // Chats have room for two short lines: what it is, then what I did.
    const shared = [STORIES[slug]?.short ?? project.subtitle, project.role && `My part: ${project.role.toLowerCase()}.`].filter(Boolean).join(" ");

    return {
        title,
        description,
        alternates: { canonical: `/projects/${slug}` },
        ...shareAs({
            path: `/projects/${slug}`,
            title,
            description: shared,
            picture: slug,
            alt: `The ${project.title} website beside its name`,
        }),
    };
}

/** The project in short, a film of its site, then its story in a few short parts. */
export default async function ProjectPage({ params }: ProjectPageProps) {
    const { slug } = await params;
    const project = getProjectBySlug(slug);

    if (!project) notFound();

    const stop = STOPS[findStop(`/projects/${slug}`)];
    const story = STORIES[slug];
    const isWithOthers = Boolean(project.credits?.length);
    const tools = TOOLS.filter(({ name }) => project.techStack.includes(name));

    return (
        <Stage
            key={slug}
            title={project.title}
            icon={stop.icon}
            facts={[
                { label: "My part", value: project.role },
                { label: "Time", value: project.timeline },
                { label: "Year", value: project.year },
            ]}
            actions={
                project.liveUrl && (
                    <WaterLink
                        href={project.liveUrl}
                        label="Visit the site"
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring inline-flex h-12 items-center rounded-button px-6 font-medium leading-none"
                    />
                )
            }
            picture={<ProjectFilm name={slug} title={project.title} />}
            more={
                <>
                    <div className="mt-10 max-w-text space-y-8">
                        {story?.parts.map(({ title, text, isPainted }) => (
                            <Fragment key={title}>
                                {isPainted && <Stroke paint="leaf" />}
                                <Arrive>
                                    <section id={chapterId(title)}>
                                        <h2 className="text-title text-deep">{title}</h2>
                                        <p className="mt-2 text-pretty text-ink-soft">{text}</p>
                                    </section>
                                </Arrive>
                            </Fragment>
                        ))}
                        {story?.quote && (
                            <figure className="border-l-3 border-lagoon pl-5">
                                <blockquote className="text-pretty text-lead font-medium">
                                    <p>&ldquo;{story.quote.words}&rdquo;</p>
                                </blockquote>
                                <figcaption className="mt-3 text-ink-soft">
                                    <span className="font-medium text-ink">{story.quote.name}</span>
                                    {story.quote.from && `, ${story.quote.from}`}
                                </figcaption>
                            </figure>
                        )}
                        <Stroke paint="flowers" />
                        <section id={chapterId(MADE_WITH)} className="@container">
                            <Arrive as="h2" className="text-title text-deep">
                                {MADE_WITH}
                            </Arrive>
                            <ToolTiles tools={tools} className="mt-5" />
                            {project.builtBy && (
                                <Arrive as="p" className="mt-6 text-ink-soft">
                                    {"Built by "}
                                    {project.builtBy.url ? <DottedLink href={project.builtBy.url}>{project.builtBy.name}</DottedLink> : project.builtBy.name}
                                </Arrive>
                            )}
                            {isWithOthers && (
                                <Arrive as="p" className="mt-6 text-ink-soft">
                                    {"Together with "}
                                    {project.credits?.map(({ name, url }, i) => (
                                        <span key={name}>
                                            {i > 0 && ", "}
                                            {url ? <DottedLink href={url}>{name}</DottedLink> : name}
                                        </span>
                                    ))}
                                </Arrive>
                            )}
                        </section>
                    </div>
                    <section className="mt-16 md:mt-24">
                        <Arrive className="flex items-baseline justify-between gap-4">
                            <h2 className="text-section text-deep">More projects</h2>
                            <AllProjectsLink />
                        </Arrive>
                        <div className="mt-5">
                            <MoreProjects projects={otherProjects(`/projects/${slug}`)} />
                        </div>
                    </section>
                </>
            }
        >
            {story?.line ?? project.subtitle}
        </Stage>
    );
}
