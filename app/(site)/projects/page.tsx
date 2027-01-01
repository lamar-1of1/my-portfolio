import type { Metadata } from "next";

import { ProjectList } from "@/components/features/projects/ProjectList";
import { Stage } from "@/components/layout/Stage";
import { shareAs } from "@/lib/share";

const title = "Projects | Lamar";
const description = "A map of a Barbados parish, a guide to the island\u2019s food spots, the studio I co-founded, and a salon\u2019s booking site.";

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: "/projects" },
    ...shareAs({ path: "/projects", title, description, picture: "projects", alt: "Three projects side by side, each with a view of its site above its logo" }),
};

export default function ProjectsPage() {
    return (
        <Stage title="Projects" more={<ProjectList />}>
            Press play for a quick look, or open one and dive in.
        </Stage>
    );
}
