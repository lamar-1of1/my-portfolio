export interface ProjectCredit {
  name: string
  url?: string
}

export interface ProjectItem {
  id: number
  slug: string
  tag: string
  /** Shown beside the name. Empty hides it. */
  projectStatus: string
  title: string
  subtitle: string
  image: string
  video?: string
  year: string
  client: string
  role: string
  industry: string
  timeline: string
  /** Named as in tool-logos.ts, which has their logos. */
  techStack: string[]
  overview: string
  myRole: string
  problems: string
  solutions: string
  outcome: string
  credits?: ProjectCredit[]
  /** The studio that built it, named on its page in place of the people it was made with. */
  builtBy?: ProjectCredit
  /** Leave out to hide the "View website" button. */
  liveUrl?: string
  /** Hidden projects stay in this file but are not shown anywhere on the site. */
  hidden?: boolean
}

const allProjects: ProjectItem[] = [
  {
    id: 1,
    slug: 'st-joseph-unveiling-our-legacy',
    tag: 'Community',
    projectStatus: 'Paused',
    year: '2026',
    client: 'District Emergency Organisation (DEO)',
    role: 'Web Coordinator & Coder',
    industry: 'Disaster Preparedness, Community Engagement, Cultural Preservation & Education',
    timeline: '22 weeks',
    title: 'St. Joseph: Unveiling Our Legacy',
    subtitle:
      '"Unveiling Our Legacy" is a community initiative led by the St. Joseph District Emergency Organisation (DEO).',
    image:
      'https://i.postimg.cc/C5mPcMwV/Screenshot-2026-06-16-224104.png',
    video: 'https://api-f.streamable.com/api/v1/videos/fs0u3o/mp4',
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Supabase', 'Google Auth', 'Mapbox', 'Resend', 'Vercel', 'AWS', 'Bunny.net'],
    overview:
      '"Unveiling Our Legacy" is a community initiative led by the St. Joseph District Emergency Organisation (DEO). We have mapped key landmarks across the parish, from the Parris Hill Mural to historic churches and natural wonders. ',
    myRole:
      'Web Design Coordinator and Coder. The communication of information to the client, in a non-technical way abstracting from all code and technology as well as overseeing user experience, scheduling meetings and managing the day-to-day operations of the website.',
    problems:
      'Performance degradation of the Virtual Map, especially on lower-end devices. Initially hard-coded the unique IDs of certain murals/sites which made it less manageable amongst the huge cluster of code in the file.',
    solutions:
      'For the improvement of performance of the Virtual Map, I used Supabase to create a database of the murals and sites, and then fetched the data from the database to populate the map. This way, we can easily manage the data without having to hard-code it into the codebase.',
    outcome:
      'The project is still in progress, but the majority of the website is live and the map is functional. We continue to receive positive feedback from the community and other stakeholders, and I am excited to continue working on this project.',
    liveUrl: 'https://st-joseph-legacy-project-three.vercel.app/',
    credits: [
      {
        name: 'Shaquon',
        url: 'https://www.shaquonhamilton.com',
      },
    ],
  },
  {
    id: 2,
    slug: 'designing-teams-for-modern-growth',
    hidden: true,
    tag: 'Strategy',
    projectStatus: 'New',
    year: '2025',
    client: 'Growth Studio',
    role: 'UX direction, design system',
    industry: 'Team operations',
    timeline: '6 weeks',
    title: 'Designing teams for modern growth',
    subtitle:
      'How structure and collaboration fuel performance in high-growth organizations. Rethinking the modern workspace.',
    image:
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?q=80&w=2671&auto=format&fit=crop',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Figma'],
    overview:
      'A responsive product story for a team operations concept built around clarity, collaboration, and modern growth. The project translates abstract organizational ideas into a practical, scannable web experience.',
    myRole:
      'I defined the section structure, designed reusable content patterns, established the interface rhythm, and prepared the experience for handoff across desktop and mobile.',
    problems:
      'The content needed to explain complex team systems without feeling corporate or heavy. The key challenge was balancing credibility, warmth, and enough detail for decision-makers.',
    solutions:
      'I introduced modular sections, concise supporting copy, prominent trust cues, and a restrained visual system that keeps the page readable while still feeling distinct.',
    outcome:
      'The final page gives the concept a clearer product shape, improves scanability, and creates a more confident foundation for future service pages.',
    liveUrl: '/projects/designing-teams-for-modern-growth',
  },
  {
    id: 3,
    slug: 'taste-barbados',
    tag: 'Cuisine',
    projectStatus: 'Completed',
    year: '2026',
    client: 'N/A',
    role: 'Co-founder, product design & code',
    industry: 'Food & Drink, Restaurants, Tourism & Travel, Hospitality, Local Business, Community, Small Business, Marketplace / Directory, Caribbean, Barbados',
    timeline: '13 weeks',
    title: 'Taste Barbados',
    subtitle:
      'Finding your next favourite food spot in Barbados, all in one place.',
    image: '/assets/taste-barbados-poster.jpg',
    video: '/assets/taste-barbados-cover.mp4',
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'shadcn/ui', 'Motion', 'GSAP', 'Mapbox', 'Supabase', 'Resend', 'OpenAI', 'Vercel', 'Claude Code'],
    overview:
      'Taste Barbados is a food discovery site for Barbados founded by Lamar Cox (myself) and Shaquon. It brings together restaurants, bakeries, food trucks, rum shops, cafés, caterers and roadside stalls, so locals and visitors can find somewhere good to eat without digging through scattered social media pages. People can browse spots on a map, filter by what they’re craving, save favourites, and ask an AI assistant for recommendations. Business owners can apply to list their spot and manage it themselves.',
    myRole:
      'Full-stack developer, product designer and marketing designer. Holistically, I assisted in the brand and visual identity, product and UX design, information design, responsive layout, and front-end and back-end development. I also assisted with designing the launch marketing and social media launch graphics.',
    problems:
      'Food information in Barbados is spread across Instagram and Facebook pages, word of mouth and outdated listings, so many great local spots are hard to find, especially small vendors with no website. The product had to feel warm and local rather than like a generic directory. It had to be simple enough for anyone to use on a phone, and still give business owners a trustworthy way to get listed and keep their details up to date.',
    solutions:
      'Shaquon and I built an Explore experience with a map, search and quick filters. Each food spot opens in a pop-out panel showing its menu, photos, directions and ratings, so people get what they need without leaving the page. Visitors can save spots and get recommendations from an AI chat. For owners, we designed a sign-up and review process and a self-serve admin area, with a free tier and an optional Premium tier. A consistent visual system ties it all together, with a food-doodle pattern, a sky blue and gold palette and the coconut drink logo. It carries across the site, emails and shared link previews.',
    outcome:
      'Taste Barbados gives the island’s food scene one welcoming home, where people can discover local favourites and small businesses can be found. The platform is built and launching publicly, with a launch campaign across social media. Next we’ll grow the number of listed food spots and refine the experience based on how people use it.',
    liveUrl: 'https://tastebarbados.app/',
    builtBy: {
      name: 'WUNA Studios',
      url: 'https://wunastudio.com',
    },
  },
  {
    id: 4,
    slug: 'the-future-of-client-relationships',
    hidden: true,
    tag: 'Brand',
    projectStatus: 'In Progress',
    year: '2024',
    client: 'Harbor CX',
    role: 'Frontend development, content strategy',
    industry: 'Client experience',
    timeline: '5 weeks',
    title: 'The future of client relationships',
    subtitle:
      'Building lasting trust and loyalty in an increasingly digital-first world. The human element in automated systems.',
    image:
      'https://images.unsplash.com/photo-1502809737437-1d85c70dd2ca?q=80&w=2670&auto=format&fit=crop',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    overview:
      'A client-facing web flow for a customer experience concept centered on trust, speed, and human connection. The page presents relationship-building as a clear product value rather than a soft brand claim.',
    myRole:
      'I designed the flow, refined the copy hierarchy, built the responsive UI, and tuned the interaction moments for a more direct browsing experience.',
    problems:
      'The original concept had several strong messages, but they lacked a clear order. The experience needed to feel premium while keeping conversion paths visible.',
    solutions:
      'I reorganized the narrative around trust signals, benefit-led sections, and cleaner action areas, then built the page with lightweight motion and tighter responsive behavior.',
    outcome:
      'The final direction gives the project a more persuasive structure and makes it easier for visitors to understand the value of the client relationship offer.',
    liveUrl: '/projects/the-future-of-client-relationships',
  },
  {
    id: 5,
    slug: 'sustainable-consulting-for-lasting-impact',
    hidden: true,
    tag: 'Sustainability',
    projectStatus: 'In Progress',
    year: '2023',
    client: 'Evergreen Works',
    role: 'UX design, frontend support',
    industry: 'Sustainability',
    timeline: '7 weeks',
    title: 'Sustainable consulting for lasting impact',
    subtitle:
      'Integrating ESG principles into core business strategies for long-term success and environmental stewardship.',
    image:
      'https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?q=80&w=2670&auto=format&fit=crop',
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    overview:
      'A sustainability-focused service page built to turn ESG priorities into a practical business story. The experience balances environmental credibility with clear commercial value.',
    myRole:
      'I structured the page, designed the responsive sections, and translated broad sustainability goals into concise interface content.',
    problems:
      'The subject matter risked feeling vague and generic. The page needed clearer proof, sharper language, and a stronger sense of action.',
    solutions:
      'I organized the content around outcomes, added focused detail blocks, and used a calm visual system that supports trust without becoming overly decorative.',
    outcome:
      'The result gives the sustainability offer a clearer voice and makes the impact story easier to understand across devices.',
    liveUrl: '/projects/sustainable-consulting-for-lasting-impact',
  },
  {
    id: 6,
    slug: 'navigating-change-with-strategic-foresight',
    hidden: true,
    tag: 'Analytics',
    projectStatus: 'In Progress',
    year: '2023',
    client: 'Futureline Group',
    role: 'Interface design, frontend development',
    industry: 'Market intelligence',
    timeline: '9 weeks',
    title: 'Navigating change with strategic foresight',
    subtitle:
      'Anticipating market trends to stay ahead of the curve and drive innovation in competitive landscapes.',
    image:
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=2670&auto=format&fit=crop',
    techStack: ['React', 'TypeScript', 'Framer Motion', 'Tailwind CSS'],
    overview:
      'A strategic foresight project page designed to help visitors understand change signals, planning frameworks, and the value of anticipating market shifts before they become urgent.',
    myRole:
      'I designed the information flow, built the responsive frontend, and created visual patterns that make future-facing content feel grounded and actionable.',
    problems:
      'The concept involved a lot of abstract language. Visitors needed quicker orientation, clearer takeaways, and a more confident visual rhythm.',
    solutions:
      'I broke the story into plain-language sections, paired insights with concise evidence, and used restrained motion to guide attention through the page.',
    outcome:
      'The final page makes the foresight offer easier to evaluate and gives the project a stronger editorial presence.',
    liveUrl: '/projects/navigating-change-with-strategic-foresight',
  },
  // Only what Wuna's own site and code say. Its story is in stories.ts, so the longer fields here are empty.
  {
    id: 7,
    slug: 'wuna',
    tag: 'Studio',
    projectStatus: 'In Progress',
    year: '2026',
    client: '',
    role: 'Co-founder, product design & code',
    industry: '',
    timeline: '3 weeks',
    title: 'Wuna',
    subtitle: 'A Barbados studio that builds websites, apps and prototypes.',
    image: '/assets/links/wuna.jpg',
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'WebGL', 'Vite', 'Node.js', 'Python', 'OpenAI', 'Resend', 'Vercel', 'GitHub', 'Claude Code'],
    overview: '',
    myRole: '',
    problems: '',
    solutions: '',
    outcome: '',
    liveUrl: 'https://wunastudio.com/',
    credits: [
      {
        name: 'Shaquon',
        url: 'https://www.shaquonhamilton.com',
      },
    ],
  },
  // From the salon's live site, bzarabeauty.com, and the commits in its repo. Its story is in stories.ts, so the longer fields here are empty.
  // To confirm with Lamar: the role wording, and the timeline (commits run from Dec 13 to Dec 30, 2026).
  {
    id: 8,
    slug: 'bzarabeauty',
    tag: 'Beauty',
    projectStatus: 'Completed',
    year: '2026',
    client: 'bzarabeauty',
    role: 'Product design & code',
    industry: 'Beauty, Hair Salon, Appointments & Booking, Small Business, Barbados',
    timeline: '3 weeks',
    title: 'bzarabeauty',
    subtitle: 'Booking for a hair salon on Tudor Street in Bridgetown.',
    image: '/assets/links/bzarabeauty.jpg',
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Supabase', 'Vercel', 'GitHub'],
    overview: '',
    myRole: '',
    problems: '',
    solutions: '',
    outcome: '',
    liveUrl: 'https://bzarabeauty.com/',
    builtBy: {
      name: 'WUNA Studios',
      url: 'https://wunastudio.com',
    },
  },
]

export const cardData: ProjectItem[] = allProjects.filter((project) => !project.hidden)

export function getProjectBySlug(slug: string) {
  return cardData.find((project) => project.slug === slug)
}

export function getOtherProjects(slug: string, limit = 2) {
  return cardData.filter((project) => project.slug !== slug).slice(0, limit)
}
