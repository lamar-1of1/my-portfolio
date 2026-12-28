import type { Metadata } from "next";

import { AllProjectsLink } from "@/components/features/projects/AllProjectsLink";
import { SiteFrame } from "@/components/layout/SiteFrame";
import { Stage } from "@/components/layout/Stage";
import { WaterLink } from "@/components/layout/WaterLink";

export const metadata: Metadata = { title: "Page not found | Lamar" };

/** Any address the site does not have, inside the same frame as every other page, but never taller than the screen. */
export default function NotFound() {
    return (
        <SiteFrame isOneScreen>
            <Stage
                title="This page drifted away"
                actions={
                    <>
                        <WaterLink
                            href="/"
                            label="Back to home"
                            className="focus-ring mr-3 inline-flex h-12 items-center rounded-button px-6 font-medium leading-none"
                        />
                        <AllProjectsLink label="See my projects" />
                    </>
                }
            >
                The link may be old, or have a typing mistake in it.
            </Stage>
        </SiteFrame>
    );
}
