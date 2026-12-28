import { ArrowRight } from "lucide-react";

import { ProjectFilm } from "@/components/features/projects/ProjectFilm";
import { StopLink } from "@/components/layout/StopLink";
import { DottedLink } from "@/components/shared/DottedLink";
import { cardData } from "@/lib/content/projects";
import { STOPS } from "@/lib/content/stops";

/**
 * Every project: its icon and its name, which lead to its page, over the film of its site.
 * Under that, what Lamar did, and the ways to the page and to the site itself.
 */
export function ProjectList() {
    return (
        <ul className="mt-10 grid gap-14 md:gap-18">
            {cardData.map(({ slug, title, role, liveUrl }, i) => {
                const href = `/projects/${slug}`;
                const stop = STOPS.find((other) => other.href === href);
                return stop && (
                    <li key={slug}>
                        <StopLink
                            stop={stop}
                            iconId={`${slug}-icon`}
                            iconClassName="size-10 shrink-0 object-contain"
                            className="focus-ring flex items-center gap-4 rounded-field transition-colors duration-200 ease-out hover:text-deep"
                        >
                            <span className="text-lead font-medium">{stop.label}</span>
                        </StopLink>
                        <div className="mt-5">
                            <ProjectFilm name={slug} title={title} isFurtherDown={i > 0} />
                        </div>
                        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2.5">
                            {role && (
                                <p className="text-ink-soft">
                                    My part: <span className="font-medium text-ink">{role}</span>
                                </p>
                            )}
                            <p className="flex flex-wrap items-baseline gap-x-7 gap-y-2.5">
                                <StopLink
                                    stop={stop}
                                    sends={`${slug}-icon`}
                                    className="focus-ring group relative inline-flex items-center gap-1.5 rounded-field font-medium text-deep after:absolute after:inset-x-0 after:-inset-y-2"
                                >
                                    <span>
                                        See the project<span className="sr-only">: {stop.label}</span>
                                    </span>
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-4 transition-[translate] duration-300 ease-out group-hover:translate-x-1"
                                        strokeWidth={2.4}
                                    />
                                </StopLink>
                                {liveUrl && (
                                    <DottedLink href={liveUrl}>
                                        Visit the site<span className="sr-only">: {stop.label}</span>
                                    </DottedLink>
                                )}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
