import type { Metadata } from "next";

import { ProjectList } from "@/components/features/projects/ProjectList";
import { Stage } from "@/components/layout/Stage";

const title = "Projects | Lamar";
const description = "Websites and apps by Lamar: a map of a Barbados parish, a guide to the island\u2019s food spots, and the studio Wuna.";
const images = [{ url: "/assets/social-preview.jpg", width: 1200, height: 630, alt: "A white leaf logo on a painted pond" }];

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: "/projects" },
    openGraph: { type: "website", title, description, images },
    twitter: { card: "summary_large_image", creator: "@mxtro1OF1", title, description, images },
};

export default function ProjectsPage() {
    return (
        <Stage title="Projects" more={<ProjectList />}>
            Press play for a quick look, or open one and dive in.
        </Stage>
    );
}
