import type { WaterScene } from "@/components/features/home/leaf-pond-scene";
import { cardData } from "@/lib/content/projects";

/** What the site's water colours become on a project's page. */
export interface ProjectColours {
    pond: string;
    deep: string;
    lagoon: string;
    shallow: string;
    mist: string;
    /** Turns the painted strokes towards them. */
    strokes: string;
}

export interface Stop {
    /** A page, or a section of the home page after a #. */
    href: string;
    /** The id of the home page's section about it, when it has a page of its own as well. */
    at?: string;
    label: string;
    /** The section this one is in. Its title comes first and has `isTitle`. */
    section?: string;
    /** This one is the title of its section. */
    isTitle?: boolean;
    /** Only projects have one. */
    icon?: string;
    /** The pond's colours while this project is open. Everywhere else it only follows the time of day. */
    scene?: WaterScene;
    colours?: ProjectColours;
}

/** The icon, colours and short name of each project. A project without colours here keeps the plain pond. */
const PROJECT_LOOKS: Record<string, Pick<Stop, "icon" | "scene" | "colours"> & { label?: string }> = {
    // Atlantic green, for the parish on the hills above Bathsheba.
    "st-joseph-unveiling-our-legacy": {
        label: "Unveiling Our Legacy",
        icon: "/assets/projects/st-joseph.png",
        scene: { deep: "#14524f", middle: "#3f9080", pale: "#bcd9a6", leaf: "#f4ffe2" },
        colours: { pond: "#2a7a6c", deep: "#14524f", lagoon: "#6fb59a", shallow: "#bcd9a6", mist: "#dcebcf", strokes: "hue-rotate(-38deg) saturate(0.85)" },
    },
    // Its own sky blue and gold.
    "taste-barbados": {
        icon: "/assets/projects/taste-barbados.png",
        scene: { deep: "#0d7690", middle: "#38b4c4", pale: "#f6dc8a", leaf: "#fff3cd" },
        colours: { pond: "#0d7a90", deep: "#0b6076", lagoon: "#efc04a", shallow: "#f6dc8a", mist: "#fbeec4", strokes: "hue-rotate(-16deg)" },
    },
    // Its ink and cream, as deep water at the edge of pale sand.
    wuna: {
        icon: "/assets/projects/wuna-mark.svg",
        scene: { deep: "#1f3038", middle: "#5f8690", pale: "#eadfc4", leaf: "#fdf5e3" },
        colours: { pond: "#48636c", deep: "#1f3038", lagoon: "#d3b87e", shallow: "#eadfc4", mist: "#f3ead4", strokes: "saturate(0.4) hue-rotate(-12deg)" },
    },
};

/** Everywhere there is to go, in the order the list shows them and the home page has them. The first and last are set apart, at the top and bottom. */
export const STOPS: Stop[] = [
    { href: "/", label: "Lamar" },
    { href: "/projects", at: "projects", label: "Projects", section: "Projects", isTitle: true },
    ...cardData.map(({ slug, title }) => ({
        href: `/projects/${slug}`,
        label: PROJECT_LOOKS[slug]?.label ?? title,
        icon: PROJECT_LOOKS[slug]?.icon,
        section: "Projects",
        scene: PROJECT_LOOKS[slug]?.scene,
        colours: PROJECT_LOOKS[slug]?.colours,
    })),
    { href: "/#about", label: "About" },
    { href: "/#contact", label: "Let\u2019s talk" },
];

const PROJECTS = STOPS.filter(({ href }) => href.startsWith("/projects/"));

/** The projects to go to from this one's page: the ones after it, then round to the ones before. */
export const otherProjects = (path: string) => {
    const at = PROJECTS.findIndex(({ href }) => href === path);
    return at < 0 ? [] : [...PROJECTS.slice(at + 1), ...PROJECTS.slice(0, at)];
};

export const findStop = (path: string) => STOPS.findIndex(({ href }) => href === path);
