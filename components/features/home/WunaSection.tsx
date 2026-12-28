import { Arrive } from "@/components/shared/Arrive";
import { DottedLink } from "@/components/shared/DottedLink";
import { Logo } from "@/components/shared/Logo";
import { Ripples } from "@/components/shared/Ripples";
import { Sticker } from "@/components/shared/Sticker";
import { Words } from "@/components/shared/Words";
import { SHAQ, WUNA } from "@/lib/content/socials";

import styles from "./WunaSection.module.css";
import { WunaWave } from "./WunaWave";

const LINE = {
    fill: "none",
    stroke: "#fffdf6",
    strokeWidth: 2.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
} as const;

/** Everything Wuna does, sorted and named as in the menu of its own site. Each group has its own paint. The drawings are paths in a square of 48. */
const SERVICES = [
    {
        group: "Build something",
        face: "water",
        items: [
            { name: "Websites", page: "websites", drawing: "M15.5 13H31.5Q35.5 13 35.5 17V27.5Q35.5 31.5 31.5 31.5H15.5Q11.5 31.5 11.5 27.5V17Q11.5 13 15.5 13ZM11.5 19H35.5M16 26.5q2.5-2.6 5 0t5 0t5 0" },
            { name: "E-commerce", page: "ecommerce", drawing: "M13.5 18.5H32.5L31 33.5H15ZM18.5 22.5V15.5A4.5 4.5 0 0 1 27.5 15.5V22.5" },
            { name: "Apps", page: "apps", drawing: "M20 9.5H28Q32 9.5 32 13.5V31.5Q32 35.5 28 35.5H20Q16 35.5 16 31.5V13.5Q16 9.5 20 9.5ZM20.5 27.5q1.8-2 3.5 0t3.5 0M22.5 13.6h3" },
            { name: "Business systems", page: "business-systems", drawing: "M18.5 11H28.5V18.5H18.5ZM11 26.5H19.5V33.5H11ZM26.5 26.5H35V33.5H26.5ZM23.5 18.5V22.5M15.2 26.5V22.5H30.8V26.5" },
        ],
    },
    {
        group: "Make it better",
        face: "leaf",
        items: [
            { name: "UI/UX design", page: "design", drawing: "M12.5 33.5L15 24.5L28.4 11.1A3.4 3.4 0 0 1 33.2 11.1L34.4 12.3A3.4 3.4 0 0 1 34.4 17.1L21 30.5ZM25.2 14.3L31.2 20.3" },
            { name: "Automation & integrations", page: "automation", drawing: "M13.2 21.5A10 10 0 0 1 30.8 17M31.5 11.5V17.5H25.5M32.8 24.5A10 10 0 0 1 15.2 29M14.5 34.5V28.5H20.5" },
            { name: "Data & analytics", page: "analytics", drawing: "M13.5 33V26M20 33V19.5M26.5 33V23M33 28V13" },
        ],
    },
    {
        group: "Keep it going",
        face: "coral",
        items: [
            { name: "Creative production", page: "creative-production", drawing: "M15.5 13.5H31.5Q35.5 13.5 35.5 17.5V28Q35.5 32 31.5 32H15.5Q11.5 32 11.5 28V17.5Q11.5 13.5 15.5 13.5ZM21 19V26.5L27.5 22.75Z" },
            { name: "Support & maintenance", page: "support", drawing: "M12 23A11 11 0 1 1 34 23A11 11 0 1 1 12 23ZM18.4 23A4.6 4.6 0 1 1 27.6 23A4.6 4.6 0 1 1 18.4 23ZM15.2 15.2L19.8 19.8M26.2 26.2L30.8 30.8M30.8 15.2L26.2 19.8M19.8 26.2L15.2 30.8" },
        ],
    },
] as const;

/** The studio Lamar runs with Shaq: the portfolio's logo and Wuna's, on the wave from Wuna's own site. */
export function WunaSection() {
    return (
        <section aria-labelledby="studio-title" className="mt-12 md:mt-14">
            <Arrive as="h3" id="studio-title" className="text-[1.0625rem] font-medium">
                <Words>
                    <Ripples>The studio</Ripples>
                </Words>
            </Arrive>
            {/* From edge to edge on phones. Wider, it has rounded ends. */}
            <Arrive
                aria-hidden="true"
                data-wave
                className="relative -mx-8 mt-3 h-52 [--rise:0rem] md:mx-0 md:h-68"
            >
                <div className={styles.wave}>
                    <WunaWave />
                </div>
                <span data-ride="0.27" className={`${styles.tile} left-[27%] text-pond`}>
                    <Logo className="size-12 md:size-14" />
                </span>
                <svg
                    data-ride="0.5"
                    viewBox="0 0 24 24"
                    className={`${styles.cross} absolute left-1/2 top-1/2 size-6 -translate-1/2 stroke-foam stroke-[2.6]`}
                    strokeLinecap="round"
                >
                    <path d="M5 5 19 19M19 5 5 19" />
                </svg>
                <span data-ride="0.73" className={`${styles.tile} left-[73%]`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing */}
                    <img src="/assets/projects/wuna-mark.svg" alt="" width={56} height={56} className="size-12 md:size-14" />
                </span>
            </Arrive>
            <Arrive as="p" className="mt-5 max-w-text text-pretty text-xl leading-[1.6] tracking-[-0.015em]">
                <Words>
                    <b>Wuna</b> is the studio I run with <DottedLink href={SHAQ}>Shaq</DottedLink>. This is what we do.
                </Words>
            </Arrive>
            <dl className="mt-7 grid gap-7 @2xl:grid-cols-3 @2xl:gap-6">
                {SERVICES.map(({ group, face, items }) => (
                    <Arrive key={group}>
                        <dt className="font-medium">
                            <Words>{group}</Words>
                        </dt>
                        <dd className="mt-2.5">
                            {/* Two across on phones, and one under another in the three columns of a wide page. */}
                            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 @2xl:grid-cols-1">
                                {items.map(({ name, page, drawing }, i) => (
                                    <li key={page}>
                                        <a
                                            href={`${WUNA}/services/${page}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="focus-ring flex min-h-12 items-center gap-3 rounded-field font-medium leading-tight transition-colors duration-200 ease-out hover:text-deep"
                                        >
                                            <Sticker face={face} tilt={i % 2 ? "right" : "left"} className="my-0 size-10">
                                                <path d={drawing} {...LINE} />
                                            </Sticker>
                                            {name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </dd>
                    </Arrive>
                ))}
            </dl>
            <Arrive as="p" className="mt-5">
                <DottedLink href={WUNA}>Visit wunastudio.com</DottedLink>
            </Arrive>
        </section>
    );
}
