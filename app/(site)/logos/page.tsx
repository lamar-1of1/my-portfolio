import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import { LogoPicture } from "@/components/features/logos/LogoPicture";
import { Stage } from "@/components/layout/Stage";
import { StopLink } from "@/components/layout/StopLink";
import { LOGOS } from "@/lib/content/logos";
import { STOPS } from "@/lib/content/stops";
import { shareAs } from "@/lib/share";

const title = "Logos | Lamar";
const description = "My own logo, a leaf resting on water, and the one for MachelTV.";

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: "/logos" },
    ...shareAs({ path: "/logos", title, description, picture: "logos", alt: "Lamar\u2019s leaf logo on a pond beside the face from MachelTV\u2019s logo" }),
};

/** Every logo: its icon and name, which lead to its page, over the logo itself. */
export default function LogosPage() {
    return (
        <Stage
            title="Logos"
            more={
                <ul className="mt-10 grid gap-14 md:gap-18">
                    {LOGOS.map(({ slug, name, madeFor }) => {
                        const stop = STOPS.find(({ href }) => href === `/logos/${slug}`);
                        return stop && (
                            <li key={slug}>
                                <StopLink
                                    stop={stop}
                                    iconId={`${slug}-icon`}
                                    iconClassName="size-10 shrink-0 object-contain"
                                    className="focus-ring flex items-center gap-4 rounded-field transition-colors duration-200 ease-out hover:text-deep"
                                >
                                    <span className="text-lead font-medium">{name}</span>
                                </StopLink>
                                <div className="mt-5">
                                    <LogoPicture slug={slug} />
                                </div>
                                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2.5">
                                    <p className="text-ink-soft">
                                        Made for: <span className="font-medium text-ink">{madeFor}</span>
                                    </p>
                                    <StopLink
                                        stop={stop}
                                        sends={`${slug}-icon`}
                                        className="focus-ring group relative inline-flex items-center gap-1.5 rounded-field font-medium text-deep after:absolute after:inset-x-0 after:-inset-y-2"
                                    >
                                        <span>
                                            See the logo<span className="sr-only">: {name}</span>
                                        </span>
                                        <ArrowRight
                                            aria-hidden="true"
                                            className="size-4 transition-[translate] duration-300 ease-out group-hover:translate-x-1"
                                            strokeWidth={2.4}
                                        />
                                    </StopLink>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            }
        >
            Open one to see all of its versions.
        </Stage>
    );
}
