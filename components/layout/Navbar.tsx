"use client"
import { useEffect, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
    Home,
    User,
    FolderKanban,
    Mail,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { scrollToHash } from '@/lib/smooth-scroll'
const navItems = [
    {
        id: 'home',
        label: 'Home',
        icon: Home,
        keybind: 'H',
        href: '/#home',
    },
    {
        id: 'about',
        label: 'About',
        icon: User,
        keybind: 'A',
        href: '/#about',
    },
    {
        id: 'projects',
        label: 'Projects',
        icon: FolderKanban,
        keybind: 'P',
        href: '/#featured-projects',
    },
    {
        id: 'contact',
        label: 'Contact',
        icon: Mail,
        keybind: 'C',
        href: '/#contact',
    },
]
const getSectionId = (item: (typeof navItems)[number]) =>
    item.href.split('#')[1] || item.id

const getActiveSectionId = (sectionId: string) =>
    sectionId === 'featured-projects' ? 'projects' : sectionId

const selectionSpring = {
    type: 'spring' as const,
    stiffness: 500,
    damping: 42,
    mass: 0.75,
}

const iconSpring = {
    type: 'spring' as const,
    stiffness: 620,
    damping: 34,
    mass: 0.55,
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
            month: 'short',
            day: 'numeric',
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
        <div
            aria-label={`Location Barbados and local time ${formattedTime}`}
            className="flex h-full min-w-0 items-center justify-center gap-1.5 whitespace-nowrap text-xs font-medium text-zinc-950/65"
        >
            <Image
                src="/flag_bb.svg.png"
                alt=""
                width={18}
                height={12}
                className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover"
            />
            <span className="font-medium text-zinc-950/75">Barbados</span>
            <span className="font-bold text-zinc-950/20">{'//'}</span>
            <time className="tabular-nums text-zinc-950/60">{formattedTime}</time>
        </div>
    )
}
export default function Navbar() {
    const [activeSection, setActiveSection] = useState('home')
    const [hoveredSection, setHoveredSection] = useState<string | null>(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const pathname = usePathname()
    const highlightedSection = hoveredSection || activeSection
    const desktopNavItems = navItems
    const scrollToSection = (
        item: (typeof navItems)[number],
        behavior: ScrollBehavior = 'smooth',
    ) => {
        const sectionId = getSectionId(item)

        if (behavior === 'auto') {
            if (item.id === 'home') {
                window.scrollTo({ top: 0, behavior })
                return
            }

            const target = document.getElementById(sectionId)

            if (!target) return

            const navOffset = window.matchMedia('(min-width: 768px)').matches ? 72 : 68
            const targetTop =
                target.getBoundingClientRect().top + window.scrollY - navOffset

            window.scrollTo({
                top: Math.max(0, targetTop),
                behavior,
            })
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
                ? 88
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
                const sectionId = getSectionId(matchedItem)
                window.history.pushState(null, '', `/#${sectionId}`)
                setActiveSection(matchedItem.id)
                scrollToSection(matchedItem)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])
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

        if (pathname !== '/') {
            setActiveSection(item.id)
            return
        }

        event.preventDefault()
        setActiveSection(item.id)

        const targetId = getSectionId(item)
        window.history.pushState(null, '', `/#${targetId}`)
        scrollToSection(item)
    }
    return (
        <>
            {/* Desktop Navbar */}
            <div className="fixed left-5 right-5 top-0 z-[100] hidden border-b border-dashed border-zinc-950/10 bg-zinc-50 md:block">
                <div className="px-3">
                <nav className="page-container flex h-16 items-stretch">
                    {/* Brand */}
                    <div className="flex items-center justify-center border-r border-dashed border-zinc-950/10 pr-3 lg:pr-5 xl:pr-8">
                        <Link
                            href="/#home"
                            onClick={(event) => handleNavClick(event, navItems[0])}
                            className="group/brand flex min-w-0 items-center gap-3 text-zinc-950 transition-colors hover:text-zinc-950/85"
                        >
                            <Image
                                src="/icon-gif.gif"
                                alt="Lamar logo"
                                width={36}
                                height={36}
                                unoptimized
                                className="h-9 w-9 shrink-0 rounded-lg"
                            />
                        </Link>
                    </div>

                    {/* Links */}
                    <div className="flex h-full min-w-0 flex-1 items-center justify-center gap-8 px-2 lg:gap-4 lg:px-5 xl:gap-7 xl:px-8">
                        {desktopNavItems.map((item) => {
                            const Icon = item.icon
                            const isActive = activeSection === item.id
                            const isHighlighted = highlightedSection === item.id
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    onClick={(event) => handleNavClick(event, item)}
                                    onMouseEnter={() => setHoveredSection(item.id)}
                                    onMouseLeave={() => setHoveredSection(null)}
                                    className={`group relative flex h-full min-w-0 items-center gap-1.5 px-2 text-[13px] font-medium transition-colors duration-200 lg:gap-2 xl:text-sm ${isHighlighted ? 'text-zinc-950' : 'text-zinc-950/55 hover:text-zinc-950/90'}`}
                                >
                                    {isHighlighted && (
                                        <motion.span
                                            layoutId="desktop-nav-highlight"
                                            className="absolute inset-x-0 inset-y-3 rounded-3xl border border-zinc-950/10 bg-zinc-950/[0.03]"
                                            transition={selectionSpring}
                                        />
                                    )}
                                    <motion.span
                                        className="relative z-10 flex shrink-0"
                                        whileTap={{ scale: 0.94 }}
                                        transition={iconSpring}
                                    >
                                        <Icon
                                            size={16}
                                            className={`transition-colors duration-200 ${isActive ? 'text-emerald-600' : 'text-zinc-950/40 group-hover:text-zinc-950/70'}`}
                                        />
                                    </motion.span>
                                    <span className="relative z-10 truncate">{item.label}</span>
                                    <kbd
                                        className={`relative z-10 hidden h-6 min-w-[24px] items-center justify-center rounded-full border p-1 font-sans text-[11px] font-semibold leading-none transition-colors lg:inline-flex ${isActive ? 'border-emerald-500/30 bg-emerald-400/10 text-emerald-600' : 'border-zinc-950/10 bg-zinc-950/[0.04] text-zinc-950/35 group-hover:text-zinc-950/55'}`}
                                    >
                                        {item.keybind}
                                    </kbd>
                                </Link>
                            )
                        })}
                    </div>

                    {/* Meta Badge */}
                    <div className="hidden min-w-0 items-center justify-center border-l border-dashed border-zinc-950/10 px-5 xl:flex xl:px-8">
                        <NavbarMetaBadge />
                    </div>

                </nav>
                </div>
            </div>

            {/* Mobile Top Bar */}
            <div className="fixed left-5 right-5 top-0 z-[100] md:hidden">
                <div className="relative flex h-14 items-center justify-between border-b border-dashed border-zinc-950/10 bg-zinc-50 px-3">
                    <Link
                        href="/#home"
                        onClick={(event) => handleNavClick(event, navItems[0])}
                        aria-label="Home"
                        className="flex items-center"
                    >
                        <Image
                            src="/icon-gif.gif"
                            alt="Lamar logo"
                            width={32}
                            height={32}
                            unoptimized
                            className="h-8 w-8 shrink-0 rounded-lg"
                        />
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((open) => !open)}
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-menu"
                        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                        className="relative -mr-2 flex h-10 w-10 items-center justify-center rounded-full text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20"
                    >
                        {/* Menu icon (long line over a shorter right-aligned one); swaps to a matching X when open. */}
                        <AnimatePresence initial={false} mode="wait">
                            <motion.svg
                                key={isMenuOpen ? 'close' : 'menu'}
                                aria-hidden="true"
                                width={24}
                                height={24}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ opacity: 0, rotate: isMenuOpen ? -45 : 45 }}
                                animate={{ opacity: 1, rotate: 0 }}
                                exit={{ opacity: 0, rotate: isMenuOpen ? 45 : -45 }}
                                transition={{ duration: 0.15 }}
                            >
                                <path d={isMenuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 9h16M10 15h10'} />
                            </motion.svg>
                        </AnimatePresence>
                    </button>
                </div>

            </div>

            {/* Mobile menu: full-height sheet under the top bar */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.nav
                        id="mobile-menu"
                        aria-label="Mobile navigation"
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-x-5 bottom-0 top-14 z-[99] flex flex-col overflow-y-auto overscroll-contain bg-zinc-50 px-3 pb-8 pt-6 md:hidden"
                    >
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                            Menu
                        </p>

                        <ul className="mt-4 border-t border-zinc-950/10">
                            {navItems.map((item, index) => {
                                const isActive = activeSection === item.id

                                return (
                                    <motion.li
                                        key={item.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            duration: 0.3,
                                            delay: 0.04 + index * 0.04,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                        className="border-b border-zinc-950/10"
                                    >
                                        <Link
                                            href={item.href}
                                            aria-current={isActive ? 'page' : undefined}
                                            onClick={(event) => handleNavClick(event, item)}
                                            className="flex items-baseline gap-4 py-5"
                                        >
                                            <span
                                                className={`w-6 text-xs font-semibold tabular-nums ${isActive ? 'text-emerald-600' : 'text-zinc-400'}`}
                                            >
                                                {(index + 1).toString().padStart(2, '0')}
                                            </span>
                                            <span
                                                className={`text-[2rem] font-semibold leading-none tracking-[-0.03em] ${isActive ? 'text-zinc-950' : 'text-zinc-950/45'}`}
                                            >
                                                {item.label}
                                            </span>
                                        </Link>
                                    </motion.li>
                                )
                            })}
                        </ul>

                        <div className="mt-auto pt-10">
                            <Link
                                href="/#contact"
                                onClick={(event) => handleNavClick(event, navItems[3])}
                                className="flex h-12 items-center justify-center rounded-full bg-zinc-950 text-sm font-semibold text-white"
                            >
                                Let&apos;s talk
                            </Link>
                            <div className="mt-5 flex justify-center">
                                <NavbarMetaBadge />
                            </div>
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </>
    )
}
