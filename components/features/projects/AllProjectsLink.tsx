import { ArrowRight } from "lucide-react";

import { StopLink } from "@/components/layout/StopLink";
import { STOPS } from "@/lib/content/stops";

const ALL = STOPS.find(({ href }) => href === "/projects");

/** To the page with every project on it. It can be pressed a little above and below. */
export function AllProjectsLink({ label }: { /** Instead of "See all", which goes beside a heading. */ label?: string }) {
    return ALL && (
        <StopLink
            stop={ALL}
            className="focus-ring group relative inline-flex shrink-0 items-center gap-1.5 rounded-field font-medium text-deep after:absolute after:-inset-x-2 after:-inset-y-2.5"
        >
            <span>
                {label ?? (
                    <>
                        See all<span className="sr-only"> projects</span>
                    </>
                )}
            </span>
            <ArrowRight
                aria-hidden="true"
                className="size-4 transition-[translate] duration-300 ease-out group-hover:translate-x-1"
                strokeWidth={2.4}
            />
        </StopLink>
    );
}
