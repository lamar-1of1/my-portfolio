import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LogoCard } from "@/components/features/logos/LogoCard";
import { LogoPicture } from "@/components/features/logos/LogoPicture";
import { AllProjectsLink } from "@/components/features/projects/AllProjectsLink";
import { Stage } from "@/components/layout/Stage";
import { Arrive } from "@/components/shared/Arrive";
import { getLogo, LOGOS } from "@/lib/content/logos";
import { shareAs } from "@/lib/share";

type LogoPageProps = { params: Promise<{ slug: string }> };

/** Any other address here is a broken link. */
export const dynamicParams = false;

export const generateStaticParams = () => LOGOS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: LogoPageProps): Promise<Metadata> {
    const { slug } = await params;
    const logo = getLogo(slug);
    if (!logo) return { title: "Logo not found | Lamar" };

    const title = `${logo.name} | Lamar`;
    return {
        title,
        description: logo.line,
        alternates: { canonical: `/logos/${slug}` },
        ...shareAs({ path: `/logos/${slug}`, title, description: logo.line, picture: `logo-${slug}`, alt: `${logo.name}: ${logo.short}` }),
    };
}

/** The logo, then each of its versions with a few words, then the other logos. */
export default async function LogoPage({ params }: LogoPageProps) {
    const { slug } = await params;
    const logo = getLogo(slug);
    if (!logo) notFound();

    return (
        <Stage
            key={slug}
            title={logo.name}
            icon={logo.icon}
            facts={[
                { label: "Made for", value: logo.madeFor },
                { label: "Year", value: logo.year },
            ]}
            picture={<LogoPicture slug={logo.slug} />}
            more={
                <>
                    <div className="mt-14 grid gap-14">
                        {logo.versions.map(({ title, text, shows }) => (
                            <Arrive key={title}>
                                <section>
                                    <h2 className="text-title text-deep">{title}</h2>
                                    <p className="mt-2 max-w-text text-pretty text-ink-soft">{text}</p>
                                    <div className="mt-5">
                                        <LogoPicture slug={logo.slug} shows={shows} />
                                    </div>
                                </section>
                            </Arrive>
                        ))}
                    </div>
                    <section className="mt-16 md:mt-24">
                        <Arrive className="flex items-baseline justify-between gap-4">
                            <h2 className="text-section text-deep">More logos</h2>
                            <AllProjectsLink of="logos" />
                        </Arrive>
                        <div className="mt-5 grid gap-6 [--ratio:16/10]">
                            {LOGOS.filter((other) => other !== logo).map((other) => (
                                <Arrive key={other.slug}>
                                    <LogoCard logo={other} />
                                </Arrive>
                            ))}
                        </div>
                    </section>
                </>
            }
        >
            {logo.line}
        </Stage>
    );
}
