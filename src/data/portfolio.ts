export type ProjectCategory = 'All' | 'C / C++' | 'AI & ML' | 'Java' | 'Web & Product';

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  kind: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  status: 'Completed' | 'In Progress' | 'Concept';
  shortDescription: string;
  description: string;
  highlights: string[];
  tags: string[];
  featured?: boolean;
  hasInteractiveDemo: boolean;
  demoType:
    | 'movie-ticket'
    | 'rice-ml'
    | 'campus-nav'
    | 'course-prereq'
    | 'event-seating'
    | 'coin-change'
    | 'budget-splitter'
    | 'potasquee'
    | 'portfolio-evolution'
    | 'shop-pos';
  image?: string;
  repoUrl?: string;
  liveUrl?: string;
}

export interface SkillGroup {
  number: string;
  title: string;
  description: string;
  items: string[];
}

export interface EducationItem {
  period: string;
  institution: string;
  degree: string;
  detail?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location?: string;
  summary: string;
  highlights?: string[];
}

export interface CertificationItem {
  number: string;
  title: string;
  issuer?: string;
  year?: string;
}

export interface InspirationItem {
  id: string;
  symbol: string;
  title: string;
  subtitle: string;
  accentClass: string;
}

export interface QuoteItem {
  label: string;
  text: string;
}

/**
 * SINGLE SOURCE OF TRUTH — Lifetime Portfolio Data
 * To add a new project, job experience, certificate, or skill in the future,
 * simply add an object to the relevant array below. Everything on the website
 * (navigation counts, filters, CV preview, home highlights) updates automatically.
 */
export const PORTFOLIO_DATA = {
  profile: {
    monogram: 'PS',
    fullName: 'Prottoy Sarker',
    firstName: 'Prottoy',
    lastName: 'Sarker',
    greeting: 'Hello, I am',
    role: 'Computer Science & Engineering Student',
    roleSecondary: 'Technology Enthusiast',
    heroDescription:
      'Passionate about Software Engineering, Cybersecurity, and Artificial Intelligence, I strive to transform innovative ideas into meaningful digital solutions. Constantly learning, building, and exploring emerging technologies, my goal is to create intelligent, secure, and impactful applications that solve real-world problems.',
    coreFocus: [
      'C / C++',
      'Java',
      'Python',
      'HTML · CSS · JS',
      'Node.js',
      'Cybersecurity',
      'Artificial Intelligence',
    ],
    locationShort: 'Dhaka, Bangladesh',
    locationFull: 'Mirpur-2, Dhaka, Bangladesh',
    email: 'prottoysarker55@gmail.com',
    phone: '+880 1765-702354',
    phoneHref: '+8801765702354',
    githubUrl: 'https://github.com/prottoysarker55-ux',
    githubHandle: 'github.com/prottoysarker55-ux',
    linkedinUrl: 'https://www.linkedin.com/in/prottoy-sarker-24b3a125/',
    facebookUrl: 'https://www.facebook.com/share/1GDbs14Q3v/',
    instagramUrl: 'https://www.instagram.com/prottoy_sarker8?bqrl=MW4xMW1kNGJhYzFvMQ==',
    videoResumeUrl: 'https://drive.google.com/file/d/1fTDSE1YCfDSpWwSOnq1l6qWZs_OMJs6j/view?usp=sharing',
    cvPdfUrl: './assets/aistudio/Prottoy_Sarker_CV_3902e173.pdf',
    portraitImage: './assets/aistudio/WhatsApp_Image_2026-12-20_at_1.44.27_AM_b9a0c111.jpeg',
    deskImage: './src/assets/images/about_journey_desk_1797705404739.jpg',
    securityDeskImage: './src/assets/images/about_security_terminal_1797707029352.jpg',
    kyotoImage: './src/assets/images/beyond_kyoto_night_1797705407324.jpg',
    mountainImage: './src/assets/images/beyond_mountain_dawn_1797705407939.jpg',
    gamingImage: './src/assets/images/beyond_gaming_night_1797707032882.jpg',
    sacredLampImage: './src/assets/images/beyond_sacred_lamp_1797707031910.jpg',
    careerObjective:
      'Motivated Computer Science and Engineering student at Daffodil International University with a strong interest in Software Engineering, Cybersecurity, Artificial Intelligence, and technology-driven business solutions. Currently in the 5th semester, possessing foundational knowledge of programming, networking, Linux, cybersecurity, and AI. Seeking an internship opportunity to apply technical knowledge, develop real-world problem-solving skills, contribute to meaningful projects, and grow as a technology professional.',
    marqueeKeywords: [
      'Software Engineering',
      'Cybersecurity',
      'Artificial Intelligence',
      'Problem Solving',
      'Graph Algorithms',
      'Visual Storytelling',
    ],
  },

  metrics: [
    { value: '10', label: 'Projects & Interactive Demos' },
    { value: '05', label: 'Core Skill Domains' },
    { value: '04', label: 'Certifications' },
    { value: '2029', label: 'Expected Graduation' },
  ],

  aboutWorkImages: [
    {
      src: './src/assets/images/about_journey_desk_1797705404739.jpg',
      caption: 'Software Craft & Photography',
    },
    {
      src: './src/assets/images/about_security_terminal_1797707029352.jpg',
      caption: 'Cybersecurity & Systems Study',
    },
  ],

  beyondGallery: [
    {
      src: './src/assets/images/beyond_kyoto_night_1797705407324.jpg',
      label: 'Japanese Dreamscape',
      quote: 'Small steps every day create extraordinary journeys.',
      alt: 'Serene Japanese night garden reflecting a single paper lantern',
    },
    {
      src: './src/assets/images/beyond_mountain_dawn_1797705407939.jpg',
      label: 'The Quiet Summit',
      quote: 'Great things take patience, practice, and the courage to climb.',
      alt: 'Misty pine mountain ridge at dawn',
    },
    {
      src: './src/assets/images/beyond_gaming_night_1797707032882.jpg',
      label: 'Game On',
      quote: 'Every level you clear makes you stronger. Keep playing, keep learning.',
      alt: 'Quiet late-night creative gaming and coding desk',
    },
    {
      src: './src/assets/images/beyond_sacred_lamp_1797707031910.jpg',
      label: 'Faith · Courage · Compassion',
      quote: 'Let wisdom guide your mind, courage guide your actions, and kindness guide your heart.',
      alt: 'Traditional brass oil diya lamp burning quietly on dark slate',
    },
  ],

  coreStrengths: [
    'Problem Solving',
    'Logical & Analytical Thinking',
    'Programming Fundamentals',
    'Quick Learning & Adaptability',
    'Team Collaboration',
    'Communication',
    'Time Management',
    'Interest in Emerging Technologies',
    'Continuous Learning',
  ],

  languages: [
    { name: 'Bangla', level: 'Native' },
    { name: 'English', level: 'Professional Working Proficiency' },
    { name: 'Hindi', level: 'Native' },
  ],

  about: {
    lead: "I'm Prottoy Sarker, a Computer Science & Engineering student at Daffodil International University in Dhaka, Bangladesh. My journey is driven by curiosity — the desire to understand how technology works and how it can make everyday life better.",
    paragraphs: [
      'My interests bring together software engineering, cybersecurity, artificial intelligence, computer networking, and technology-driven business ideas. I enjoy exploring how a small idea can grow into a useful digital product. From writing my first lines of code to building academic projects, each experience has taught me to think more logically, stay patient, and learn from mistakes.',
      'I believe progress is built one step at a time. Some days are for solving programming problems, some are for experimenting with a new tool, and others are for looking at a difficult bug from a different angle. I am learning to turn challenges into lessons instead of reasons to stop.',
      'Beyond coding, I enjoy gaming, photography, nature, Japanese-inspired visuals, animation, and creative design. These interests help me look at the world from different perspectives and bring fresh ideas into the things I build.',
      'My long-term goal is to become a thoughtful technology professional who creates intelligent, secure, and meaningful solutions — and, one day, products that can make a real difference in people’s lives. I want my work to reflect not only what I know, but also how consistently I am willing to learn.',
    ],
    facts: [
      { label: 'Study', value: 'BSc in Computer Science & Engineering' },
      { label: 'University', value: 'Daffodil International University' },
      { label: 'Expected Graduation', value: '2029' },
      { label: 'Location', value: 'Dhaka, Bangladesh' },
    ],
    personalityNote: {
      heading: 'Good ideas deserve a little fun.',
      description:
        'Meet the playful curiosity behind the engineering — a reminder to keep experiments human, lighthearted, and memorable even when solving serious problems.',
    },
  },

  skills: [
    {
      number: '01',
      title: 'Programming Languages',
      description: 'Core languages used for coursework, algorithmic thinking, backend logic, and interactive web applications.',
      items: ['C', 'C++', 'Java', 'Python', 'JavaScript'],
    },
    {
      number: '02',
      title: 'Cybersecurity & Networking',
      description: 'Foundational knowledge in securing systems, understanding network topology, and ethical security practices.',
      items: [
        'Cybersecurity fundamentals',
        'Ethical hacking fundamentals',
        'Computer networking',
        'Network security concepts',
        'Network scanning',
      ],
    },
    {
      number: '03',
      title: 'Tools & Technologies',
      description: 'Daily development workflow, version control, operating systems, and modern AI-assisted productivity tools.',
      items: [
        'HTML',
        'CSS',
        'Node.js',
        'Git',
        'GitHub',
        'Linux',
        'Microsoft 365 Copilot',
        'Prompt Engineering',
      ],
    },
    {
      number: '04',
      title: 'Computer Science Foundations',
      description: 'Theoretical pillars behind reliable, efficient software architecture and structured problem solving.',
      items: [
        'Data structures & algorithms',
        'Object-oriented programming',
        'File handling',
        'Graph algorithms',
        'Problem solving',
        'Algorithm design',
      ],
    },
    {
      number: '05',
      title: 'Creative Interests',
      description: 'Visual discipline practiced outside engineering to sharpen observation, framing, and design sensibility.',
      items: [
        'Photography',
        'Visual composition',
        'Creative observation',
        'Photo storytelling',
      ],
    },
  ] as SkillGroup[],

  exploringAreas: [
    'Software Engineering',
    'Cybersecurity & Ethical Hacking',
    'Artificial Intelligence & Machine Learning',
    'Computer Networking',
    'Technology-driven Business Solutions',
    'Photography & Visual Creativity',
    'Gaming & Animation',
    'Nature & Japanese Aesthetics',
  ],

  projects: [
    {
      id: 'movie-ticket-system',
      number: '01',
      title: 'Movie Ticket System',
      kind: 'C · Console Application',
      category: 'C / C++',
      year: '2025',
      status: 'Completed',
      featured: true,
      shortDescription: 'Console-based booking and seat management with persistent file storage.',
      description:
        'Developed a console-based movie ticket booking system with seat availability and booking functionality. Used arrays, functions, loops, and conditional statements, with file handling to store seat information.',
      highlights: [
        'Interactive seat grid tracking available and reserved seats',
        'Persistent state storage implemented with C file handling',
        'Automatic booking summary and total fare calculation',
      ],
      tags: ['C', 'File Handling', 'Arrays', 'Console UI'],
      hasInteractiveDemo: true,
      demoType: 'movie-ticket',
      image: './src/assets/images/project_movie_cinema_1797707031485.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'ai-rice-classification',
      number: '02',
      title: 'AI Rice Classification',
      kind: 'Artificial Intelligence · Machine Learning',
      category: 'AI & ML',
      year: '2026',
      status: 'In Progress',
      featured: true,
      shortDescription: 'Exploring image-based rice variety classification with ML workflows.',
      description:
        'Developing an AI-based system to identify rice varieties from images, exploring image classification, dataset preparation, model training, and prediction.',
      highlights: [
        'Dataset preparation comparing grain shape, length-width ratio, and texture',
        'Structured image preprocessing and feature inspection workflow',
        'Note: interactive preview below illustrates the classification concept without a live trained ML backend',
      ],
      tags: ['Python', 'AI & ML', 'Image Classification', 'Dataset Prep'],
      hasInteractiveDemo: true,
      demoType: 'rice-ml',
      image: './src/assets/images/project_rice_ml_1797705405735.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'campus-navigation-app',
      number: '03',
      title: 'Campus Navigation App',
      kind: 'C / C++ · Graph Algorithms',
      category: 'C / C++',
      year: '2025',
      status: 'Completed',
      featured: true,
      shortDescription: 'Graph-based campus route exploration using BFS, DFS, Dijkstra, and Floyd–Warshall.',
      description:
        'Modeled campus locations as nodes and paths as edges to explore route finding using BFS, DFS, Dijkstra’s Algorithm, and Floyd–Warshall Algorithm.',
      highlights: [
        'Campus map modeled as weighted undirected graph nodes and paths',
        'Side-by-side comparison of shortest distance vs traversal order',
        'Includes BFS, DFS, Dijkstra, and all-pairs Floyd–Warshall intuition',
      ],
      tags: ['C++', 'BFS / DFS', 'Dijkstra', 'Floyd–Warshall'],
      hasInteractiveDemo: true,
      demoType: 'campus-nav',
      image: './src/assets/images/project_campus_map_1797707031631.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'course-prerequisite-checker',
      number: '04',
      title: 'Course Prerequisite Checker',
      kind: 'C / C++ · Graph Algorithms',
      category: 'C / C++',
      year: '2025',
      status: 'Completed',
      shortDescription: 'Directed graph checker validating academic course prerequisites.',
      description:
        'Represented course prerequisite dependencies with graph concepts and applied algorithmic thinking to check completion requirements.',
      highlights: [
        'Models academic courses as directed dependency edges',
        'Flags missing prerequisite chains instantly before enrollment',
        'Supports interactive course completion toggling',
      ],
      tags: ['C++', 'DAG', 'Dependency Graph', 'Problem Solving'],
      hasInteractiveDemo: true,
      demoType: 'course-prereq',
      image: './src/assets/images/project_course_dag_1797708803615.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'event-seating-allocator',
      number: '05',
      title: 'Event Seating Allocator',
      kind: 'C / C++ · Resource Logic',
      category: 'C / C++',
      year: '2025',
      status: 'Completed',
      shortDescription: 'Conflict-free contiguous seat allocation logic for live events.',
      description:
        'Implemented seat availability and allocation logic to help reduce conflicts during event seating.',
      highlights: [
        'Prevents overlapping reservations across VIP and General tiers',
        'Attempts contiguous group seating automatically',
        'Allows releasing or resetting assigned seats dynamically',
      ],
      tags: ['C++', 'Allocation Logic', 'Conflict Prevention'],
      hasInteractiveDemo: true,
      demoType: 'event-seating',
      image: './src/assets/images/project_event_hall_1797708801319.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'coin-change-ways-counter',
      number: '06',
      title: 'Coin Change Ways Counter',
      kind: 'C / C++ · Dynamic Programming',
      category: 'C / C++',
      year: '2025',
      status: 'Completed',
      shortDescription: 'Dynamic programming calculator counting combinations for a target amount.',
      description:
        'Calculated the number of ways to make a target amount using given coin denominations through dynamic programming.',
      highlights: [
        'Bottom-up 1D dynamic programming table for O(n × amount) computation',
        'Supports custom target values and user-editable coin denominations',
        'Visualizes the exact DP array step values inline',
      ],
      tags: ['C++', 'Dynamic Programming', 'Optimization'],
      hasInteractiveDemo: true,
      demoType: 'coin-change',
      image: './src/assets/images/project_coin_dp_1797708804736.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'budget-splitter',
      number: '07',
      title: 'Budget Splitter',
      kind: 'C / C++ · Priority Allocation',
      category: 'C / C++',
      year: '2025',
      status: 'Completed',
      shortDescription: 'Allocates available funds across categories weighted by importance.',
      description:
        'Designed a system to allocate available money among categories, prioritizing them by importance.',
      highlights: [
        'Calculates exact category shares proportionally from priority weights',
        'Handles custom total budgets and priority adjustments in real time',
        'Clean currency breakdown and balance summary',
      ],
      tags: ['C++', 'Priority Weights', 'Planning Tool'],
      hasInteractiveDemo: true,
      demoType: 'budget-splitter',
      image: './src/assets/images/project_budget_plan_1797708803858.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'potasquee',
      number: '08',
      title: 'PotasQuee',
      kind: 'Queue Management · Product Concept',
      category: 'Web & Product',
      year: '2026',
      status: 'Concept',
      shortDescription: 'Digital line management concept designed to eliminate crowded waiting.',
      description:
        'A queue-management concept designed to reduce unnecessary standing and wasted time. Visitors can join a digital line, follow their queue position, and know when their turn is approaching instead of waiting physically in a crowded line.',
      highlights: [
        'Instant digital token issuing with estimated wait time tracking',
        'Live queue counter controls for advancing and serving visitors',
        'Focused on calm, accessible service experiences',
      ],
      tags: ['Queue Management', 'Time Saving', 'Service Experience'],
      hasInteractiveDemo: true,
      demoType: 'potasquee',
      image: './src/assets/images/project_potasquee_kiosk_1797708803568.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
    {
      id: 'personal-portfolio-website',
      number: '09',
      title: 'Personal Portfolio Website',
      kind: 'HTML · CSS · JavaScript · React',
      category: 'Web & Product',
      year: '2026',
      status: 'Completed',
      shortDescription: 'Responsive personal brand website rebuilt as a modular, lifetime data-driven system.',
      description:
        'A responsive portfolio presenting my background, skills, projects, and contact information — evolved from a multi-page static HTML/CSS/JS site into a cohesive, single-source-of-truth React architecture.',
      highlights: [
        'All pages, filters, real PDF CV preview, and interactive demos driven from one data file',
        'Pure matte black canvas with Cormorant Garamond & DM Sans editorial typography',
        'Built to scale seamlessly from student projects to full career history',
      ],
      tags: ['Responsive Design', 'Frontend', 'Personal Branding'],
      hasInteractiveDemo: true,
      demoType: 'portfolio-evolution',
      image: './src/assets/images/project_portfolio_editorial_1797708805440.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux/prottoy-portfolio',
    },
    {
      id: 'shop-management-system',
      number: '10',
      title: 'Shop Management System',
      kind: 'Java · Shop Management · POS System',
      category: 'Java',
      year: '2026',
      status: 'Completed',
      shortDescription: 'Team-built POS and storefront system with Java backend & JS frontend modules.',
      description:
        'A team-built shop management application focused on organizing shop operations. My contributions include Java components for cart, cart items, sales, shop operations and the storefront server, along with frontend JavaScript modules for the user-facing experience.',
      highlights: [
        'Core Java modules for cart, cart items, sales tracking, and shop operations',
        'Frontend JavaScript modules powering live storefront cart calculations',
        'Interactive POS simulator below demonstrates item checkout and receipt output',
      ],
      tags: ['Java', 'JavaScript', 'Frontend + Backend', 'Team Project'],
      hasInteractiveDemo: true,
      demoType: 'shop-pos',
      image: './src/assets/images/project_pos_shop_1797707031566.jpg',
      repoUrl: 'https://github.com/prottoysarker55-ux',
    },
  ] as ProjectItem[],

  /**
   * FUTURE-READY EXPERIENCE TIMELINE
   * Whenever you land an internship, research role, or full-time position,
   * add an entry here — the Experience section automatically appears on the site and CV.
   */
  experience: [] as ExperienceItem[],

  education: [
    {
      period: '2025 — 2029',
      institution: 'Daffodil International University',
      degree: 'Bachelor of Science in Computer Science & Engineering (CSE)',
      detail: 'Currently in 5th semester · Expected graduation: 2029',
    },
    {
      period: '2023',
      institution: 'Dhaka Commerce College',
      degree: 'Higher Secondary Certificate (HSC)',
    },
    {
      period: '2021',
      institution: 'Ullapara Merchant’s Pilot Government High School',
      degree: 'Secondary School Certificate (SSC)',
    },
  ] as EducationItem[],

  certifications: [
    { number: '01', title: 'Microsoft 365 Copilot' },
    { number: '02', title: 'Prompt Engineering' },
    { number: '03', title: 'AI-Driven Cybersecurity & Ethical Hacking' },
    { number: '04', title: 'Linux Essentials' },
  ] as CertificationItem[],

  devotionalInspirations: [
    {
      id: 'shiva',
      symbol: 'ॐ',
      title: 'Lord Shiva',
      subtitle: 'Stillness · Transformation',
      accentClass: 'text-[var(--t-accent)] border-[var(--t-line)]',
    },
    {
      id: 'krishna',
      symbol: '♫',
      title: 'Lord Krishna',
      subtitle: 'Love · Wisdom',
      accentClass: 'text-[var(--t-ink)] border-[var(--t-line)]',
    },
    {
      id: 'kali',
      symbol: '✺',
      title: 'Maa Kali',
      subtitle: 'Strength · Protection',
      accentClass: 'text-[var(--t-accent-soft)] border-[var(--t-line)]',
    },
    {
      id: 'hanuman',
      symbol: '☼',
      title: 'Lord Hanuman',
      subtitle: 'Courage · Devotion',
      accentClass: 'text-[var(--t-accent)] border-[var(--t-line)]',
    },
  ] as InspirationItem[],

  nostalgiaGallery: [
    {
      id: 'cat',
      symbol: '01',
      title: 'Cat & Mouse Chaos',
      subtitle: 'Playful rivalry, endless laughs',
    },
    {
      id: 'friends',
      symbol: '02',
      title: 'Best-Friend Energy',
      subtitle: 'Adventure is better together',
    },
    {
      id: 'robot',
      symbol: '03',
      title: 'Future Friend',
      subtitle: 'Imagination has no limits',
    },
    {
      id: 'hero',
      symbol: '04',
      title: 'Hero Mode',
      subtitle: 'Be brave, stay curious',
    },
    {
      id: 'school',
      symbol: '05',
      title: 'School-Time Fun',
      subtitle: 'Learn, laugh, repeat',
    },
  ],

  quotes: [
    {
      label: 'Japanese Dreamscape',
      text: 'Small steps every day create extraordinary journeys.',
    },
    {
      label: 'Game On',
      text: 'Every level you clear makes you stronger. Keep playing, keep learning.',
    },
    {
      label: 'The Quiet Summit',
      text: 'Great things take patience, practice, and the courage to climb.',
    },
    {
      label: 'Grow Through What You Build',
      text: 'Stay curious. Build with purpose. Let your ideas take root.',
    },
    {
      label: 'Faith · Courage · Compassion',
      text: 'Let wisdom guide your mind, courage guide your actions, and kindness guide your heart.',
    },
    {
      label: 'Stay Playful',
      text: 'Never lose the curiosity that made you start.',
    },
  ] as QuoteItem[],
};
