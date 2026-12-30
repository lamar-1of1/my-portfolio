import type { Metadata } from "next";
import type { ComponentProps, ReactNode } from "react";

import { ContactForm } from "@/components/features/contact/ContactForm";
import { About } from "@/components/features/home/About";
import { BarbadosClock } from "@/components/features/home/BarbadosClock";
import { Experience } from "@/components/features/home/Experience";
import { GithubActivity } from "@/components/features/home/GithubActivity";
import { LogoStack } from "@/components/features/home/LogoStack";
import { ProjectStack } from "@/components/features/home/ProjectStack";
import { Tools } from "@/components/features/home/Tools";
import { WunaSection } from "@/components/features/home/WunaSection";
import { AllProjectsLink } from "@/components/features/projects/AllProjectsLink";
import { Stage } from "@/components/layout/Stage";
import { Arrive } from "@/components/shared/Arrive";
import { BarbadosFlag } from "@/components/shared/BarbadosFlag";
import { Sticker } from "@/components/shared/Sticker";
import { Stroke } from "@/components/shared/Stroke";
import { Words } from "@/components/shared/Words";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const LINE = {
    fill: "none",
    stroke: "#fffdf6",
    strokeWidth: 2.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
} as const;

/** Both the browser window and the phone have a little water in them. */
const TITLE = (
    // Lines a little further apart than other titles, for the stickers, but starting at the same height.
    <Words className="-mt-[0.075em] block leading-[1.25]">
        I&rsquo;m <b>Lamar.</b> I design and build{" "}
        <b className="whitespace-nowrap">
            <Sticker face="water" className="mr-[0.2em]">
                <g {...LINE}>
                    <rect x="11.5" y="13" width="24" height="18.5" rx="4" />
                    <path d="M11.5 19H35.5M16 26.5q2.5-2.6 5 0t5 0t5 0" />
                </g>
            </Sticker>
            websites
        </b>{" "}
        and{" "}
        <b className="whitespace-nowrap">
            <Sticker face="leaf" tilt="right" className="mr-[0.2em]">
                <g {...LINE}>
                    <rect x="16.5" y="9.5" width="15" height="26" rx="4" />
                    <path d="M20.5 27.5q1.8-2 3.5 0t3.5 0M22.5 13.6h3" />
                </g>
            </Sticker>
            apps.
        </b>
    </Words>
);

interface PartProps {
    /** Where the menu leads. */
    id: string;
    title: string;
    /** At the other end of the title's line. */
    aside?: ReactNode;
    /** Painted above it, between it and the part before. */
    paint?: ComponentProps<typeof Stroke>["paint"];
    children: ReactNode;
}

/** One of the menu's own sections, under the name it has there. The smaller headings inside it have ripples round them. */
function Part({ id, title, aside, paint, children }: PartProps) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="mt-16 first:mt-12 md:mt-24 md:first:mt-14">
            {paint && <Stroke paint={paint} />}
            <Arrive className="flex items-baseline justify-between gap-4">
                <h2 id={`${id}-title`} className="text-section">
                    {title}
                </h2>
                {aside}
            </Arrive>
            {children}
        </section>
    );
}

/** Who Lamar is, then the same sections as the menu in the same order. lib/content/stops.ts has the menu. */
export default function Page() {
    return (
        <Stage
            title={TITLE}
            more={
                // The column can be narrower on a tablet, with the list beside it, than on a large phone. So everything
                // in it goes by how wide the column is, not the screen.
                <div className="@container">
                    <Part id="projects" title="Projects" aside={<AllProjectsLink />}>
                        <ProjectStack />
                        <WunaSection />
                    </Part>
                    <Part id="logos" title="Logos" aside={<AllProjectsLink of="logos" />}>
                        <LogoStack />
                    </Part>
                    <Part id="about" title="About" paint="leaf">
                        <About />
                        <Experience />
                        <Tools />
                        <GithubActivity />
                    </Part>
                    <Part id="contact" title="Let’s talk" paint="flowers">
                        <Arrive as="p" className="mt-4 text-lead">
                            <Words>
                                Tell me <b>what you&rsquo;re making.</b>
                            </Words>
                        </Arrive>
                        <ContactForm className="mt-5" />
                    </Part>
                </div>
            }
        >
            <Words>
                Based in{" "}
                <b className="whitespace-nowrap">
                    <BarbadosFlag /> Barbados
                </b>{" "}
                <span className="whitespace-nowrap">
                    <BarbadosClock />,
                </span>{" "}
                working with people anywhere.
            </Words>
        </Stage>
    );
}
