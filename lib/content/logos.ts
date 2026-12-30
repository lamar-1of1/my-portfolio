export interface LogoVersion {
    title: string;
    text: string;
    /** Which drawing LogoPicture.tsx shows. */
    shows: "round" | "wide" | "light" | "small";
}

export interface LogoItem {
    slug: "my-logo" | "machel-tv";
    name: string;
    /** On its card, in at most 40 letters so it fits on one line under the name. */
    short: string;
    /** Under the title of its page. */
    line: string;
    icon: string;
    madeFor: string;
    year: string;
    versions: LogoVersion[];
}

/** The logos, in the order they are shown. Their pictures are made by design-samples/logos/make.cjs. */
export const LOGOS: LogoItem[] = [
    {
        slug: "my-logo",
        name: "My logo",
        short: "A leaf resting on water.",
        line: "A leaf resting on water, from the painted pond at the top of this site.",
        icon: "/logo.svg",
        madeFor: "This website",
        year: "2026",
        versions: [
            { title: "On a light background", text: "The same drawing in the deep blue of the pond.", shows: "light" },
            { title: "Very small", text: "The rings of water would blur at this size, so the leaf goes on its own.", shows: "small" },
        ],
    },
    {
        slug: "machel-tv",
        name: "MachelTV",
        short: "A logo and banner for YouTube.",
        line: "A loud logo for a loud channel: a hat, sunglasses and a microphone.",
        icon: "/assets/logos/machel-tv-face.webp",
        madeFor: "YouTube",
        year: "2026",
        versions: [
            { title: "The face", text: "In a circle, the shape of a profile picture.", shows: "round" },
            { title: "Side by side", text: "Long and low, for the banner across the top of a channel.", shows: "wide" },
            { title: "On a light background", text: "The lettering turns black, and the face stays as it is.", shows: "light" },
            { title: "Very small", text: "A simpler drawing with a plainer microphone, so it stays clear as a tiny icon.", shows: "small" },
        ],
    },
];

export const getLogo = (slug: string) => LOGOS.find((logo) => logo.slug === slug);
