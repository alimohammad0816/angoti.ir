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
  gallery?: [src: string, caption: string][] // pictures to page through in the details window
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
  /** What I work on, and with which tools. Shown on the first page; the full list is `skills`. */
  focus: [
    { area: 'Backend', tools: ['Python', 'FastAPI', 'Go', 'PostgreSQL'] },
    { area: 'Geospatial', tools: ['PostGIS', 'Oracle Spatial', 'GDAL'] },
    { area: 'Web & 3D', tools: ['JavaScript', 'Next.js', 'Three.js'] },
    { area: 'Infrastructure', tools: ['Docker', 'GitLab CI/CD', 'Nginx'] },
  ],
  avatar: '/avatar.webp',
  iphone: 'black' as 'natural' | 'blue' | 'white' | 'black', // titanium colour of the 3D iPhone on phones
  resume: '/resume.pdf',
  bio: 'Software developer with 7+ years in production environments, specializing in system and software design. Proficient in Python design patterns, delivering scalable and efficient solutions with a strong focus on quality and reliability. Currently Head of Software Engineering at Geodad, CEO and chairman of AAGP, and founder of BeePlan; before that, built backend services for national-scale mapping projects at MapIR.',
  highlights: ['Founder of BeePlan', 'CEO of AAGP', '7+ years in production', "Master's in Software Engineering"],
  email: 'alimohammad0816@gmail.com',
  github: 'https://github.com/alimohammad0816',
  // Leave a link empty and it disappears from the dock and the hire tab.
  linkedin: 'https://www.linkedin.com/in/ali-angoti-173b61415',
  x: '',
  telegram: '', // e.g. 'https://t.me/yourname'; adds a button to the Telegram window
  // POST endpoint for the contact form (Formspree, your own API…).
  // Left empty, the form opens the visitor's mail app instead.
  formEndpoint: 'https://formspree.io/f/xaejawyl',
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
    slug: 'geodad', name: 'Geodad', kind: 'work', role: 'Head of Software Engineering', year: 'Apr 2026 — now',
    tagline: 'Geomatics, spatial technology and AI',
    summary: 'Consulting engineers in geomatics since 1998: surveying, photogrammetry, remote sensing, GIS and geospatial AI.',
    bullets: [
      'Lead software engineering, full-time and on site in Tehran.',
      'Work across Python and FastAPI services, Next.js and Three.js on the web, and spatial data in PostGIS.',
      'Cover DevOps, MLOps and software deployment.',
    ],
    metrics: [],
    story: {
      context: 'Geodad works in every branch of geomatics, from field surveying and laser scanning to GIS platforms, 3D city models and geospatial AI.',
      built: 'Leading the company’s software engineering: Python and FastAPI on the backend, Next.js and Three.js on the web, PostgreSQL and PostGIS for spatial data, plus DevOps, MLOps and deployment.',
    },
    tech: ['Python', 'FastAPI', 'JavaScript', 'Next.js', 'Three.js', 'PostgreSQL', 'PostGIS', 'DevOps', 'MLOps'],
    links: { live: 'https://geodad.tech/' },
  },
  {
    slug: 'aagp', name: 'AAGP', kind: 'company', role: 'Founder, CEO & Chairman of the Board', year: 'Mar 2026 — now',
    tagline: 'Andish Afzar Gostar Pars',
    summary: 'Andish Afzar Gostar Pars (AAGP), based in Tehran.',
    bullets: ['Founded the company and lead it as chief executive officer and chairman of the board.'],
    metrics: [],
    story: { built: 'Founder of Andish Afzar Gostar Pars, leading the company as chief executive officer and chairman of the board.' },
    tech: ['Business ownership', 'Start-up leadership', 'Start-up management', 'Early-stage ventures'],
  },
  {
    slug: 'beeplan-founder', name: 'BeePlan', kind: 'product', role: 'Founder', year: 'Mar 2026 — now',
    tagline: 'Project and business management platform for Persian-speaking teams',
    cover: '/projects/beeplan.webp',
    summary: 'My own product: an online project and business management platform, live at beeplan.ir.',
    bullets: ['Founded BeePlan and lead it as its owner.', 'Kanban, sprints, time tracking, goals, reports and reminders in one Persian workspace.'],
    metrics: [],
    story: {
      context: 'Teams scatter their work across chats, spreadsheets and calendars. BeePlan brings it into one Persian workspace.',
      built: 'Founder and owner of the product. The features are described under Projects.',
    },
    tech: ['Business ownership', 'Start-up leadership', 'Start-up management', 'Early-stage ventures'],
    links: { live: 'https://beeplan.ir/' },
  },
  {
    slug: 'tehran-health', name: 'Tehran Health Complex', kind: 'work', role: 'Software Engineer', year: 'Mar — Apr 2026',
    tagline: 'Part-time, remote software engineering in Python',
    summary: 'Tehran Health Complex (مجتمع سلامت تهران).',
    bullets: ['Worked part-time and remotely as a software engineer, using Python.'],
    metrics: [],
    story: { built: 'Part-time, remote software engineering work in Python for Tehran Health Complex (مجتمع سلامت تهران).' },
    tech: ['Python'],
  },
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
export const featuredCount = 5
export const projects: CaseStudy[] = [
  {
    slug: 'portal', name: 'Portal', kind: 'open source', role: 'Author', year: '2026',
    tagline: 'A modern OpenVPN client for Linux, macOS and Windows',
    cover: '/projects/portal.webp',
    gallery: [
      ['/projects/portal.webp', 'Connection view with split tunneling and network settings'],
      ['/projects/portal-2.webp', 'Connected: location, speed and quick switches'],
      ['/projects/portal-3.webp', 'Split tunneling by app, site, IP range or country'],
      ['/projects/portal-4.webp', 'Kill switch and network settings'],
    ],
    metrics: [{ value: '3', label: 'platforms' }],
    story: {
      context: 'The conveniences of commercial VPN apps for your own .ovpn profiles: one-click locations, split tunneling and a kill switch that apply without reconnecting.',
      built: 'A privileged Rust daemon that drives OpenVPN, with a Tauri and React desktop app and a command-line client on top. The interface never runs as root, and imported profiles are sanitized so they cannot run code. On Linux, split tunneling by app, domain, IP range or country uses nftables, policy routing and a small DNS forwarder.',
      result: 'Packages for Debian, Fedora, openSUSE and Arch, a Homebrew cask for macOS and a Windows installer. CI installs the Linux packages on fresh systems before a release is signed and published.',
    },
    tech: ['Rust', 'Tauri', 'React', 'TypeScript', 'D-Bus', 'nftables', 'OpenVPN'],
    links: { github: 'https://github.com/alimohammad0816/portal' },
  },
  {
    slug: 'beeplan', name: 'BeePlan', kind: 'live product', role: 'Founder & owner', year: 'Live now',
    tagline: 'Project and business management platform for Persian-speaking teams',
    cover: '/projects/beeplan.webp',
    gallery: [
      ['/projects/beeplan.webp', 'BeePlan'],
      ['/projects/beeplan-2.webp', 'Kanban board'],
      ['/projects/beeplan-3.webp', 'Teams, roles and shared goals'],
      ['/projects/beeplan-4.webp', 'How BeePlan compares with similar tools'],
    ],
    metrics: [],
    story: {
      context: 'Teams scatter their work across chats, spreadsheets and calendars. BeePlan brings it into one Persian workspace.',
      built: 'Kanban boards with custom workflows, sprints, time tracking and estimates, goals and plans, roles and permissions for each organization, and analytic reports. Dates follow the Persian calendar, and reminders arrive in Bale, Telegram and email.',
      result: 'Live at beeplan.ir with a free plan, and installable on phones as a web app.',
    },
    tech: ['Next.js', 'React', 'Material UI', 'PWA'],
    links: { live: 'https://beeplan.ir/' },
  },
  {
    slug: 'geodad-website', name: 'Geodad Website', kind: 'live website', role: 'Developer', year: '2026',
    tagline: 'A geomatics company website with a 3D tour of its projects',
    cover: '/projects/geodad.webp',
    gallery: [
      ['/projects/geodad.webp', 'Home page with a point-cloud map of Iran'],
      ['/projects/geodad-2.webp', 'Services: laser scan of a Sasanian rock relief'],
      ['/projects/geodad-3.webp', 'Services: surface models from survey data'],
      ['/projects/geodad-4.webp', '3D tour: Shiraz International Exhibition'],
      ['/projects/geodad-5.webp', '3D tour: measuring trees in Afra Park'],
    ],
    metrics: [],
    story: {
      context: 'Geodad has worked in geomatics since 1998. The site presents its services and projects through real spatial data.',
      built: 'A website in Persian, Arabic and English that opens on a 3D point-cloud map of Iran, plus a scroll-driven 3D tour through twelve projects, including mines, a tunnel and a Sasanian rock relief.',
      result: 'Live at geodad.tech.',
    },
    tech: ['Astro', 'Three.js', 'JavaScript', 'WebGL'],
    links: { live: 'https://geodad.tech/en/' },
  },
  {
    slug: 'outernet', name: 'Outernet Download Manager', kind: 'open source', role: 'Author', year: '2026',
    tagline: 'A desktop download manager for files and video streams, with a browser extension',
    cover: '/projects/outernet.webp',
    gallery: [
      ['/projects/outernet.webp', 'Download list'],
      ['/projects/outernet-2.webp', 'Queue settings with network interface'],
      ['/projects/outernet-3.webp', 'Browser extension'],
    ],
    metrics: [],
    story: {
      built: 'A Tauri desktop app for Linux and Windows that keeps its queue, settings and history in SQLite, and a Chrome and Firefox extension that hands downloads over through Native Messaging. It reads HLS and DASH streams with a choice of quality, records compatible live streams, and falls back to yt-dlp when a stream needs it.',
      result: 'Installers for Linux and Windows, built by GitHub Actions.',
    },
    tech: ['Rust', 'Tauri', 'React', 'SQLite', 'HLS / DASH', 'Browser extension'],
    links: { github: 'https://github.com/alimohammad0816/outernet_download_manager' },
  },
  {
    slug: 'liquid-glass', name: 'Liquid Glass Components', kind: 'open source', role: 'Author', year: '2026',
    tagline: 'Liquid glass UI components for React, with real edge refraction',
    cover: '/projects/liquid-glass.webp',
    gallery: [
      ['/projects/liquid-glass.webp', 'Light theme'],
      ['/projects/liquid-glass-2.webp', 'Dark theme'],
    ],
    metrics: [],
    story: {
      context: 'Most “glass” interfaces are a blurred, translucent rectangle. Real glass bends light at its rim, catches a highlight and moves with some mass.',
      built: 'A typed React library with refraction at the edges, a light source that follows the pointer, spring motion, and surfaces that merge like drops of liquid. It supports keyboard and screen reader use, reduced motion, right-to-left layouts, and light and dark themes.',
    },
    tech: ['TypeScript', 'React', 'Motion', 'SVG filters', 'CSS'],
    links: { live: 'https://alimohammad0816.github.io/liquid-glass-components/', github: 'https://github.com/alimohammad0816/liquid-glass-components' },
  },
  {
    slug: 'contracts-manager', name: 'Contracts Manager', kind: 'client work', role: 'Developer', year: '2026',
    tagline: 'Offline Windows software that runs a security company, from tender to payroll',
    cover: '/projects/contracts-manager.webp',
    gallery: [
      ['/projects/contracts-manager.webp', 'Dashboard'],
      ['/projects/contracts-manager-2.webp', 'Contracts'],
      ['/projects/contracts-manager-3.webp', 'Contract details'],
      ['/projects/contracts-manager-4.webp', 'Invoices and receivables'],
      ['/projects/contracts-manager-5.webp', 'Tenders'],
    ],
    metrics: [],
    story: {
      context: 'Built for two security service providers: Safir Amniat Iranian Institute (موسسه سفیر امنیت ایرانیان) and Rozhan Kavosh Azadegan Protective Institute (موسسه حفاظتی مراقبتی روژان کاوش آزادگان).',
      built: 'A Persian desktop app covering client companies, tenders, contracts, guarantees, guard personnel, payroll, progress invoices, equipment and documents. It has user roles, a change history, automatic backups and Excel import and export, and can serve several computers on the office network.',
      result: 'Installs from a single setup file and works entirely offline. The screenshots show sample data.',
    },
    tech: ['Python', 'Django', 'SQLite', 'Tailwind CSS', 'Alpine.js', 'PyInstaller'],
  },
  {
    slug: 'payslip', name: 'Payslip Portal', kind: 'client work', role: 'Developer', year: '2026',
    tagline: 'Online payslips and certificate requests for security personnel',
    cover: '/projects/payslip.webp',
    gallery: [
      ['/projects/payslip.webp', 'Admin overview'],
      ['/projects/payslip-2.webp', 'Reviewing a payroll import before publishing'],
      ['/projects/payslip-3.webp', 'Personnel portal'],
      ['/projects/payslip-4.webp', 'Personnel sign-in'],
    ],
    metrics: [],
    story: {
      context: 'Built for two security service providers: Safir Amniat Iranian Institute (موسسه سفیر امنیت ایرانیان) and Rozhan Kavosh Azadegan Protective Institute (موسسه حفاظتی مراقبتی روژان کاوش آزادگان).',
      built: 'A portal where personnel view their payslips, download one or several months as PDF and request employment certificates, with an admin panel for importing payroll from Excel, managing personnel and approving requests. It works alongside the Contracts Manager app. The screenshots show sample data.',
    },
    tech: ['Django', 'Django REST Framework', 'PostgreSQL', 'Next.js', 'TypeScript', 'Docker', 'Nginx'],
  },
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

/** Smaller repositories, listed under the project cards. */
export const repos: { name: string; text: string; tech: string }[] = [
  { name: 'Customer', text: 'Customer and order manager with admin and customer roles', tech: 'Django' },
  { name: 'flask_blog', text: 'Blog with accounts, sessions and author-only editing', tech: 'Flask' },
  { name: 'dev-sandboxes', text: 'Ready-to-use development containers with SSH access', tech: 'Docker' },
  { name: 'python-imdb-api', text: 'Python wrapper for the IMDb API', tech: 'Python' },
  { name: 'zarinpal', text: 'Python wrapper for the Zarinpal payment gateway', tech: 'Python' },
  { name: 'systemd-on-wsl2', text: 'Run systemd on Windows Subsystem for Linux 2', tech: 'Shell' },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'Go', 'PHP', 'C#', 'JavaScript'] },
  { group: 'Frameworks', items: ['FastAPI', 'Django', 'Flask', 'Celery', 'Scrapy', 'Laravel', 'Lumen', 'SQLAlchemy', 'MongoEngine', 'Next.js', 'Three.js'] },
  { group: 'Geospatial', items: ['PostGIS', 'Oracle Spatial', 'GeoAlchemy', 'Shapely', 'PyProj', 'GDAL'] },
  { group: 'Data', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Oracle', 'InfluxDB', 'Elasticsearch', 'RabbitMQ'] },
  { group: 'Practices', items: ['Microservices', 'Design patterns', 'SOLID', 'DRY', 'KISS', 'Refactoring', 'Unit testing', 'Agile & Scrum', 'DevOps', 'MLOps'] },
  { group: 'Infra & Tools', items: ['Linux', 'Docker', 'Docker Compose', 'Nginx', 'OpenResty', 'Git', 'GitLab CI/CD', 'Grafana', 'REST', 'GraphQL'] },
  { group: 'Leadership', items: ['Business ownership', 'Start-up leadership', 'Start-up management', 'Early-stage ventures'] },
]

/** Safari's start page. `frame: true` only for sites that allow being shown inside another page. */
export const bookmarks: { name: string; url: string; hue: number; cover?: string; frame?: boolean }[] = [
  { name: 'Geodad', url: 'https://geodad.tech/en/', hue: 190, cover: '/projects/geodad.webp', frame: true },
  { name: 'BeePlan', url: 'https://beeplan.ir/', hue: 215, cover: '/projects/beeplan.webp' },
  { name: 'Liquid Glass', url: 'https://alimohammad0816.github.io/liquid-glass-components/', hue: 265, cover: '/projects/liquid-glass.webp', frame: true },
  { name: 'Portal', url: 'https://github.com/alimohammad0816/portal', hue: 150, cover: '/projects/portal.webp' },
  { name: 'GitHub', url: 'https://github.com/alimohammad0816', hue: 235 },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/ali-angoti-173b61415', hue: 205 },
]

/** The playlist behind the Spotify window. Its songs, sorted into lists, are in music.ts. */
export const playlist = 'https://open.spotify.com/playlist/2fdKCgkfMbsPSNIAXeDsNZ'

export const sections = ['about', 'experience', 'projects', 'skills', 'hire'] as const
export type Section = (typeof sections)[number]
export const sectionLabel: Record<Section, string> = {
  about: 'about', experience: 'experience', projects: 'projects', skills: 'skills', hire: 'hire me',
}
export const findCase = (slug: string | null) =>
  slug ? projects.find((p) => p.slug === slug) ?? jobs.find((j) => j.slug === slug) ?? null : null
