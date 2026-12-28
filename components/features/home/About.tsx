import { Arrive } from "@/components/shared/Arrive";
import { Words } from "@/components/shared/Words";

/** Who Lamar is, beside a small picture, and how they work. The picture is made by design-samples/strokes/portrait.cjs. */
export function About() {
    return (
        <>
            <Arrive className="mt-6 flex items-center gap-5 @lg:gap-7">
                {/* eslint-disable-next-line @next/next/no-img-element -- already small enough to send as it is */}
                <img
                    src="/assets/lamar.webp"
                    alt="A drawing of Lamar in a blue hard hat, holding up a phone"
                    width={480}
                    height={480}
                    loading="lazy"
                    decoding="async"
                    className="size-28 shrink-0 -rotate-3 rounded-field border-4 border-white object-cover shadow-[0_1px_2px_rgb(18_50_90/0.2),0_14px_26px_-12px_rgb(18_50_90/0.55)] @lg:size-36"
                />
                <Words className="min-w-0 max-w-text text-pretty text-lead">
                    I&rsquo;m a <b>designer and developer from Barbados,</b> with a passion for digital experiences that
                    are <b>clear and functional.</b>
                </Words>
            </Arrive>
            <Arrive as="p" className="mt-6 max-w-text text-pretty text-lead">
                <Words>
                    I keep the process direct: <b>understand the goal, build it,</b> then refine until it feels{" "}
                    <b>calm and fast.</b>
                </Words>
            </Arrive>
        </>
    );
}
