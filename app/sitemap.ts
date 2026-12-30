import type { MetadataRoute } from "next";

import { LOGOS } from "@/lib/content/logos";
import { cardData } from "@/lib/content/projects";
import { SITE_URL } from "@/lib/site";

/** Every page, for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
    return ["/", "/projects", ...cardData.map(({ slug }) => `/projects/${slug}`), "/logos", ...LOGOS.map(({ slug }) => `/logos/${slug}`)].map((path) => ({
        url: new URL(path, SITE_URL).href,
    }));
}
