"use client"
import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const MotionLink = motion.create(Link)

// Loose springs, so the glass wobbles a little before it settles.
const wideSpring = { stiffness: 289, damping: 14 }
const tallSpring = { stiffness: 144, damping: 9 }
const pullSpring = { stiffness: 260, damping: 17 }

/** The furthest the button follows a held pointer, in px. */
const reach = { x: 9, y: 5 }

/** Follows the pointer less and less the further it goes, like a rubber band. */
const rubberBand = (distance: number, limit: number) =>
    Math.sign(distance) * limit * (1 - 1 / ((Math.abs(distance) * 0.55) / limit + 1))

/**
 * The contact button: sea-blue glass with a pale foam rim, after Wuna's "Get in touch" button.
 * It swells under the pointer, grows when pressed and stretches when held and dragged.
 */
export function TalkButton({
    href,
    keyShortcut,
    isCurrent = false,
    className = '',
    children,
    onClick,
}: {
    href: string
    keyShortcut?: string
    isCurrent?: boolean
    children: ReactNode
    className?: string
    onClick: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
    const reduceMotion = useReducedMotion()
    const scaleX = useSpring(1, wideSpring)
    const scaleY = useSpring(1, tallSpring)
    const x = useSpring(0, pullSpring)
    const y = useSpring(0, pullSpring)
    const lightX = useMotionValue(50)
    const light = useMotionTemplate`radial-gradient(60% 130% at ${lightX}% 0%, rgb(125 226 245 / 0.5), transparent 75%)`

    const isHovered = useRef(false)
    const heldFrom = useRef<{ x: number; y: number } | null>(null)
    const stopHolding = useRef<AbortController | null>(null)

    useEffect(() => () => stopHolding.current?.abort(), [])

    const settle = (pullX = 0, pullY = 0) => {
        if (reduceMotion) return

        const swell = (isHovered.current ? 1 : 0) + (heldFrom.current ? 0.6 : 0)
        const stretch = Math.abs(pullX) / reach.x
        const squash = Math.abs(pullY) / reach.y
        scaleX.set(1 + swell * 0.045 + stretch * 0.07 - squash * 0.03)
        scaleY.set(1 + swell * 0.07 - stretch * 0.06 + squash * 0.06)
        x.set(pullX)
        y.set(pullY)
    }

    const handlePointerDown = (event: PointerEvent<HTMLAnchorElement>) => {
        if (event.button !== 0) return

        heldFrom.current = { x: event.clientX, y: event.clientY }
        settle()

        // Listen on the window: the pointer can leave the button while it is held.
        stopHolding.current?.abort()
        const controller = new AbortController()
        stopHolding.current = controller
        const { signal } = controller
        const release = () => {
            controller.abort()
            heldFrom.current = null
            settle()
        }
        window.addEventListener(
            'pointermove',
            (move) => {
                if (!heldFrom.current) return
                settle(
                    rubberBand(move.clientX - heldFrom.current.x, reach.x),
                    rubberBand(move.clientY - heldFrom.current.y, reach.y),
                )
            },
            { signal },
        )
        window.addEventListener('pointerup', release, { signal })
        window.addEventListener('pointercancel', release, { signal })
    }

    return (
        <MotionLink
            href={href}
            draggable={false}
            aria-current={isCurrent ? 'true' : undefined}
            aria-keyshortcuts={keyShortcut}
            onClick={onClick}
            onPointerEnter={(event: PointerEvent<HTMLAnchorElement>) => {
                if (event.pointerType === 'touch') return
                isHovered.current = true
                settle()
            }}
            onPointerMove={(event: PointerEvent<HTMLAnchorElement>) => {
                const box = event.currentTarget.getBoundingClientRect()
                lightX.set(((event.clientX - box.left) / box.width) * 100)
            }}
            onPointerLeave={() => {
                isHovered.current = false
                if (!heldFrom.current) settle()
            }}
            onPointerDown={handlePointerDown}
            style={{ scaleX, scaleY, x, y }}
            className={`group relative isolate inline-flex h-11 shrink-0 select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-full bg-[radial-gradient(75%_90%_at_50%_55%,#07588a,#0a78ad)] px-5 text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgb(214_247_255/0.7),inset_0_0_0_1px_rgb(110_214_240/0.5),inset_0_0_10px_1px_rgb(64_200_235/0.5)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${className}`}
        >
            {/* A bright light along the top edge that follows the pointer. */}
            <motion.span
                aria-hidden="true"
                style={{ backgroundImage: light }}
                className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            {/* The same reflection the island has. */}
            <span
                aria-hidden="true"
                className="absolute inset-x-1.5 top-[2px] -z-10 h-[19px] rounded-[18px_18px_12px_12px] bg-gradient-to-b from-white/45 to-white/5"
            />
            {children}
        </MotionLink>
    )
}
