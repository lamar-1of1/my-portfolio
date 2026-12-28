import type { CSSProperties } from "react";

import { Arrive } from "@/components/shared/Arrive";
import { Words } from "@/components/shared/Words";
import type { Tool } from "@/lib/content/tool-logos";
import { cn } from "@/lib/utils";

import styles from "./ToolTiles.module.css";

/** Logos on glossy tiles with their names under them, as many across as there is room for. Goes inside a container. */
export function ToolTiles({ tools, className }: { tools: Tool[]; className?: string }) {
    return (
        <ul
            className={cn(
                "-mx-2 grid grid-cols-4 gap-y-5 @min-[18rem]:grid-cols-5 @min-[22.5rem]:grid-cols-6 @lg:mx-0 @lg:grid-cols-7 @lg:gap-x-2",
                className,
            )}
        >
            {tools.map(({ name, colour, box, parts, image }) => (
                <Arrive as="li" key={name} className="flex flex-col items-center gap-2 text-center">
                    <span className={styles.tile} style={{ "--logo": colour } as CSSProperties}>
                        <svg viewBox={box} aria-hidden="true">
                            {parts.map(({ fill, path }) => (
                                <path key={path} fill={fill} d={path} />
                            ))}
                            {image && <image href={image} width="100%" height="100%" />}
                        </svg>
                    </span>
                    <Words className="text-balance text-xs leading-tight">{name}</Words>
                </Arrive>
            ))}
        </ul>
    );
}
