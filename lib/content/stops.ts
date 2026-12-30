import type { WaterScene } from "@/components/features/home/leaf-pond-scene";
import { LOGOS } from "@/lib/content/logos";
import { cardData } from "@/lib/content/projects";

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
    /** Only projects and logos have one. */
    icon?: string;
    /** The pond's colours while this project or logo is open. Everywhere else it follows the time of day. */
    scene?: WaterScene;
}

/** The icon, pond and short name of each project. A project without a scene here keeps the plain pond. */
const PROJECT_LOOKS: Record<string, Pick<Stop, "icon" | "scene"> & { label?: string }> = {
    // The view at the top of its site: a blue sea and pale sky, with the green hills as shade.
    "st-joseph-unveiling-our-legacy": {
        label: "Unveiling Our Legacy",
        icon: "/assets/projects/st-joseph.png",
        scene: { deep: "#143f2a", middle: "#2b84bd", pale: "#a5e8f2", leaf: "#f4ffd8" },
    },
    // Its own gold, wheat and brown.
    "taste-barbados": {
        icon: "/assets/projects/taste-barbados.png",
        scene: { deep: "#8a3f14", middle: "#ea9414", pale: "#ffe3a4", leaf: "#fff0c8" },
    },
    // The waves across the top of its site, indigo to pink to orange.
    wuna: {
        icon: "/assets/projects/wuna-mark.svg",
        scene: { deep: "#3428a6", middle: "#e0488f", pale: "#ff9f5e", leaf: "#ffe6da" },
    },
};

/** The pond while a logo is open. Lamar's own keeps the plain pond, which it comes from. */
const LOGO_SCENES: Record<string, WaterScene | undefined> = {
    "machel-tv": { deep: "#1c0507", middle: "#a3141d", pale: "#f0796a", leaf: "#ffe9cf" },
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
    })),
    { href: "/logos", at: "logos", label: "Logos", section: "Logos", isTitle: true },
    ...LOGOS.map(({ slug, name, icon }) => ({
        href: `/logos/${slug}`,
        label: name,
        icon,
        section: "Logos",
        scene: LOGO_SCENES[slug],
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
