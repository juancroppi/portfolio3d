/**
 * ============================================================================
 * CONTENT IN ENGLISH
 * ============================================================================
 * English version of the Pro view and the 7 interactive 3D signs.
 * It must keep the same structure as `profileData.es.ts` (TypeScript enforces it).
 * Shared contact and identity data lives in `profileShared.ts`.
 */
import { SHARED_PROFILE } from './profileShared';
import type { PortfolioContent } from './profileTypes';

const { fullName, location } = SHARED_PROFILE;

export const PROFILE_EN: PortfolioContent = {
  // ==========================================================================
  // GENERAL | Identity (Pro view: header, hero and location line)
  // ==========================================================================
  info: {
    brandHandle: SHARED_PROFILE.brandHandle,
    fullName,
    role: 'Full-Stack Software Engineer (Backend Heavy)',
    bio: 'Full-Stack Developer (Backend Heavy) with experience building enterprise applications with .NET, Node.js, React, Angular, PHP, MySQL and SQL Server. Focused on system migrations, API integrations, databases, AI agents and infrastructure.',
    metaLine: 'Alta Gracia, Córdoba, Argentina · Systems Engineering (UTN)',
    location,
  },

  // ==========================================================================
  // GENERAL | Contact (Pro view contact section + 3D lake phone)
  // ==========================================================================
  contact: {
    intro:
      'Available for technical consultations, projects and job opportunities. Professional references available upon request.',
    email: SHARED_PROFILE.email,
    phone: SHARED_PROFILE.phone,
    linkedinLabel: SHARED_PROFILE.linkedinLabel,
    linkedinUrl: SHARED_PROFILE.linkedinUrl,
  },

  // ==========================================================================
  // PRO VIEW | Experience
  // ==========================================================================
  experience: [
    {
      period: '12/2026 — Present',
      role: 'Software Developer',
      company: 'Ministry of Infrastructure and Public Services · Córdoba, Argentina',
      summary:
        'Software development for the Ministry of Infrastructure and Public Services of the Province of Córdoba.',
      stack: '.NET · React · Python · SQL Server',
    },
    {
      period: '02/2025 — 11/2026',
      role: 'SSR Fullstack Developer',
      company: 'Innovus · Córdoba, Argentina',
      summary:
        'Development and maintenance of enterprise platforms: payroll management under Costa Rican regulations (Kuanta Payroll 360), AI-agent coaching (Reinventate), migration from Visual Fox to .NET Core 8 and Angular (Aipem SecCloud and Technical Service), foreign trade (Silchron), a veterinary laboratory (AcVet), e-commerce with electronic invoicing (DDI / CSR Repuestos) and WhatsApp flows using the Meta API (Omini - Bipi).',
      stack: '.NET Core 8 · Node.js · React · Angular · PHP · SQL Server · MySQL',
    },
    {
      period: '11/2022 — 02/2025',
      role: 'Junior Fullstack Developer – Programming Analyst',
      company: 'Neps · Córdoba, Argentina',
      summary:
        'Design and development of high-impact systems: a web appointment system built from scratch for 75,000+ patients (SEP), a medical and administrative system integrated with Apross for 29 regional offices (Monte Albán - SEP), academic management and teacher invoicing (IUCBC), and an inventory and municipal task system (Evolt).',
      stack: '.NET Core 8 · .NET Framework · Blazor · Entity Framework · JavaScript · MySQL',
    },
  ],

  // ==========================================================================
  // PRO VIEW | Selected projects
  // ==========================================================================
  projects: [
    {
      name: 'Kuanta — Payroll 360',
      stack: 'Node.js · React',
      description:
        'Built a payroll management platform for monthly settlements and employee payments under Costa Rican labor regulations. Fullstack development with React and Node.js.',
      org: 'innovus',
    },
    {
      name: 'Reinventate',
      stack: 'Node.js · React · AI Agents',
      description:
        'Coaching website powered by AI agents where users can create, configure and sell their own agent, or hire someone else’s agent. Fullstack development with React and Node.js.',
      org: 'innovus',
    },
    {
      name: 'Aipem — SecCloud',
      stack: '.NET Core 8 · Angular · SQL Server',
      description:
        'Full migration and new feature implementation for a corporate security management system: security posts, objectives, employees and hours, scheduling and attendance. Migrated from Visual Fox to .NET Core 8 and Angular, with SQL Server.',
      org: 'innovus',
    },
    {
      name: 'Aipem — Technical Service',
      stack: '.NET Core 8 · Angular · SQL Server',
      description:
        'Designed and implemented a new technical service module inside Aipem’s security system to manage service requests across clients, objectives and branches.',
      org: 'innovus',
    },
    {
      name: 'Silchron',
      stack: 'PHP · Angular · MySQL',
      description:
        'Maintenance of export/import management software covering countries such as Chile, Argentina and Germany.',
      org: 'innovus',
    },
    {
      name: 'Balestrini — AcVet',
      stack: 'Node.js · React · MySQL',
      description:
        'Veterinary lab management system covering clients, patients, treatments and results.',
      org: 'innovus',
    },
    {
      name: 'DDI / CSR Auto Parts',
      stack: 'PHP · React · APIs · E-invoicing',
      description:
        'Adapted an ecommerce platform to the needs of two automotive and truck parts clients, integrating external APIs and electronic invoicing.',
      org: 'innovus',
    },
    {
      name: 'Omini — Bipi',
      stack: 'PHP · Blade · Meta WhatsApp API',
      description:
        'Improvements to a business messaging management system with conversation and request flows, connected to the Meta WhatsApp API.',
      org: 'innovus',
    },
    {
      name: 'IUCBC',
      stack: '.NET Framework · JavaScript · MySQL · Entity Framework',
      description:
        'Management system for teachers, students and logs, including teaching hours, billing, assessments and grades.',
      org: 'neps',
    },
    {
      name: 'Monte Albán — SEP (29 regional offices)',
      stack: '.NET Framework · Entity Framework · JavaScript · MySQL',
      description:
        'Administrative, appointment, medical management, settlement and patient care system for the medical area of Córdoba’s public employees union (29 offices), integrated with Apross.',
      org: 'neps',
    },
    {
      name: 'Web appointment system — SEP (75,000+ users)',
      stack: '.NET Core 8 · JavaScript · Bootstrap · MySQL',
      description:
        'Online appointment system so patients (75,000+ users) can book appointments, designed and built from scratch following design patterns.',
      org: 'neps',
    },
    {
      name: 'Evolt',
      stack: 'Blazor · .NET Core 8 · MySQL',
      description:
        'Municipal system for inventory management, yard organization and task assignment.',
      org: 'neps',
    },
    {
      name: '40/15 Padel',
      stack: 'PHP · Angular · MySQL · WhatsApp Bot',
      description:
        'End-to-end management system for a padel club: court scheduling, tournaments, classes, coaches, pricing and bookings. Includes an automated WhatsApp bot that replies with available slots and lets customers book, cancel or reschedule without a human in the loop.',
      org: 'independent',
    },
    {
      name: 'Portfolio World (this site)',
      stack: 'React · TypeScript · Three.js · Vite',
      description:
        'Interactive Low Poly 3D world with modular architecture, PC and touch controls, guided tour, character customization and an alternative technical portfolio view.',
      org: 'independent',
    },
  ],

  // ==========================================================================
  // PRO VIEW | Education
  // ==========================================================================
  education: [
    {
      period: '2022 — Present',
      degree: 'Information Systems Engineering',
      institution: 'National Technological University (UTN) · Córdoba, Argentina',
    },
    {
      period: '2015 — 2021',
      degree: 'Technician in Personal and Professional Computing',
      institution: 'El Obraje Private Institute · Córdoba, Argentina',
    },
  ],

  // ==========================================================================
  // PRO VIEW | Technical stack
  // ==========================================================================
  stack: [
    {
      label: 'Backend',
      items: '.NET Core 8, .NET Framework, Node.js, PHP, Laravel, Python, Entity Framework, REST APIs',
    },
    {
      label: 'Frontend',
      items: 'React, Angular, Blazor, JavaScript, TypeScript, CSS, Bootstrap, Blade',
    },
    {
      label: 'Databases',
      items: 'SQL Server, MySQL, relational modeling, legacy system migrations',
    },
    {
      label: 'Tools & Other',
      items: 'Git, GitHub, BitBucket, Jira, Trello, Slack, AI agents, Infrastructure',
    },
    {
      label: 'Languages',
      items: 'Spanish (Native) · English (Intermediate)',
    },
  ],

  // ==========================================================================
  // 3D VIEW | HTML windows of the signs and interactive objects
  // ==========================================================================
  panels: {
    // Central meadow | Welcome sign (at the start)
    'content-welcome': {
      id: 'content-welcome',
      title: 'Welcome sign',
      subtitle: `${fullName} · Full-Stack (Backend Heavy)`,
      categoryLabel: 'Introduction',
      sectorLabel: 'Central meadow',
      summary: `Welcome to Portfolio World. I'm ${fullName}, a Full-Stack developer focused on backend, based in ${location}.`,
      sections: [
        {
          heading: 'Professional profile',
          body: 'Experience building and maintaining enterprise applications with .NET, Node.js, React, Angular, PHP, MySQL and SQL Server, covering migrations, API integrations, AI agents and infrastructure.',
        },
        {
          heading: 'How to explore this world',
          body: 'Explore the five sectors (Meadow, Forest, Lake, Mountains and Lookout) to discover projects, the technical stack, work experience, architecture and contact channels.',
        },
      ],
      stageNote: 'Tip: you can switch between the 3D world and the classic technical view from Settings.',
    },

    // Lake (grove) | Laptop on a desk (Projects)
    'content-projects': {
      id: 'content-projects',
      title: 'Laptop',
      subtitle: 'Featured projects in production',
      categoryLabel: 'Projects',
      sectorLabel: 'Lake (grove)',
      summary: 'A selection of enterprise systems and web platforms built at Innovus and Neps.',
      sections: [
        {
          heading: 'Web appointment system — SEP (75,000+ users)',
          body: 'Online medical appointment system designed from scratch with design patterns (.NET Core 8, JavaScript, Bootstrap, MySQL) for SEP Córdoba members.',
        },
        {
          heading: 'Aipem — SecCloud & Technical Service',
          body: 'Full migration from Visual Fox to .NET Core 8, Angular and SQL Server for security, surveillance, attendance and technical service request management.',
        },
        {
          heading: 'Reinventate & Kuanta Payroll 360',
          body: 'An AI-agent coaching platform with configurable agents (Reinventate) and a payroll and settlement system under Costa Rican regulations (Kuanta), both built with React and Node.js.',
        },
      ],
      stageNote:
        'I also worked on Silchron (foreign trade), AcVet, DDI/CSR Repuestos (e-commerce + electronic invoicing) and Omini - Bipi (Meta WhatsApp API).',
    },

    // Forest (north clearing) | Explorer backpack (Skills)
    'content-skills': {
      id: 'content-skills',
      title: 'Explorer backpack',
      subtitle: 'Technology stack and tools',
      categoryLabel: 'Skills',
      sectorLabel: 'Forest (north clearing)',
      summary: 'Technologies, databases and tools I use every day in production environments.',
      sections: [
        {
          heading: 'Backend & Databases',
          body: '.NET Core 8, .NET Framework, Entity Framework, Node.js, PHP, Laravel, SQL Server and MySQL.',
        },
        {
          heading: 'Frontend',
          body: 'React, Angular, Blazor, JavaScript, TypeScript, Bootstrap and Blade.',
        },
        {
          heading: 'Tools & Languages',
          body: 'Git, GitHub, BitBucket, Jira, Trello and Slack. Languages: Spanish (native) and English (intermediate).',
        },
      ],
      stageNote: 'Backend Heavy focus with full-stack capability and infrastructure skills.',
    },

    // Forest (south clearing) | Journey logbook (Experience and Education)
    'content-about': {
      id: 'content-about',
      title: 'Journey logbook',
      subtitle: 'Work experience and academic background',
      categoryLabel: 'Journey',
      sectorLabel: 'Forest (south clearing)',
      summary:
        'More than 3 years building enterprise software in engineering teams, combining professional work with university studies.',
      sections: [
        {
          heading: 'Ministry of Infrastructure and Public Services · Software Developer (12/2026 – Present)',
          body: 'Software development for the Ministry of Infrastructure and Public Services of the Province of Córdoba.',
        },
        {
          heading: 'Innovus · SSR Fullstack (02/2025 – 11/2026)',
          body: 'Development of SaaS platforms, migrations of legacy systems to .NET Core 8, API integrations (Meta WhatsApp, electronic invoicing) and development of AI agents.',
        },
        {
          heading: 'Neps · Junior Fullstack / Analyst (11/2022 – 02/2025)',
          body: 'Large-scale systems for the SEP (29 regional offices, connected to Apross and the web appointment system for 75,000+ users), IUCBC and municipal management (Evolt).',
        },
        {
          heading: 'Education',
          body: 'Information Systems Engineering — UTN Córdoba (2022 – Present). Technician in Personal and Professional Computing — El Obraje Private Institute (2015 – 2021).',
        },
      ],
      stageNote: 'Professional references from the CEOs of Innovus and Neps are available upon request.',
    },

    // Lake (dock) | Contact phone
    'content-contact': {
      id: 'content-contact',
      title: 'Contact phone',
      subtitle: 'Direct communication channels',
      categoryLabel: 'Contact',
      sectorLabel: 'Lake (dock)',
      summary:
        'Want to talk about a project, a backend/full-stack position or a collaboration? These are my direct channels:',
      sections: [
        {
          heading: 'Email & Phone',
          body: `${SHARED_PROFILE.email} · ${SHARED_PROFILE.phone}`,
        },
        {
          heading: 'LinkedIn & Location',
          body: `www.${SHARED_PROFILE.linkedinLabel} · ${location}.`,
        },
      ],
      stageNote: 'In the technical view you can click the email and LinkedIn links directly.',
    },

    // Mountains | Architecture board
    'content-architecture': {
      id: 'content-architecture',
      title: 'Architecture board',
      subtitle: 'System design, migrations and integrations',
      categoryLabel: 'Architecture',
      sectorLabel: 'Mountains',
      summary:
        'Experience solving real architecture problems, migrating legacy platforms and designing for scalability.',
      sections: [
        {
          heading: 'Migrations and design from scratch',
          body: 'Full migration of Visual Fox systems to .NET Core 8 + Angular + SQL Server (Aipem SecCloud), and design from scratch with patterns for 75,000+ users (SEP web appointment system).',
        },
        {
          heading: 'Integrations and AI',
          body: 'Integrations with Apross, the Meta WhatsApp API, electronic invoicing, infrastructure deployment and development of AI-agent platforms.',
        },
      ],
      stageNote: 'This 3D portfolio is built with React, TypeScript, Three.js (R3F) and Zustand.',
    },

    // Lookout | Panoramic camera (Executive summary)
    'content-gallery': {
      id: 'content-gallery',
      title: 'Panoramic camera',
      subtitle: 'Elevated lookout · Executive summary',
      categoryLabel: 'Summary',
      sectorLabel: 'Lookout',
      summary: `From the highest point of the map, a quick look at the professional profile of ${fullName}.`,
      sections: [
        {
          heading: 'Summary in one line',
          body: 'Full-Stack Developer (Backend Heavy) · .NET Core 8, Node.js, React, Angular, SQL Server & MySQL · Information Systems Engineering student (UTN).',
        },
        {
          heading: 'About Portfolio World',
          body: 'Designed as an interactive Low Poly tour optimized for desktop and mobile, with a direct technical view in terminal style.',
        },
      ],
      stageNote: 'Thanks for exploring the whole map all the way to the Lookout!',
    },
  },

  // ==========================================================================
  // 3D VIEW | Name and short description of each interactive object
  // ==========================================================================
  objects: {
    'obj-welcome-sign': {
      name: 'Welcome sign',
      shortDescription: 'Starting guide for the Portfolio World tour',
    },
    'obj-workstation-laptop': {
      name: 'Laptop',
      shortDescription: 'Featured projects and interactive demos',
    },
    'obj-explorer-backpack': {
      name: 'Explorer backpack',
      shortDescription: 'Technologies, tools and way of working',
    },
    'obj-forest-book': {
      name: 'Journey logbook',
      shortDescription: 'Professional experience and education',
    },
    'obj-dock-phone': {
      name: 'Contact phone',
      shortDescription: 'Direct contact channels and social links',
    },
    'obj-mountain-board': {
      name: 'Architecture board',
      shortDescription: 'System design and technical decisions',
    },
    'obj-mirador-camera': {
      name: 'Panoramic camera',
      shortDescription: 'Overview and portfolio gallery',
    },
  },
};
