/* ─────────────────────────────────────────────────────────────
   Everything personal on the site lives in this one file.
   Edit the text below; nothing else needs to change. (SEO tags, terminal, search and the no-JS
   resume are all generated from here too.)
   ───────────────────────────────────────────────────────────── */

export type Links = { live?: string; github?: string }
export type CaseStudy = {
  slug: string
  name: string
  kind: string
  role: string
  year: string
  tagline: string
  cover?: string // e.g. '/projects/my-app.webp' (put the file in public/projects)
  metrics: { value: string; label: string }[]
  tech: string[]
  story: { context?: string; built: string; result?: string }
  links?: Links
}
export type Job = CaseStudy & { summary: string; bullets: string[] }

export const site = {
  url: 'https://angoti.ir/',
  name: 'Ali Angoti',
  wordmark: 'ali',
  handle: 'ali', // terminal prompt: ali@portfolio
  title: 'Software Engineer',
  stack: ['Python', 'FastAPI', 'Laravel', 'PostgreSQL', 'Docker'],
  avatar: '/avatar.webp',
  resume: '/resume.pdf',
  bio: 'Software developer with 6+ years in production environments, specializing in system and software design. Proficient in Python design patterns, delivering scalable and efficient solutions with a strong focus on quality and reliability. Most recently built backend services for national-scale mapping projects at MapIR; before that, led the back-end team of the Persian writing assistant Paknevis.',
  highlights: ['6+ years in production', 'Backend & system design', 'Geospatial services', "Master's in Software Engineering"],
  email: 'alimohammad0816@gmail.com',
  github: 'https://github.com/alimohammad0816',
  // Leave a link empty and it disappears from the dock and the hire tab.
  linkedin: 'https://www.linkedin.com/in/ali-angoti-173b61415',
  x: '',
  // POST endpoint for the contact form (Formspree, your own API…).
  // Left empty, the form opens the visitor's mail app instead.
  formEndpoint: '',
}

export const availability = {
  open: true, // false hides every "available" badge
  headline: 'Currently available for new projects',
  note: 'Backend development, system design and geospatial services.',
  meta: ['GMT+3:30 · Tehran'],
}

export const services = [
  { title: 'Backend & APIs', text: 'Python (FastAPI, Django, Flask) and PHP (Laravel) services with PostgreSQL, MongoDB, Redis and RabbitMQ.' },
  { title: 'Geospatial systems', text: 'Spatial data services with PostGIS, Oracle Spatial, GeoAlchemy, Shapely, PyProj and GDAL.' },
  { title: 'Bots & integrations', text: 'Telegram bots and mini apps, payment and wallet providers, webhooks and WebSocket connections.' },
]

export const jobs: Job[] = [
  {
    slug: 'mapir', name: 'MapIR', kind: 'work', role: 'Backend Developer', year: '2024 — 2026',
    tagline: 'Geospatial infrastructure and national-scale mapping services',
    summary: 'MapIR and MyMap: geospatial platforms providing core map infrastructure and spatial data services.',
    bullets: [
      'Developed and maintained backend services in Python (FastAPI) and PHP (Laravel) for high-performance geospatial and data-driven applications.',
      'Implemented GeoAlchemy extensions to support advanced Oracle Spatial functions.',
      'Built a file manager service with nested directories, secure temporary sharing links and one-time download links.',
      'Developed several quick-win microservices in C# and ASP.NET Core for the Cadastre project.',
      'Managed, debugged and resolved critical production incidents.',
    ],
    metrics: [],
    story: {
      context: 'MapIR works on large-scale national projects, including GNAF (post.ir) and Cadastre (ssaa.ir).',
      built: 'Backend services in FastAPI and Laravel, GeoAlchemy extensions for Oracle Spatial, a file manager service, and C# microservices for Cadastre. Spatial operations such as coordinate transformations use Shapely, PyProj and GDAL. Also worked with the R&D team on product requirements and technical feasibility.',
    },
    tech: ['Python', 'FastAPI', 'PHP', 'Laravel', 'Oracle Spatial', 'GeoAlchemy', 'GDAL', 'C#', 'ASP.NET Core'],
  },
  {
    slug: 'paknevis', name: 'Paknevis (CRCIS)', kind: 'work', role: 'Backend Developer', year: '2023 — 2024',
    tagline: 'Persian writing assistant', summary: 'Persian writing assistant that standardizes text and corrects spelling mistakes.',
    bullets: [
      'Maintained the project as head of the back-end team.',
      'Refactored and rewrote old code to improve performance and accuracy.',
      'Built a Persian number recommender with 95% accuracy that detects numbers by their place in the text, including in mathematical formulas.',
      'Wrote Persian text utilities: normalizer, tokenizer, text unifier, language detector and bigram generator.',
      'Developed a web crawler that collects comments from news agencies and tech news sites.',
    ],
    metrics: [{ value: '95%', label: 'number recommender accuracy' }],
    story: {
      context: 'Paknevis helps people follow the principles of correct writing and produce clearer, more readable Persian text.',
      built: 'A number recommender that suggests the standard Persian characters, a set of Persian text utilities, and a crawler for comments from news sites.',
      result: 'The number recommender reaches 95% accuracy, including numbers inside mathematical formulas.',
    },
    tech: ['Python', 'Scrapy', 'NLP', 'Refactoring'],
    links: { live: 'https://paknevis.ir/' },
  },
  {
    slug: 'ishan', name: 'Ishan', kind: 'work', role: 'Backend Developer', year: '2020 — 2023',
    tagline: 'Educational LMS', summary: 'Learning systems for educational institutions, schools and universities.',
    bullets: [
      'Made different sections of the application dynamic, so each customer could personalize it.',
      'Developed course access logic based on quiz, weekly and last-episode locks.',
      'Handled complex database queries with MongoDB aggregation.',
      'Built a resumable upload system on the TUS protocol.',
      'Added dynamic pricing packages, giving one course several pricing options.',
    ],
    metrics: [],
    story: {
      context: 'Ishan designs and produces educational systems, applications and content for institutions, schools and universities.',
      built: 'Course locks, resumable uploads over HTTP with the TUS protocol, dynamic pricing packages, and MongoDB aggregation queries.',
    },
    tech: ['MongoDB', 'TUS', 'REST'],
  },
]

export const education = [
  { degree: "Master's, Software Engineering", place: 'Tehran, Iran', year: '2023 — 2026' },
  { degree: "Bachelor's, Information Technology", place: 'Tehran, Iran', year: '2019 — 2023' },
]

/** The first `featuredCount` projects get the large cards. */
export const featuredCount = 2
export const projects: CaseStudy[] = [
  {
    slug: 'wallex', name: 'Wallex Mini App', kind: 'mini app', role: 'Full-stack', year: '2024 — 2025',
    tagline: 'A Telegram Mini App for a cryptocurrency exchange’s airdrop campaign',
    metrics: [],
    story: {
      context: 'The exchange’s airdrop campaign needed a place where users could complete tasks and earn reward points, inside Telegram.',
      built: 'The full stack: scalable APIs in Python (FastAPI) and a Next.js frontend with Material UI, with business logic for task tracking, point allocation and user engagement.',
      result: 'A smooth, responsive experience inside the Telegram environment.',
    },
    tech: ['Python', 'FastAPI', 'Next.js', 'Material UI', 'Telegram'],
  },
  {
    slug: 'ahoora-exchange', name: 'AhooraFinance Exchange', kind: 'fintech', role: 'Backend developer, remote', year: '2022 — 2023',
    tagline: 'Online digital currency exchange with deposit, payment and conversion services',
    metrics: [{ value: '70,000+', label: 'orders in two months' }],
    story: {
      built: 'A Redis cache for large and frequently repeated requests, and Celery workers that keep each order’s status in step with its transaction on the currency network.',
      result: 'More than 70,000 successful orders in two months.',
    },
    tech: ['Python', 'Redis', 'Celery'],
  },
  {
    slug: 'wallet-manager', name: 'Wallet Manager', kind: 'fintech', role: 'Backend developer, remote', year: '2022 — 2023',
    tagline: 'One crypto wallet service on top of Binance and OKX',
    metrics: [{ value: '2', label: 'wallet providers' }],
    story: {
      context: 'Built at AhooraFinance: one integration that wraps several major providers.',
      built: 'Dynamic provider selection by status and reliability, wallet addresses created and reserved to confirm deposits, webhook and WebSocket handling for active transactions, and a local wallet for each user’s balance and transactions.',
    },
    tech: ['Python', 'WebSocket', 'Webhooks', 'Binance', 'OKX'],
  },
  {
    slug: 'movienext', name: 'MovieNext', kind: 'telegram bot', role: 'Python developer, remote', year: '2022',
    tagline: 'A Telegram bot for movie and series downloads',
    metrics: [],
    story: { built: 'A bot written with python-telegram-bot. Nginx manages unique, secure download links, generated from the visitor’s IP and a soft link to the file.' },
    tech: ['Python', 'python-telegram-bot', 'Nginx'],
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'PHP', 'C#'] },
  { group: 'Frameworks', items: ['FastAPI', 'Django', 'Flask', 'Celery', 'Scrapy', 'Laravel', 'Lumen', 'SQLAlchemy', 'MongoEngine'] },
  { group: 'Geospatial', items: ['PostGIS', 'Oracle Spatial', 'GeoAlchemy', 'Shapely', 'PyProj', 'GDAL'] },
  { group: 'Data', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Oracle', 'InfluxDB', 'Elasticsearch', 'RabbitMQ'] },
  { group: 'Practices', items: ['Microservices', 'Design patterns', 'SOLID', 'DRY', 'KISS', 'Refactoring', 'Unit testing', 'Agile & Scrum'] },
  { group: 'Infra & Tools', items: ['Linux', 'Docker', 'Docker Compose', 'Nginx', 'OpenResty', 'Git', 'GitLab CI/CD', 'Grafana', 'REST', 'GraphQL'] },
]

export const sections = ['about', 'experience', 'projects', 'skills', 'hire'] as const
export type Section = (typeof sections)[number]
export const sectionLabel: Record<Section, string> = {
  about: 'about', experience: 'experience', projects: 'projects', skills: 'skills', hire: 'hire me',
}
export const findCase = (slug: string | null) =>
  slug ? projects.find((p) => p.slug === slug) ?? jobs.find((j) => j.slug === slug) ?? null : null
