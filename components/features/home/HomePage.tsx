import { AboutSection } from "./AboutSection";
import { ContactSection } from "./ContactSection";
import { FeaturedProjectsSection } from "./FeaturedProjectsSection";
import { HeroSection } from "./HeroSection";

export function HomePage() {
    return (
        <div className="relative overflow-hidden bg-zinc-50 pt-24 text-zinc-950 selection:bg-zinc-950 selection:text-white md:pt-28">
            <HeroSection />
            <AboutSection />
            <FeaturedProjectsSection />
            <ContactSection />
        </div>
    );
}
