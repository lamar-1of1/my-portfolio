import { Atom, BriefcaseBusiness, GraduationCap } from "lucide-react";
import {
    GithubIcon,
    VisualStudioCodeIcon,
} from "hugeicons-react";

import { cardData } from "@/lib/content/projects";
import {
    FigmaIcon,
    NextJsIcon,
    NodeJsIcon,
    TailwindCssIcon,
    TypeScriptIcon,
} from "./brand-icons";

export const featuredProjects = cardData.slice(0, 4).map((project) => ({
    ...project,
    liveUrl: "/projects/" + project.slug,
}));

export const aboutToolkit = [
    { label: "Next.js", icon: NextJsIcon },
    { label: "React", icon: Atom },
    { label: "TypeScript", icon: TypeScriptIcon },
    { label: "Tailwind CSS", icon: TailwindCssIcon },
    { label: "Figma", icon: FigmaIcon },
    { label: "Node.js", icon: NodeJsIcon },
    { label: "GitHub", icon: GithubIcon },
    { label: "VS Code", icon: VisualStudioCodeIcon },
];

export const aboutJourney = [
    {
        icon: GraduationCap,
        period: "2020",
        title: "Web Development Summer Workshop",
        company: "Caribbean Science Foundation",
        location: "Barbados / Remote",
        copy: "Gained a practical introduction to frontend development, covering HTML, CSS, JavaScript, and the basics of building and deploying websites.",
        via: "Caribbean Science Foundation (CSF).",
        href: "https://caribbeanscience.org/",
    },
    // {
    //     icon: Award,
    //     period: "2020",
    //     title: "Graphic Design Graduate",
    //     copy: "Built an early creative foundation through visual systems, brand work, layout, and digital storytelling.",
    // },
    {
        icon: BriefcaseBusiness,
        period: "2025 – 2026",
        title: "Web Coordinator & Full-stack Developer",
        company: "District Emergency Organisation (DEO)",
        logo: "DEO",
        logoSrc: "/assets/deo-logo-transparent.png",
        location: "Barbados / Remote",
        copy: "Assisted with the design and development of a new public-facing website for the District Emergency Organisation (DEO), focused on community engagement, disaster preparedness, and cultural preservation.",
    },
];
