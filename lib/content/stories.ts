/** What each project's page says, cut from the full stories in projects.ts. */
export interface Story {
    /** One short sentence, said first. */
    line: string;
    /** The same on its card, in at most 40 letters so it fits on one line under the name. */
    short: string;
    parts: {
        title: string;
        text: string;
        /** A painted stroke comes before it. */
        isPainted?: boolean;
    }[];
    /** What someone it was made for said about it, word for word and with their permission. */
    quote?: { words: string; name: string; /** Who they are to the project. */ from?: string };
}

export const STORIES: Record<string, Story> = {
    "st-joseph-unveiling-our-legacy": {
        line: "The landmarks of a Barbados parish, gathered on one map with its community.",
        short: "Discover the landmarks of St. Joseph.",
        parts: [
            {
                title: "The parish",
                text: "Key landmarks mapped across St. Joseph, from the Parris Hill Mural to historic churches and natural wonders.",
            },
            {
                title: "What I did",
                text: "I coordinated the web design and wrote code. I kept the client informed in plain, non-technical words, looked after the user experience, scheduled the meetings and ran the website day to day.",
            },
            {
                title: "The problem",
                isPainted: true,
                text: "The virtual map ran slowly on lower-end devices, and every mural and site was written into the code by hand.",
            },
            {
                title: "The fix",
                text: "I moved the murals and sites into a Supabase database that fills the map, so they can be managed without touching the code.",
            },
            {
                title: "Where it is now",
                text: "Most of the website is live and the map works. The community continues to send good feedback.",
            },
        ],
    },
    "taste-barbados": {
        line: "Find your next favourite food spot in Barbados.",
        short: "Find your next favourite food spot.",
        parts: [
            {
                title: "The problem",
                text: "Food information in Barbados is spread across Instagram and Facebook pages, word of mouth and outdated listings.",
            },
            {
                title: "What I did",
                text: "I co-founded it with Shaquon, and worked on the brand, the product design and the code, front end and back end. I also helped design the launch marketing and social media graphics.",
            },
            {
                title: "Finding food",
                isPainted: true,
                text: "Explore has a map, search and quick filters. Each food spot opens with its menu, photos, directions and ratings.",
            },
            {
                title: "For the owners",
                text: "They apply to list their spot, then keep it up to date themselves, on a free tier or an optional Premium one.",
            },
            {
                title: "The look",
                text: "A food-doodle pattern, a sky blue and gold palette, and the coconut drink logo, across the site, emails and shared links.",
            },
            {
                title: "Where it is now",
                text: "Built and launching publicly. Next, more food spots, and changes based on how people use it.",
            },
        ],
    },
    wuna: {
        line: "A Barbados studio that builds websites, apps and prototypes.",
        short: "A Barbados studio for websites and apps.",
        parts: [
            {
                title: "Why we started",
                text: "Barbados is full of good businesses that are hard to find online. Shaquon and I started Wuna to help them, and we do all the work ourselves.",
            },
            {
                title: "What I did",
                text: "I worked on the product design and the code: the studio page, the home page’s sections, the menus, the pricing and project pages, the globe at the foot of every page and the pictures on shared links.",
            },
            {
                title: "The look",
                isPainted: true,
                text: "Waves of indigo, pink and orange open the home page, drawn live with a light film grain. Chalk sketches draw themselves in, and a moon rises as you reach the end of each page.",
            },
            {
                title: "For the customers",
                text: "Each service has its own page, from websites and apps to automation and creative work. The prices are there for anyone to see, and a form sends each enquiry straight to us.",
            },
            {
                title: "Where it is now",
                text: "Launched in December 2026, after three weeks of work, and open for new projects.",
            },
        ],
    },
    "bzara-beauty": {
        line: "Booking for a hair salon on Tudor Street in Bridgetown.",
        short: "Book a hair appointment in Bridgetown.",
        parts: [
            {
                title: "The salon",
                text: "Bzara Beauty braids and styles hair on Tudor Street in Bridgetown. Shaquon and I built its booking site through Wuna, so clients can book an appointment online.",
            },
            {
                title: "What I did",
                text: "I worked on the product design and the code: deposits, the page where clients move or cancel a booking, the owner's settings and alerts, a fuller admin, and the footer, drawn as ink pictures of the salon's tools.",
            },
            {
                title: "Booking",
                isPainted: true,
                text: "Clients pick a day and a time that fits the whole appointment, choose from the salon's menu of braids, twists, locs and weaves, and can attach reference photos.",
            },
            {
                title: "For the owner",
                text: "She confirms each request, sees today's appointments and the week ahead, blocks time off, and edits her menu and prices herself.",
            },
            {
                title: "Where it is now",
                text: "Live and taking bookings.",
            },
        ],
    },
};

export const MADE_WITH = "Made with";

/** Where a part of a story is on its page. */
export const chapterId = (title: string) => title.toLowerCase().replaceAll(" ", "-");

const CHAPTERS = Object.fromEntries(
    Object.entries(STORIES).map(([slug, { parts }]) => [
        slug,
        // Nothing to find your way around without a story.
        parts.length ? [...parts.map(({ title }) => title), MADE_WITH].map((title) => ({ id: chapterId(title), title })) : [],
    ]),
);

/** Always the same one, so nothing is drawn again for it. */
const NONE: { id: string; title: string }[] = [];

/** The headings down a project's page, in order. */
export const chaptersOf = (slug: string): { id: string; title: string }[] => CHAPTERS[slug] ?? NONE;
