"use client"
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
} from 'framer-motion'
import { getScrollTopForHash, scrollToHash } from '@/lib/smooth-scroll'
import { easeCurve } from '@/lib/motion'
import { TalkButton } from './TalkButton'

const navItems = [
    {
        id: 'home',
        label: 'Home',
        keybind: 'H',
        href: '/',
    },
    {
        id: 'about',
        label: 'About',
        keybind: 'A',
        href: '/about',
    },
    {
        id: 'projects',
        label: 'Projects',
        keybind: 'P',
        href: '/projects',
    },
    {
        id: 'contact',
        label: 'Contact',
        keybind: 'C',
        href: '/contact',
    },
]
// Where each link lands when the home page has that section. If it doesn't, the link opens its page.
const getSectionId = (item: (typeof navItems)[number]) =>
    item.id === 'projects' ? 'featured-projects' : item.id

const hasSectionHere = (item: (typeof navItems)[number], pathname: string) =>
    pathname === '/' && document.getElementById(getSectionId(item)) !== null

const getActiveSectionId = (sectionId: string) =>
    sectionId === 'featured-projects' ? 'projects' : sectionId

// The island changes size with a small overshoot.
const islandSpring = { type: 'spring' as const, stiffness: 340, damping: 28 }
const markerSpring = { type: 'spring' as const, stiffness: 420, damping: 32 }

// Glossy dark glass: a bright top edge, a soft reflection across the upper half (before:)
// and a faint glow along the bottom. The page shows through slightly.
const islandGlass = [
    'pointer-events-none absolute inset-0 -z-20 rounded-[inherit] backdrop-blur-xl backdrop-saturate-150',
    'bg-[linear-gradient(180deg,rgb(52_56_66/0.88),rgb(8_9_12/0.9)_46px)]',
    'shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_0_0_1px_rgb(255_255_255/0.14),inset_0_-10px_14px_-10px_rgb(255_255_255/0.3),0_12px_32px_-10px_rgb(0_0_0/0.55)]',
    'before:pointer-events-none before:absolute before:inset-x-1.5 before:top-[3px] before:h-[21px] before:rounded-[22px_22px_14px_14px] before:bg-gradient-to-b before:from-white/35 before:to-white/[0.04]',
].join(' ')

// The gap above the home page picture. Must match the top padding in HeroFrame.
const pictureTop = 'top-3 md:top-4'

/**
 * The tab the menu sits in at the top of the home page: page-coloured, cut into the
 * picture's top edge, with corners that curve out into it. It slides up when you scroll.
 */
function CutOutTab() {
    const curve =
        `absolute ${pictureTop} size-6 from-transparent from-[calc(1.5rem-0.5px)] to-zinc-50 to-[calc(1.5rem+0.5px)]`
    return (
        <motion.span
            aria-hidden="true"
            initial={false}
            exit={{ y: '-105%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.35, ease: easeCurve }}
            className="pointer-events-none absolute -inset-x-2 -bottom-1.5 -top-2 -z-30 rounded-b-[1.75rem] bg-zinc-50"
        >
            <span className={`${curve} -left-[23px] bg-radial-[circle_at_0%_100%]`} />
            <span className={`${curve} -right-[23px] bg-radial-[circle_at_100%_100%]`} />
        </motion.span>
    )
}

/** Marks the current page. It slides from link to link. */
function CurrentDot({ colour }: { colour: string }) {
    return (
        <motion.span
            layoutId="nav-dot"
            aria-hidden="true"
            transition={markerSpring}
            className={`absolute inset-x-0 bottom-[5px] mx-auto size-1 rounded-full transition-colors duration-300 ${colour}`}
        />
    )
}

const getActiveSectionForPath = (pathname: string) => {
    if (pathname.startsWith('/projects')) return 'projects'
    if (pathname.startsWith('/about')) return 'about'
    if (pathname.startsWith('/contact')) return 'contact'
    return 'home'
}

const setSectionIfChanged = (
    setActiveSection: (value: string | ((current: string) => string)) => void,
    sectionId: string,
) => {
    setActiveSection((current) => (current === sectionId ? current : sectionId))
}

// Keep global nav shortcuts from firing while visitors type.
const isEditableTarget = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false

    return (
        target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
    )
}

function NavbarMetaBadge() {
    const [formattedTime, setFormattedTime] = useState('--:-- --')
    useEffect(() => {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Barbados',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        })
        const updateTime = () => setFormattedTime(formatter.format(new Date()))
        updateTime()
        const interval = setInterval(updateTime, 1000)
        return () => clearInterval(interval)
    }, [])
    return (
        <p className="flex items-center gap-2 text-sm font-medium text-zinc-300">
            <Image
                src="/flag_bb.svg.png"
                alt=""
                width={18}
                height={12}
                className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover"
            />
            Barbados
            <time className="tabular-nums">{formattedTime}</time>
        </p>
    )
}

// The stronger layer reaches less far down, so the blur fades out smoothly.
// Keep this to two: each layer is redrawn every frame while the project videos play under it.
const blurLayers = [
    { blur: 2, solid: 45, end: 100 },
    { blur: 9, solid: 5, end: 65 },
]

/** Softens the page as it scrolls under the menu. */
function TopBlur({ isOverHero, isAtTop }: { isOverHero: boolean; isAtTop: boolean }) {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-28 md:h-32"
        >
            {/* At the top there is only sky behind the menu, and blurring it slows the moving scene. */}
            {!(isOverHero && isAtTop) && blurLayers.map(({ blur, solid, end }) => {
                const mask = `linear-gradient(to bottom, black ${solid}%, transparent ${end}%)`
                return (
                    <div
                        key={blur}
                        className="absolute inset-0"
                        style={{
                            backdropFilter: `blur(${blur}px)`,
                            WebkitBackdropFilter: `blur(${blur}px)`,
                            maskImage: mask,
                            WebkitMaskImage: mask,
                        }}
                    />
                )
            })}
            <div
                className={`absolute inset-0 bg-gradient-to-b from-zinc-50/90 via-zinc-50/45 via-50% to-transparent transition-opacity duration-300 ${isOverHero ? 'opacity-0' : 'opacity-100'}`}
            />
        </div>
    )
}
export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isPastHero, setIsPastHero] = useState(false)
    const [isAtTop, setIsAtTop] = useState(true)
    const [isScrollingDown, setIsScrollingDown] = useState(false)
    const [isHovered, setIsHovered] = useState(false)
    const [pointedAt, setPointedAt] = useState<string | null>(null)
    const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false)
    const turningPoint = useRef(0)
    const reduceMotion = useReducedMotion()
    const { scrollY } = useScroll()
    const pathname = usePathname()
    const [activeSection, setActiveSection] = useState(() => getActiveSectionForPath(pathname))
    const router = useRouter()
    // The home page picture is behind the menu, so the blur needs no light tint.
    const isOverHero = pathname === '/' && !isPastHero
    // At the top of the home page the menu is part of the picture's frame. Scrolling sets it afloat.
    const isDocked = pathname === '/' && isAtTop && !isMenuOpen
    const linkItems = navItems.filter((item) => item.id !== 'contact')
    const contactItem = navItems[navItems.length - 1]
    // Tucked in, the island shows only the current section. Contact has no link of its own to show.
    const isCompact =
        isScrollingDown && !isHovered && !hasKeyboardFocus && activeSection !== 'contact'
    const islandTransition = reduceMotion ? { duration: 0 } : islandSpring
    const menuLabel = isMenuOpen
        ? 'Menu'
        : (navItems.find((item) => item.id === activeSection)?.label ?? 'Menu')

    useMotionValueEvent(scrollY, 'change', (top) => {
        setIsAtTop(top < 8)

        // React only after 24px in one direction, so small jitters don't move the island.
        if (top < 120) {
            turningPoint.current = top
            setIsScrollingDown(false)
        } else if (isScrollingDown) {
            turningPoint.current = Math.max(turningPoint.current, top)
            if (turningPoint.current - top > 24) {
                turningPoint.current = top
                setIsScrollingDown(false)
            }
        } else {
            turningPoint.current = Math.min(turningPoint.current, top)
            if (top - turningPoint.current > 24) {
                turningPoint.current = top
                setIsScrollingDown(true)
            }
        }
    })

    const scrollToSection = (
        item: (typeof navItems)[number],
        behavior: ScrollBehavior = 'smooth',
    ) => {
        const sectionId = getSectionId(item)

        if (behavior === 'auto') {
            window.scrollTo({ top: getScrollTopForHash(`#${sectionId}`), behavior })
            return
        }

        scrollToHash(`#${sectionId}`)
    }

    useEffect(() => {
        if (pathname === '/') return

        setSectionIfChanged(setActiveSection, getActiveSectionForPath(pathname))
    }, [pathname])

    useEffect(() => {
        if (pathname !== '/') return

        const sectionIds = navItems.map(getSectionId)
        const sections = sectionIds
            .map((id) => document.getElementById(id))
            .filter((section): section is HTMLElement => Boolean(section))

        let animationFrame = 0

        const getActiveSectionFromScroll = () => {
            if (sections.length === 0) return 'home'

            const isDesktop = window.matchMedia('(min-width: 768px)').matches
            const activationOffset = isDesktop
                ? 140
                : Math.min(window.innerHeight * 0.36, 220)
            const scrollPosition = window.scrollY + activationOffset
            const pageBottom = window.scrollY + window.innerHeight
            const isAtPageBottom =
                pageBottom >= document.documentElement.scrollHeight - 2

            if (isAtPageBottom) {
                return getActiveSectionId(sections[sections.length - 1].id)
            }

            const activeSection =
                sections
                    .filter((section) => section.offsetTop <= scrollPosition)
                    .at(-1) || sections[0]

            return getActiveSectionId(activeSection.id)
        }

        const updateFromScroll = () => {
            animationFrame = 0
            setSectionIfChanged(setActiveSection, getActiveSectionFromScroll())
        }

        const requestUpdateFromScroll = () => {
            if (animationFrame) return
            animationFrame = window.requestAnimationFrame(updateFromScroll)
        }

        const updateFromHash = () => {
            const hash = window.location.hash.replace('#', '')

            if (sectionIds.includes(hash)) {
                setSectionIfChanged(setActiveSection, getActiveSectionId(hash))
                return
            }

            requestUpdateFromScroll()
        }

        updateFromHash()

        if (window.location.hash) {
            requestAnimationFrame(() => {
                const matchedItem = navItems.find(
                    (item) => getSectionId(item) === window.location.hash.replace('#', ''),
                )

                if (matchedItem) scrollToSection(matchedItem, 'auto')
            })
        }

        window.addEventListener('hashchange', updateFromHash)
        window.addEventListener('popstate', updateFromHash)
        window.addEventListener('resize', requestUpdateFromScroll)
        window.addEventListener('scroll', requestUpdateFromScroll, { passive: true })

        return () => {
            window.removeEventListener('hashchange', updateFromHash)
            window.removeEventListener('popstate', updateFromHash)
            window.removeEventListener('resize', requestUpdateFromScroll)
            window.removeEventListener('scroll', requestUpdateFromScroll)

            if (animationFrame) window.cancelAnimationFrame(animationFrame)
        }
    }, [pathname])
    useEffect(() => {
        const scene = document.querySelector('[data-hero-scene]')
        if (!scene) return

        // Watch a thin strip just under the bar, so the tint arrives before the picture ends.
        const observer = new IntersectionObserver(
            ([entry]) => setIsPastHero(!entry.isIntersecting),
            { rootMargin: '-64px 0px -90% 0px' },
        )
        observer.observe(scene)
        return () => observer.disconnect()
    }, [pathname])
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                isEditableTarget(event.target) ||
                event.altKey ||
                event.ctrlKey ||
                event.metaKey
            ) {
                return
            }

            const pressedKey = event.key?.toLowerCase?.()

            if (!pressedKey) return

            const matchedItem = navItems.find(
                (item) => item.keybind?.toLowerCase?.() === pressedKey,
            )
            if (matchedItem) {
                event.preventDefault()
                if (!hasSectionHere(matchedItem, pathname)) {
                    router.push(matchedItem.href)
                    return
                }
                const sectionId = getSectionId(matchedItem)
                window.history.pushState(null, '', `/#${sectionId}`)
                setActiveSection(matchedItem.id)
                scrollToSection(matchedItem)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [pathname, router])
    useEffect(() => {
        if (!isMenuOpen) return

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsMenuOpen(false)
        }
        const desktopQuery = window.matchMedia('(min-width: 768px)')
        const handleDesktopChange = (event: MediaQueryListEvent) => {
            if (event.matches) setIsMenuOpen(false)
        }

        window.addEventListener('keydown', handleKeyDown)
        desktopQuery.addEventListener('change', handleDesktopChange)
        // Stop the page scrolling behind the open menu.
        const root = document.documentElement
        const previousOverflow = root.style.overflow
        root.style.overflow = 'hidden'

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            desktopQuery.removeEventListener('change', handleDesktopChange)
            root.style.overflow = previousOverflow
        }
    }, [isMenuOpen])

    const handleNavClick = (
        event: MouseEvent<HTMLAnchorElement>,
        item: (typeof navItems)[number],
    ) => {
        setIsMenuOpen(false)

        // No such section on this page, so follow the link.
        if (!hasSectionHere(item, pathname)) return

        event.preventDefault()
        setActiveSection(item.id)

        const targetId = getSectionId(item)
        window.history.pushState(null, '', `/#${targetId}`)
        scrollToSection(item)
    }

    return (
        <MotionConfig reducedMotion="user">
            <TopBlur isOverHero={isOverHero} isAtTop={isAtTop} />

            {/* A dimmed page behind the open phone menu. Tapping it closes the menu. */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setIsMenuOpen(false)}
                        className="fixed inset-0 z-[95] bg-black/40 md:hidden"
                    />
                )}
            </AnimatePresence>

            <header className={`pointer-events-none fixed inset-x-0 z-[100] flex justify-center px-4 transition-[top] duration-300 motion-reduce:transition-none ${isDocked ? 'top-2' : 'top-3 md:top-4'}`}>
                {/* Desktop: one pill that tucks in while scrolling down. */}
                <nav
                    aria-label="Main"
                    onPointerEnter={() => setIsHovered(true)}
                    onPointerLeave={() => {
                        setIsHovered(false)
                        setPointedAt(null)
                    }}
                    onFocus={(event) => setHasKeyboardFocus(event.target.matches(':focus-visible'))}
                    onBlur={() => setHasKeyboardFocus(false)}
                    className={`pointer-events-auto relative isolate hidden items-center rounded-full p-1.5 transition-colors duration-300 md:flex ${isDocked ? 'text-zinc-950' : 'text-white'}`}
                >
                    <AnimatePresence initial={false}>{isDocked && <CutOutTab key="tab" />}</AnimatePresence>
                    <span className={`${islandGlass} transition-opacity duration-300 ${isDocked ? 'opacity-0' : 'opacity-100'}`} />
                    <ul className="flex items-center">
                        {linkItems.map((item) => {
                            const isActive = activeSection === item.id
                            const isTuckedAway = isCompact && !isActive
                            return (
                                <motion.li
                                    key={item.id}
                                    initial={false}
                                    animate={{
                                        width: isTuckedAway ? 0 : 'auto',
                                        opacity: isTuckedAway ? 0 : 1,
                                        // Clip only while tucked, so the dot and tile can glide between links.
                                        ...(isTuckedAway
                                            ? { overflow: 'hidden' }
                                            : { transitionEnd: { overflow: 'visible' } }),
                                    }}
                                    transition={islandTransition}
                                    onPointerEnter={() => setPointedAt(item.id)}
                                    className="relative"
                                >
                                    <AnimatePresence>
                                        {pointedAt === item.id && (
                                            <motion.span
                                                layoutId="nav-tile"
                                                aria-hidden="true"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={markerSpring}
                                                className={`absolute inset-0 -z-10 rounded-full ${isDocked ? 'bg-zinc-950/[0.07]' : 'bg-white/[0.14]'}`}
                                            />
                                        )}
                                    </AnimatePresence>
                                    <Link
                                        href={item.href}
                                        aria-current={isActive ? 'true' : undefined}
                                        aria-keyshortcuts={item.keybind}
                                        onClick={(event) => handleNavClick(event, item)}
                                        className={`flex h-11 w-max items-center rounded-full px-[1.125rem] text-[15px] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 ${isDocked ? 'focus-visible:outline-[#0a78ad]' : 'focus-visible:outline-sky-300'}`}
                                    >
                                        {item.label}
                                        {isActive && (
                                            <CurrentDot colour={isDocked ? 'bg-[#0a78ad]' : 'bg-sky-300'} />
                                        )}
                                    </Link>
                                </motion.li>
                            )
                        })}
                    </ul>
                    <TalkButton
                        href={contactItem.href}
                        keyShortcut={contactItem.keybind}
                        onClick={(event) => handleNavClick(event, contactItem)}
                        isCurrent={activeSection === 'contact'}
                        className="ml-1.5"
                    >
                        {contactItem.label}
                        {activeSection === 'contact' && <CurrentDot colour="bg-white" />}
                    </TalkButton>
                </nav>

                {/* Phone: a small pill that grows into the menu. */}
                <motion.div
                    initial={false}
                    animate={{
                        width: isMenuOpen ? '100%' : '9.5rem',
                        borderRadius: isMenuOpen ? 30 : 24,
                    }}
                    transition={islandTransition}
                    onBlur={(event) => {
                        // Close once keyboard focus moves on to the page behind.
                        const next = event.relatedTarget
                        if (next && !event.currentTarget.contains(next)) setIsMenuOpen(false)
                    }}
                    className={`pointer-events-auto relative isolate max-w-sm transition-colors duration-300 md:hidden ${isDocked ? 'text-zinc-950' : 'text-white'}`}
                >
                    <AnimatePresence initial={false}>{isDocked && <CutOutTab key="tab" />}</AnimatePresence>
                    <span className={`${islandGlass} transition-opacity duration-300 ${isDocked ? 'opacity-0' : 'opacity-100'}`} />
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((open) => !open)}
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-menu"
                        aria-label={`${menuLabel}, ${isMenuOpen ? 'close' : 'open'} menu`}
                        className="flex h-12 w-full items-center justify-between rounded-[inherit] px-5 text-[15px] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-300"
                    >
                        {menuLabel}
                        {/* Two lines that cross into an X. */}
                        <span aria-hidden="true" className="relative block h-2 w-[18px]">
                            <span
                                className={`absolute inset-x-0 top-0 h-0.5 rounded-full bg-current transition-transform duration-300 motion-reduce:transition-none ${isMenuOpen ? 'translate-y-[3px] rotate-45' : ''}`}
                            />
                            <span
                                className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-current transition-transform duration-300 motion-reduce:transition-none ${isMenuOpen ? '-translate-y-[3px] -rotate-45' : ''}`}
                            />
                        </span>
                    </button>

                    <AnimatePresence initial={false}>
                        {isMenuOpen && (
                            <motion.nav
                                id="mobile-menu"
                                aria-label="Main"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={islandTransition}
                                className="max-h-[calc(100svh-5.5rem)] overflow-y-auto overflow-x-hidden overscroll-contain"
                            >
                                <div className="px-5 pb-5 pt-2">
                                    <ul>
                                        {linkItems.map((item) => {
                                            const isActive = activeSection === item.id
                                            return (
                                                <li key={item.id}>
                                                    <Link
                                                        href={item.href}
                                                        aria-current={isActive ? 'true' : undefined}
                                                        onClick={(event) => handleNavClick(event, item)}
                                                        className="flex items-center gap-3 whitespace-nowrap rounded-lg py-2.5 text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] focus-visible:outline-2 focus-visible:outline-sky-300"
                                                    >
                                                        {item.label}
                                                        {isActive && (
                                                            <span aria-hidden="true" className="size-1.5 rounded-full bg-sky-300" />
                                                        )}
                                                    </Link>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                    <div className="mt-5 flex items-center justify-between gap-4 whitespace-nowrap">
                                        <NavbarMetaBadge />
                                        <TalkButton
                                            href={contactItem.href}
                                            isCurrent={activeSection === 'contact'}
                                            onClick={(event) => handleNavClick(event, contactItem)}
                                        >
                                            {contactItem.label}
                                        </TalkButton>
                                    </div>
                                </div>
                            </motion.nav>
                        )}
                    </AnimatePresence>
                </motion.div>
            </header>
        </MotionConfig>
    )
}
