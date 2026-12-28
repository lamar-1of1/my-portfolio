import { PebblesHero } from "./PebblesHero";

/** Picture only. The heading stays for screen readers and search engines. */
export function HeroSection() {
    return (
        <section id="home" className="-mx-8">
            {/* data-hero-scene: the navbar drops its pale backing while this is behind it. */}
            <div
                data-hero-scene
                className="relative h-svh min-h-[32rem] overflow-hidden"
            >
                <h1 className="sr-only">
                    Lamar, product designer and full-stack developer in Barbados
                </h1>
                <PebblesHero />
            </div>
        </section>
    );
}
