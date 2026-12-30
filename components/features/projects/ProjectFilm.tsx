"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface ProjectFilmProps {
    /** The film and its first picture are both in /assets/showcase under this name. */
    name: string;
    title: string;
    /** Its first picture can wait until it is nearly in sight. */
    isFurtherDown?: boolean;
    /** Fills a card that is a link itself: only the button is pressed, and the rest goes through to the card. */
    isInCard?: boolean;
}

/** Its picture fades in once it is all there. It may have loaded before the script did. */
const showPicture = (picture: HTMLImageElement | null) => {
    if (picture?.complete) picture.setAttribute("data-ready", "");
};

/**
 * A short silent film of a project's site. It shows its first picture until the button is pressed, and only
 * loads then, fading in over the picture as soon as it can play. Phones see the middle of it, in a taller shape.
 * It stops once it is out of sight. Made in design-samples/showcase-videos.
 */
export function ProjectFilm({ name, title, isFurtherDown = false, isInCard = false }: ProjectFilmProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [hasStarted, setHasStarted] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const watcher = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) video.pause();
        });
        watcher.observe(video);
        return () => watcher.disconnect();
    }, []);

    const toggle = () => {
        const video = videoRef.current;
        if (!video) return;
        if (!video.paused) {
            video.pause();
            return;
        }
        setIsLoading(video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA);
        // Playing is refused if it is paused again before it has loaded, which is fine.
        video.play().catch(() => setIsLoading(false));
    };

    const Icon = isPlaying ? Pause : Play;

    return (
        <div
            className={cn(
                "relative overflow-hidden bg-[linear-gradient(160deg,var(--color-mist),var(--color-foam))]",
                // On its own it is isolated, so its button stays under the bar at the top of the page. On a phone on its side
                // all of it fits below that bar. In a card it must not be, for the button to be over the card's link.
                isInCard ? "size-full" : "isolate rounded-panel shadow-card sideways:max-w-[calc((100svh-4rem)*16/9)]",
            )}
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- already the size it is shown at */}
            <img
                ref={showPicture}
                src={`/assets/showcase/${name}.jpg`}
                alt=""
                loading={isFurtherDown ? "lazy" : "eager"}
                fetchPriority={isFurtherDown ? "auto" : "high"}
                decoding="async"
                onLoad={(event) => showPicture(event.currentTarget)}
                className={cn(
                    "block w-full object-cover opacity-0 transition-opacity duration-700 ease-out data-ready:opacity-100 noscript:opacity-100",
                    isInCard ? "h-full" : "aspect-4/3 sm:aspect-video",
                )}
            />
            <video
                ref={videoRef}
                src={`/assets/showcase/${name}.mp4`}
                aria-label={`A short tour of the ${title} website`}
                loop
                muted
                playsInline
                preload="none"
                onPlay={() => setIsPlaying(true)}
                onPause={() => {
                    setIsPlaying(false);
                    setIsLoading(false);
                }}
                onWaiting={() => setIsLoading(true)}
                onPlaying={() => {
                    setIsLoading(false);
                    setHasStarted(true);
                }}
                className={cn(
                    "absolute inset-0 size-full object-cover transition-opacity duration-500 ease-out",
                    !hasStarted && "opacity-0",
                )}
            />
            {/* What is seen is small, with room around it for a thumb. */}
            <button
                type="button"
                onClick={toggle}
                aria-label={`${isPlaying ? "Pause" : "Play"} the ${title} video`}
                aria-busy={isLoading}
                className={cn(
                    "focus-ring absolute z-10 grid size-11 cursor-pointer place-items-center rounded-[37%]",
                    isInCard ? "bottom-3 right-3" : "bottom-2 right-2",
                )}
            >
                <span className="relative grid size-8 place-items-center rounded-[37%] bg-ink/65 text-foam transition-[scale] duration-200 ease-out in-active:scale-90">
                    {/* The edge glows while the film loads. */}
                    <span
                        className={cn(
                            "absolute inset-0 animate-pulse rounded-[inherit] border-2 border-foam transition-opacity duration-300 ease-out",
                            !isLoading && "animate-none opacity-0",
                        )}
                    />
                    <Icon
                        key={isPlaying ? "pause" : "play"}
                        aria-hidden="true"
                        className="size-3.5 transition-[opacity,scale] duration-300 ease-out starting:scale-50 starting:opacity-0"
                        fill="currentColor"
                        strokeWidth={0}
                    />
                </span>
            </button>
        </div>
    );
}
