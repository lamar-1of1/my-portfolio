import { Arrive } from "@/components/shared/Arrive";
import { Ripples } from "@/components/shared/Ripples";
import { ToolTiles } from "@/components/shared/ToolTiles";
import { Words } from "@/components/shared/Words";
import { TOOLS } from "@/lib/content/tool-logos";

export function Tools() {
    return (
        <section aria-labelledby="tools-title" className="mt-12 md:mt-14">
            <Arrive as="h3" id="tools-title" className="text-[1.0625rem] font-medium">
                <Words>
                    <Ripples>Tech stack</Ripples>
                </Words>
            </Arrive>
            <ToolTiles tools={TOOLS} className="mt-5" />
        </section>
    );
}
