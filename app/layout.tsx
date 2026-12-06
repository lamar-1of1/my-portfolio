import type { Metadata } from "next";
import { Geist, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer"; // Import your footer component here
import { GuideRail } from "@/components/shared/GuideRail"; // Import your guide rail component here
import { SmoothScroll } from "@/components/shared/SmoothScroll";

const geistSans = Geist({
    subsets: ["latin"],
    variable: "--font-sans",
});

const interSans = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export const metadata: Metadata = {
    metadataBase: new URL(
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    ),
    title: "Lamar | Portfolio",
    description:
        "Developer and designer crafting focused digital experiences.",
    icons: {
        icon: "/icon.png",
    },
    openGraph: {
        title: "Lamar | Portfolio",
        description:
            "Developer and designer crafting focused digital experiences.",
        type: "website",
        images: [
            {
                url: "/assets/brand-social-preview-Photoroom.png",
                width: 1200,
                height: 630,
                alt: "Lamar portfolio brand mark",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        creator: "@mxtro1OF1",
        title: "Lamar | Portfolio",
        description:
            "Developer and designer crafting focused digital experiences.",
        images: ["/assets/brand-social-preview.jpg"],
    },
};

// On a page reload, start at the top: drop any #section left in the URL by an
// earlier nav click, and stop the browser restoring the old scroll position.
// Runs before the page paints, so there is no jump. Normal links to #sections still work.
const resetScrollOnReload = `(function () {
    try {
        var nav = performance.getEntriesByType("navigation")[0];
        if (!nav || nav.type !== "reload") return;
        history.scrollRestoration = "manual";
        if (location.hash) {
            history.replaceState(history.state, "", location.pathname + location.search);
        }
        window.scrollTo(0, 0);
        // Leave restoration manual for this visit: switching it back to "auto"
        // makes the browser jump to a stale saved position.
    } catch (error) {}
})();`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            // Browser extensions (e.g. VPNs) add attributes to <html> before React loads.
            suppressHydrationWarning
            className={cn(
                "h-full",
                "antialiased",
                geistSans.variable,
                interSans.variable,
            )}
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: resetScrollOnReload }} />
            </head>
            <body className="bg-zinc-50 text-zinc-950">
                <SmoothScroll />
                <Navbar />

                <GuideRail side="left" />
                <GuideRail side="right" />
                <main className="relative min-h-screen px-8">
                    {children}
                </main>
                <div>
                    <Footer />
                </div>
            </body>
        </html>
    );
}
