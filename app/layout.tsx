import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "./globals.css";
import { shareAs } from "@/lib/share";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PondHeader } from "@/components/layout/PondHeader";
import { SmoothScroll } from "@/components/shared/SmoothScroll";

const onest = Onest({
    subsets: ["latin"],
    variable: "--font-sans",
});

const title = "Lamar | Websites and apps, made in Barbados";
const description = "I design and build websites and apps. See what I\u2019ve made and tell me what you\u2019re making.";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    icons: {
        icon: [
            { url: "/leaf-icon-blue.svg", type: "image/svg+xml" },
            // Browsers take the one above for their tabs. This bare leaf is for apps that show a link with an icon beside it.
            { url: "/leaf-icon-bare.png", type: "image/png", sizes: "512x512" },
        ],
    },
    ...shareAs({
        path: "/",
        title,
        description,
        picture: "home",
        alt: "Lamar\u2019s name and leaf logo on a painted pond, with three projects\u2019 logos resting on lily pads",
    }),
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
                "antialiased",
                onest.variable,
            )}
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: resetScrollOnReload }} />
            </head>
            <body className="flex min-h-dvh flex-col bg-paper text-ink">
                <SmoothScroll />
                <PondHeader />
                <main className="relative flex-1 px-8">
                    {children}
                </main>
            </body>
        </html>
    );
}
