import type { Metadata } from "next";

interface Share {
    /** The page's address on this site. */
    path: string;
    title: string;
    description: string;
    /** Its picture in public/assets/links, made by design-samples/link-previews/links.cjs. */
    picture: string;
    /** What the picture shows, for people who cannot see it. */
    alt: string;
}

/** What other apps show when a page's link is sent to someone. */
export function shareAs({ path, title, description, picture, alt }: Share): Pick<Metadata, "openGraph" | "twitter"> {
    const images = [{ url: `/assets/links/${picture}.jpg`, width: 1200, height: 630, alt }];
    return {
        openGraph: { type: "website", siteName: "Lamar", locale: "en", url: path, title, description, images },
        twitter: { card: "summary_large_image", creator: "@mxtro1OF1", title, description, images },
    };
}
