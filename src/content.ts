/**
 * The one content file. The map, the list view and the resume PDF all read from here.
 *
 * - Missing facts are written as "[ADD: ...]" in a string of their own. They show on the
 *   site while `showPlaceholders` is true and never reach the PDF.
 * - To launch a project: set status to 'Live' and add `url`. The "Coming soon" sign goes
 *   away and a "Visit site" button appears.
 * - In resume bullets, **double asterisks** make text bold and *single ones* italic.
 */

export type Area = 'data' | 'automation' | 'strategy'
export type Tag = 'Data' | 'Automation' | 'Strategy' | 'Design' | 'Communication'
/** Finished work with nothing to launch also counts as 'Live'. */
export type Status = 'Building' | 'Testing' | 'Live'

export interface Picture {
  src: string
  alt: string
  caption: string
  width: number
  height: number
}

export interface Project {
  id: string
  title: string
  /** Short name, used on logos, the timeline and in the PDF. */
  name: string
  role: string
  org?: string
  location?: string
  /** YYYY-MM. Leave out `end` for current work. */
  start?: string
  end?: string
  area: Area
  /** Main area first, then the second area. */
  tags: Tag[]
  flagship?: boolean
  status: Status
  url?: string
  links?: { label: string; href: string }[]
  tools: string[]
  summary: string
  story: { terrain: string[]; route: string[]; find: string[]; forward: string[] }
  facts?: { value: string; label: string }[]
  steps?: { title: string; text: string }[]
  table?: { caption: string; head: string[]; rows: string[][] }
  images: Picture[]
  resume: string[]
}

export const settings = {
  /** Set to false to hide every [ADD: ...] note before sharing the site. */
  showPlaceholders: true,
  resumeFile: 'Kyla-Ronquillo-Resume.pdf',
}

export const person = {
  name: 'Kyla Ronquillo',
  headline: 'I find the pattern, build the route and bring people along.',
  intro:
    'I’m Kyla, a computer science graduate working across data, automation and digital strategy. I’ve classified bank records, built a news briefing tool and run social media for a nonprofit. I also speak, host and pitch.',
  tagline: 'Same fox, new terrain.',
  mandarin: { text: 'Currently studying Mandarin.', hanzi: '你好!', project: 'zi-flash' },
  lookingFor:
    'I’m looking for a dynamic role across data, automation, and design and strategy, where I can read the numbers, build the tool and tell the story.',
  availability: '[ADD: full-time, contract or both, and remote or on-site]',
  email: 'kylasbronquillo@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kylaronquillo/',
  github: 'https://github.com/kysbr',
}

export const areas: Record<Area, { name: string; place: string; line: string }> = {
  data: {
    name: 'Data',
    place: 'Survey Ridge',
    line: 'Finding what is there, sorting it, and showing what it means.',
  },
  automation: {
    name: 'Automation',
    place: 'The Millworks',
    line: 'Building tools that take over the repeated work.',
  },
  strategy: {
    name: 'Design and strategy',
    place: 'Lantern Harbor',
    line: 'Helping the right people notice, understand and join in.',
  },
}

export const projects: Project[] = [
  // ---------- Survey Ridge: data ----------
  {
    id: 'bank-records',
    title: 'Putting a bank’s records on the map',
    name: 'Bank data governance',
    role: 'Data Governance Associate',
    org: 'A bank in the Philippines',
    start: '2026-07',
    end: '2026-12',
    area: 'data',
    tags: ['Data', 'Strategy'],
    flagship: true,
    status: 'Live',
    tools: ['excel'],
    summary:
      'A bank can’t protect what it hasn’t listed. I led the inventory and classification of more than 2,000 records.',
    story: {
      terrain: [
        'A bank can’t protect what it hasn’t listed. The records were spread across many branches and departments.',
      ],
      route: [
        'I led the inventory and classification of more than 2,000 records by sensitivity, ownership, usage and security needs. I then checked over 1,000 of them in Excel, looking for data quality issues and gaps in the process.',
        'Alongside the inventory, I gathered audit evidence, reviewed user access, compared daily practice against policy, and followed up on open issues with branches and departments.',
      ],
      find: [
        'The findings became dashboards, a risk assessment and a report on decommissioned systems, each with recommended actions for management.',
      ],
      forward: [
        'Classification only works when the people who own the records understand why it matters. So I also supported data privacy awareness through newsletters.',
        'The bank’s name and records are private, so this story shows neither.',
      ],
    },
    facts: [
      { value: '2,000+', label: 'records inventoried and classified' },
      { value: '1,000+', label: 'records checked for quality' },
    ],
    steps: [
      { title: 'List', text: 'Find every record and who owns it.' },
      { title: 'Classify', text: 'Sort by sensitivity, usage and security needs.' },
      { title: 'Check', text: 'Test the list against what branches really hold.' },
      { title: 'Report', text: 'Show the risks and what to do about them.' },
    ],
    images: [],
    resume: [
      'Led the inventory and classification of **2,000+** records by sensitivity, ownership, usage, and security requirements to support data protection.',
      'Checked **1,000+** records from multiple branches and departments, identifying data quality issues and process gaps, and built dashboards to visualize findings.',
      'Prepared risk assessment and decommissioned-systems reports, reporting findings, data risks, and recommended actions to management.',
      'Handled evidence gathering, user access reviews, and follow-up on open issues for security reviews and audits.',
    ],
  },
  {
    id: 'slime-mould-roads',
    title: 'A road network that borrows from nature',
    name: 'Slime mould thesis',
    role: 'Computer science thesis, with Reiven M. Lee',
    org: 'Ateneo de Naga University',
    location: 'Naga City, PH',
    end: '2026-05',
    area: 'data',
    tags: ['Data', 'Design'],
    status: 'Live',
    tools: ['python'],
    summary:
      'Slime mould finds efficient paths to food without a planner. We taught its algorithm where roads should not go.',
    story: {
      terrain: [
        'Slime mould finds efficient paths to food without a planner, and an algorithm borrows that behavior. But earlier versions only knew where roads should go. Real cities also have flood zones, farmland and protected areas where they shouldn’t.',
      ],
      route: [
        'We added non-attractor points to the slime mould algorithm. They push growing roads away, and nothing can enter the zone around them. Then we applied it to the road network of Naga City.',
        'We tested it with 300 sensitivity runs and ten city scenarios, and built a web app where planners can place points and watch the network grow.',
      ],
      find: [
        'Fitted to the city’s existing streets, the network cut average travel time by 6.9% while adding only 2.05% more road. Every place stayed connected.',
        'Three officials from two local planning offices reviewed it and rated its overall usefulness 4.67 out of 5.',
      ],
      forward: [
        'The best answer on paper wasn’t the best one for the city. The version that respected existing roads scored slightly lower, and it was the one the planners preferred.',
      ],
    },
    facts: [
      { value: '6.9%', label: 'shorter average travel time' },
      { value: '19.3%', label: 'lower accessibility cost' },
      { value: '4.67/5', label: 'usefulness, rated by planners' },
    ],
    table: {
      caption: 'Average of ten simulated scenarios in Naga City',
      head: ['Measure', 'Existing roads', 'With our network'],
      rows: [
        ['Average travel time', '11.68 min', '10.87 min'],
        ['Distance between key points', '43.11 km', '34.80 km'],
        ['Total road length', '443.19 km', '452.28 km'],
      ],
    },
    images: [
      {
        src: 'images/thesis-app.jpg',
        alt: 'The thesis web app: a map of Naga City with colored landmark pins, five green attractor zones and one red non-attractor zone, beside a panel of simulation steps.',
        caption: 'The planning app. Green zones attract roads; the red zone keeps them out.',
        width: 1600,
        height: 754,
      },
    ],
    resume: [
      'Extended the slime mould algorithm with non-attractor constraints and applied it to the Naga City road network, cutting average travel time by **6.9%** with only **2.05%** more road in simulation.',
      'Co-built an interactive planning app; reviewers from two government planning offices rated its usefulness **4.67/5**.',
    ],
  },
  {
    id: 'map-stories',
    title: 'Stories told with maps',
    name: 'ArcGIS externship',
    role: 'Community Conservation, Data Visualization and Mapping Extern',
    org: 'Extern, with the National Geographic Society and The Nature Conservancy',
    location: 'Remote',
    start: '2025-02',
    end: '2025-04',
    area: 'data',
    tags: ['Data', 'Design'],
    status: 'Live',
    tools: ['arcgis'],
    summary: 'I used ArcGIS to turn location data into stories about mangroves and the people who live beside them.',
    story: {
      terrain: ['Conservation data is easy to collect and hard to care about when it stays in a table.'],
      route: [
        'I was one of 100 participants chosen worldwide. I learned GIS and used ArcGIS to build a StoryMap on mangrove conservation and the communities around it.',
      ],
      find: [
        'I was chosen as one of the final presenters. The insights also helped secure seed funding for a mangrove project back home.',
        '[ADD: link to one map story, and a screenshot of it]',
      ],
      forward: ['People follow a place more easily than a statistic. That is also why this portfolio is a map.'],
    },
    facts: [
      { value: '1 of 100', label: 'participants chosen worldwide' },
      { value: '4.9/5', label: 'average performance rating' },
    ],
    images: [],
    resume: [
      'Selected as one of **100** participants worldwide; built an ArcGIS StoryMap on mangrove conservation and its communities.',
      'Chosen as a final presenter, with insights that helped secure seed funding for a local conservation project.',
    ],
  },

  // ---------- The Millworks: automation ----------
  {
    id: 'trendseeker',
    title: 'Trendseeker, a briefing that finds the news first',
    name: 'Trendseeker',
    role: 'Personal product',
    area: 'automation',
    tags: ['Automation', 'Strategy'],
    flagship: true,
    status: 'Testing',
    tools: ['python', 'github'],
    summary:
      'Following niche news by hand takes time every day. Trendseeker does the looking and hands back one short briefing.',
    story: {
      terrain: [
        'Following hardware, tech and open standards news by hand takes time every day. You search the same terms, wade through duplicates and lose track of which stories keep coming back.',
      ],
      route: [
        'I started from what I needed for my work at OpenSFF. You write a watchlist and pick up to two days a week. A scheduled job searches the news, a language model removes the noise and groups what is left, and the result is one short briefing.',
        'It is designed to work without a sign-up. It also has no server to look after, because everything runs on a schedule.',
      ],
      find: [
        'Each briefing leads with the three stories that matter most and why. It tracks whether a topic is rising, steady or fading, and suggests angles for posts.',
        'It is on its way to launch.',
        '[ADD: a screenshot of one finished briefing]',
      ],
      forward: ['The useful part of automation is what it leaves out.'],
    },
    steps: [
      { title: 'Watch', text: 'You list the topics you care about.' },
      { title: 'Collect', text: 'A scheduled job searches news and feeds.' },
      { title: 'Filter', text: 'A language model drops noise and duplicates.' },
      { title: 'Brief', text: 'You get one short read, with the top three first.' },
    ],
    images: [
      {
        src: 'images/trendseeker-landing.jpg',
        alt: 'Trendseeker’s landing page. The heading reads “Seek out the news that matters to you”, beside a cartoon person with a magnifying glass.',
        caption: 'The landing page, before launch.',
        width: 1600,
        height: 622,
      },
    ],
    resume: [
      'Built a news briefing web app that searches a user’s watchlist on a schedule, filters noise and duplicates with a language model, and returns one short briefing.',
      'Designed it to need no sign-up and no server, using Python, GitHub Actions, Supabase Postgres, and Streamlit.',
    ],
  },
  {
    id: 'one-registry',
    title: 'One registry, three doors',
    name: 'Legislative website',
    role: 'Web app for a Sangguniang Bayan (SB)',
    area: 'automation',
    tags: ['Automation', 'Data', 'Design'],
    status: 'Building',
    tools: ['github'],
    summary: 'Everyone needs the same legislative records, but not the same view of them.',
    story: {
      terrain: [
        'Everyone needs the same legislative records, but not the same view of them. A resident wants the final ordinance. The Secretary needs every step before it.',
      ],
      route: [
        'This website is one system with three interfaces, all reading from a single Master Legislative Registry. The rules about who can see what live in the database itself.',
        '[ADD: my role on this project]',
      ],
      find: ['It is still being built.', '[ADD: one screenshot of each interface, using sample documents]'],
      forward: ['One source of truth is a design decision as much as a technical one.'],
    },
    steps: [
      { title: 'The public', text: 'Finds and downloads finalized documents.' },
      { title: 'The SB Secretary', text: 'Runs everything from one console.' },
      { title: 'SB members', text: 'Follow progress and answer invites.' },
    ],
    images: [],
    resume: [
      'Building one registry with three interfaces: public portal, Secretary console, and members portal.',
      'Stack: Next.js, TypeScript, and Supabase Postgres with row-level security.',
    ],
  },
  {
    id: 'zi-flash',
    title: 'Zì Flash, the Mandarin flashcards I want to use',
    name: 'Zì Flash',
    role: 'Personal project',
    area: 'automation',
    tags: ['Automation', 'Design'],
    status: 'Testing',
    tools: ['github'],
    summary: 'I’m studying Mandarin, so I’m building the flashcards I want to use.',
    story: {
      terrain: ['I’m studying Mandarin, and new words slip away unless they come back at the right time.'],
      route: [
        'I built flashcards for HSK levels 1 to 6. Words you know return after longer and longer gaps. Words you miss come back tomorrow.',
        'You can hide the pinyin to test real recall, hear each word aloud and keep a daily streak. There is no account, and progress stays in your browser.',
      ],
      find: ['The app works from landing page to dashboard, and I’m testing it before launch.'],
      forward: ['Building the tool for myself made it easy to tell which features I would really use.'],
    },
    images: [
      {
        src: 'images/ziflash-landing.jpg',
        alt: 'Zì Flash landing page. The heading reads “Remember Mandarin. For good.”, beside a small 3D character waving and saying hello in Mandarin.',
        caption: 'The landing page. The mascot, Zi, is built in code with three.js.',
        width: 1440,
        height: 900,
      },
      {
        src: 'images/ziflash-study.jpg',
        alt: 'A flashcard showing the characters 妹妹 and the pinyin mèimei, above two buttons: Still learning and Got it.',
        caption: 'Studying a card.',
        width: 1440,
        height: 900,
      },
      {
        src: 'images/ziflash-dashboard.jpg',
        alt: 'The Zì Flash dashboard with streaks, a daily activity chart and progress for each level.',
        caption: 'The progress dashboard.',
        width: 1440,
        height: 900,
      },
    ],
    resume: [
      'Built HSK 1–6 flashcards with spaced repetition and streaks, using React, TypeScript, and three.js.',
    ],
  },
  {
    id: 'fillr',
    title: 'Workflows at Fillr',
    name: 'Fillr',
    role: 'AI Operations Intern',
    org: 'Fillr',
    start: '2025-06',
    end: '2025-07',
    area: 'automation',
    tags: ['Automation', 'Data'],
    status: 'Live',
    tools: ['n8n', 'python'],
    summary: 'I designed a workflow that matches freelancers to jobs by meaning.',
    story: {
      terrain: ['Matching freelancers to jobs by keyword misses people who describe the same skill in different words.'],
      route: [
        'I designed and proposed a matching system in n8n that compares meaning instead of exact words, then ranks freelancers for each job. The proposal covered the workflow, the cost and the timeline.',
      ],
      find: ['[ADD: what happened to the proposal, or what it saved or fixed]'],
      forward: ['[ADD: one thing you took from it]'],
    },
    images: [],
    resume: [
      'Designed and proposed an AI matching system for freelancers and jobs, including workflow, cost estimate, and timeline.',
      'Architected the recommendation pipeline with n8n, OpenAI embeddings, and PGVector to rank freelancers by semantic search.',
    ],
  },
  {
    id: 'hack4gov',
    title: 'Hack4Gov 3',
    name: 'Hack4Gov 3',
    role: 'Regional champion, Region V',
    org: 'Department of Information and Communications Technology',
    start: '2024-09',
    end: '2024-09',
    area: 'automation',
    tags: ['Automation'],
    status: 'Live',
    tools: [],
    summary: 'Region V champion, then a national participant.',
    story: {
      terrain: ['Hack4Gov is a competition run by the Department of Information and Communications Technology.'],
      route: ['[ADD: team name, and one line on the challenge]'],
      find: ['We won for Region V in September 2024 and went on to the national round.'],
      forward: ['[ADD: one thing you took from it]'],
    },
    images: [],
    resume: [],
  },

  // ---------- Lantern Harbor: design and strategy ----------
  {
    id: 'opensff',
    title: 'A steady signal for OpenSFF',
    name: 'OpenSFF',
    role: 'Social Media Manager (Contract)',
    org: 'OpenSFF',
    location: 'Remote',
    start: '2026-03',
    area: 'strategy',
    tags: ['Strategy', 'Data', 'Design'],
    flagship: true,
    status: 'Live',
    tools: ['linkedin', 'facebook', 'instagram'],
    summary: 'A nonprofit needs people to notice it before they can join it. I run its social media, twice a week, every week.',
    story: {
      terrain: [
        'A nonprofit needs people to notice it before they can join it. OpenSFF’s subject, open technology and hardware, is also hard to explain outside technical circles.',
      ],
      route: [
        'I run OpenSFF’s LinkedIn, Facebook and Instagram, from the content calendar to the captions. Posts go out every Wednesday and Friday.',
        'I also automated the news research behind the posts, which cut weekly research time by about 75%.',
      ],
      find: [
        'So far I’ve produced more than 60 pieces of content. I report on performance and use the numbers to plan what comes next.',
        '[ADD: two or three results you may share, such as follower growth or reach, with dates]',
        '[ADD: three posts you are proud of, with permission to show them]',
      ],
      forward: ['Showing up on schedule earns more trust than one loud post.'],
    },
    facts: [
      { value: '60+', label: 'pieces of content produced' },
      { value: '75%', label: 'less weekly research time (about)' },
    ],
    steps: [
      { title: 'Research', text: 'An automated search gathers the week’s news.' },
      { title: 'Plan', text: 'The calendar sets topic, format and channel.' },
      { title: 'Publish', text: 'Posts go out every Wednesday and Friday.' },
      { title: 'Report', text: 'The numbers shape the next plan.' },
    ],
    images: [],
    resume: [
      'Run LinkedIn, Facebook, and Instagram from content calendar to captions, producing **60+** content pieces on open hardware.',
      'Improved the content research process by creating an automated workflow that gathers and summarizes relevant news, cutting weekly research time by about **75%**.',
      'Communicate with an international client in spoken and written English, and report on performance to plan upcoming content.',
    ],
  },
  {
    id: 'project-smile',
    title: 'Leading the digital team at Project Smile',
    name: 'Project Smile',
    role: 'Digital Team Lead',
    org: 'Project Smile',
    start: '2023-01',
    end: '2025-01',
    area: 'strategy',
    tags: ['Strategy', 'Design'],
    status: 'Live',
    tools: ['facebook'],
    summary: 'For two years I led the digital team and kept its channels moving.',
    story: {
      terrain: ['[ADD: what Project Smile does, and what its channels needed when you started]'],
      route: ['For two years I led the digital team, handled the Meta and Twitter accounts and coordinated work across teams.'],
      find: ['[ADD: one campaign or number from the two years]'],
      forward: ['[ADD: one thing you took from it]'],
    },
    images: [],
    resume: ['Led the digital team for two years, managing the Meta and Twitter accounts and coordinating work across teams.'],
  },
  {
    id: 'merchkins',
    title: 'Merchkins',
    name: 'Merchkins',
    role: 'Marketing',
    location: 'Naga City, PH',
    area: 'strategy',
    tags: ['Strategy', 'Design'],
    status: 'Live',
    links: [{ label: 'Merchkins on Facebook', href: 'https://www.facebook.com/merchkins/' }],
    tools: [],
    summary: 'Marketing for a Naga City platform that helps sellers run their business.',
    story: {
      terrain: [
        'Merchkins, formerly MerchTrack, is a platform from Naga City that helps sellers run their business and brings local creators together.',
      ],
      route: ['I worked on its marketing.', '[ADD: your role and what you made]'],
      find: ['[ADD: any result]'],
      forward: ['[ADD: one thing you took from it]'],
    },
    images: [],
    resume: ['Worked on marketing for a Naga City platform that helps sellers run their business and connects local creators.'],
  },
  {
    id: 'balik-bakawan',
    title: 'Project Balik Bakawan',
    name: 'Balik Bakawan',
    role: 'Project lead',
    location: 'Camarines Sur, PH',
    start: '2026-01',
    end: '2026-01',
    area: 'strategy',
    tags: ['Strategy', 'Data'],
    status: 'Live',
    tools: [],
    summary: 'A community mangrove project, and the funding and teaching that kept it going.',
    story: {
      terrain: [
        'Mangroves protect the coast of Barangay Sabang in Del Gallego. But many residents didn’t know how much they do, and local leaders were paying for the upkeep themselves.',
      ],
      route: [
        'I led the project from planning to evaluation. I wrote the proposals, coordinated with the local government and fishery council, and ran the logistics for a community learning day in January 2026.',
        'I also designed surveys for before and after the session, so we could tell whether it worked.',
      ],
      find: [
        'The project received seed funding from the National Geographic Society and The Nature Conservancy. It has replanted 1,800 saplings and cleared more than 50 bags of trash.',
        'Fifty residents came to the session, and 86% of those who took the test showed a high level of understanding.',
        '[ADD: the funding program’s official name, and one photo with permission from the people in it]',
      ],
      forward: ['People look after what they understand.'],
    },
    facts: [
      { value: '1,800', label: 'saplings replanted' },
      { value: '50', label: 'residents at the session' },
      { value: '86%', label: 'of test takers showed high understanding' },
    ],
    images: [],
    resume: [
      'Led a community mangrove project from proposal to evaluation, with seed funding from the National Geographic Society and The Nature Conservancy.',
      'Coordinated a learning session for **50** residents; **86%** of test takers showed a high level of understanding.',
      'Contributed to **1,800** saplings replanted and **50+** bags of coastal trash collected.',
    ],
  },
  {
    id: 'posters',
    title: 'Posters and interfaces',
    name: 'Posters and UI',
    role: 'Selected work',
    area: 'strategy',
    tags: ['Design'],
    status: 'Live',
    tools: [],
    summary: 'A small gallery, each piece with one line on what it had to achieve.',
    story: {
      terrain: ['Each piece starts with one thing it has to achieve.'],
      route: ['[ADD: six to nine pieces, with the purpose of each]'],
      find: ['[ADD: one finished piece beside its first draft]'],
      forward: [],
    },
    images: [],
    resume: [],
  },
]

export const communication = {
  title: 'Two talks, and many rooms',
  intro: 'Good work still has to be explained.',
  talks: [
    { title: 'First talk, BYTE 2026 Caravan', by: 'ADNU ICTC', detail: '[ADD: topic, date, audience, and a photo or slides]' },
    { title: 'Second talk, BYTE 2026 Caravan', by: 'ADNU ICTC', detail: '[ADD: topic, date, audience, and a photo or slides]' },
  ],
  signs: [
    { skill: 'Public speaking', proof: 'Two talks during the BYTE 2026 Caravan by ADNU ICTC.' },
    { skill: 'Hosting', proof: 'Program host for virtual events at SmartCT.' },
    { skill: 'Presenting', proof: 'One of the final presenters of my mapping externship.', project: 'map-stories' },
    { skill: 'Pitching', proof: '[ADD: what you pitched, where, and any result]' },
  ] as { skill: string; proof: string; project?: string }[],
  resume: ['Gave two talks during the BYTE 2026 Caravan by ADNU ICTC.'],
}

/** Work that sits on the timeline and in the PDF but has no story of its own. */
export const otherWork = [
  {
    name: 'SmartCT',
    role: 'Project Assistant Intern',
    org: 'SmartCT',
    location: 'Remote',
    start: '2025-08',
    end: '2025-11',
    resume: [
      'Coordinated with government stakeholders in high-level positions and hosted virtual program events.',
      'Cleaned project data to correct errors and keep records consistent.',
    ],
  },
]

export const education = {
  degree: 'Bachelor of Science in Computer Science',
  name: 'BS Computer Science',
  school: 'Ateneo de Naga University',
  location: 'Naga City, PH',
  start: '2022-08',
  end: '2026-05',
  note: 'Cum laude, DOST-SEI merit scholar',
  resume: [
    'GPA: **3.62 / 4.00**',
    'Cum Laude, DOST-SEI Merit Scholar',
    'Thesis: *Incorporating Non-Attractor Constraints in Slime Mould Algorithm for Urban Road Network Optimization*.',
  ],
}

export const awards = [
  { title: 'Champion, Hack4Gov 3 (Region V)', by: 'Department of Information and Communications Technology', date: '2024-09' },
  { title: 'Google Project Management Professional Certificate', by: 'Coursera', date: '2026-06' },
  { title: 'Social Media Marketing Certification', by: 'HubSpot' },
] as { title: string; by: string; date?: string }[]

/** Logos link to the projects whose `tools` list includes their id. */
export const tools: { id: string; name: string; area: Area; logo?: string; note?: string }[] = [
  { id: 'excel', name: 'Excel', area: 'data' },
  { id: 'sheets', name: 'Google Sheets', area: 'data', logo: 'googlesheets.svg', note: '[ADD: a project where you used Google Sheets]' },
  { id: 'arcgis', name: 'ArcGIS', area: 'data', logo: 'arcgis.svg' },
  { id: 'n8n', name: 'n8n', area: 'automation', logo: 'n8n.svg' },
  { id: 'python', name: 'Python', area: 'automation', logo: 'python.svg' },
  { id: 'github', name: 'GitHub', area: 'automation', logo: 'github.svg' },
  { id: 'latex', name: 'LaTeX', area: 'automation', logo: 'latex.svg', note: 'Typesets the resume PDF on this site.' },
  { id: 'canva', name: 'Canva', area: 'strategy', note: '[ADD: which projects you made with Canva]' },
  { id: 'linkedin', name: 'LinkedIn', area: 'strategy' },
  { id: 'facebook', name: 'Facebook', area: 'strategy', logo: 'facebook.svg' },
  { id: 'instagram', name: 'Instagram', area: 'strategy', logo: 'instagram.svg' },
  { id: 'hubspot', name: 'HubSpot', area: 'strategy', logo: 'hubspot.svg', note: 'Certified in Social Media Marketing.' },
]

export const skillWords: Record<Area, string[]> = {
  data: ['Data governance', 'classification', 'validation', 'dashboards', 'risk reporting'],
  automation: ['Workflow automation', 'AI tools', 'technical documentation'],
  strategy: ['Content strategy', 'campaign reporting', 'posters', 'UI', 'storytelling'],
}
