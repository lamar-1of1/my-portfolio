import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { metadata as site } from "@/app/layout";
import { Stage } from "@/components/layout/Stage";
import { LOGOS } from "@/lib/content/logos";
import { cardData } from "@/lib/content/projects";

import { metadata as logos } from "../logos/page";
import { generateMetadata as logoMetadata } from "../logos/[slug]/page";
import { metadata as projects } from "../projects/page";
import { generateMetadata as projectMetadata } from "../projects/[slug]/page";

/** Temporary, for looking at how the site's links appear when they are shared. Delete this folder when done. */
export const metadata: Metadata = { title: "Link previews | Lamar", robots: { index: false } };

const DOMAIN = "lamar.lol";

interface Preview {
    path: string;
    title: string;
    description: string;
    image: string;
}

/** What the page itself tells other apps, so this can never say something different. */
function read(path: string, { openGraph }: Metadata): Preview {
    const [image] = [openGraph?.images ?? []].flat() as { url: string }[];
    return { path, title: String(openGraph?.title), description: String(openGraph?.description), image: image?.url };
}

export default async function PreviewsPage() {
    if (process.env.NODE_ENV === "production") notFound();

    const previews = [
        read("", site),
        read("/projects", projects),
        ...(await Promise.all(
            cardData.map(async ({ slug }) => read(`/projects/${slug}`, await projectMetadata({ params: Promise.resolve({ slug }) }))),
        )),
        read("/logos", logos),
        ...(await Promise.all(LOGOS.map(async ({ slug }) => read(`/logos/${slug}`, await logoMetadata({ params: Promise.resolve({ slug }) }))))),
    ];

    return (
        <Stage
            title="Link previews"
            more={
                <div className="@container">
                    {previews.map((preview) => (
                        <section key={preview.path} className="mt-14">
                            <h2 className="text-title wrap-anywhere">
                                {DOMAIN}
                                {preview.path}
                            </h2>
                            <div className="mt-5 grid items-start gap-7 @2xl:grid-cols-2">
                                <App name="WhatsApp">
                                    <WhatsApp {...preview} />
                                </App>
                                <App name="iMessage">
                                    <Messages {...preview} />
                                </App>
                                <App name="X">
                                    <XCard {...preview} />
                                </App>
                            </div>
                        </section>
                    ))}
                </div>
            }
        >
            Close copies of how each link looks when someone shares it. The words and pictures are the real ones.
        </Stage>
    );
}

function App({ name, children }: { name: string; children: ReactNode }) {
    return (
        <div>
            <p className="mb-2 text-small font-medium text-ink-soft">{name}</p>
            {children}
        </div>
    );
}

/** Every one of them shows it at this shape. */
function Picture({ image }: { image: string }) {
    // eslint-disable-next-line @next/next/no-img-element -- the very file that other apps fetch
    return <img src={image} alt="" width={1200} height={630} className="aspect-[1200/630] w-full object-cover" />;
}

function WhatsApp({ path, title, description, image }: Preview) {
    return (
        <div className="max-w-88 rounded-2xl bg-[#144d37] p-1 text-[#e9edef] shadow-[0_1px_1px_rgb(11_20_26/0.16)]">
            <div className="overflow-hidden rounded-xl bg-[#114232]">
                <Picture image={image} />
                <div className="flex items-end gap-3 px-3 py-2">
                    <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[0.9375rem] font-medium leading-snug">{title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-snug text-[#a3b8ae]">{description}</p>
                        <p className="mt-0.5 text-[0.8125rem] text-[#a3b8ae]">{DOMAIN}</p>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the very file that other apps fetch */}
                    <img src="/leaf-icon-bare.png" alt="" width={512} height={512} className="size-9 shrink-0" />
                </div>
            </div>
            <p className="px-2 pb-1 pt-1.5 text-[0.9375rem] leading-snug text-[#53bdeb] wrap-anywhere">
                https://{DOMAIN}
                {path}
            </p>
        </div>
    );
}

function Messages({ title, image }: Preview) {
    return (
        <div className="max-w-80 overflow-hidden rounded-2xl bg-[#e9e9eb] text-black">
            <Picture image={image} />
            <div className="px-3.5 py-2.5">
                <p className="line-clamp-2 text-[0.875rem] font-semibold leading-snug">{title}</p>
                <p className="text-[0.75rem] text-[#6d6d72]">{DOMAIN}</p>
            </div>
        </div>
    );
}

/** X only shows the title, over the picture. */
function XCard({ title, image }: Preview) {
    return (
        <div className="max-w-lg">
            <div className="relative overflow-hidden rounded-2xl border border-[#cfd9de]">
                <Picture image={image} />
                <p className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-md bg-black/75 px-2 text-[0.8125rem] leading-6 text-white">{title}</p>
            </div>
            <p className="mt-1 text-[0.8125rem] text-[#536471]">From {DOMAIN}</p>
        </div>
    );
}
