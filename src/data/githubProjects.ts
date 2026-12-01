import type { Github } from '@/interfaces/Github';

export const githubProjects: Github[] = [
  {
    title: 'Reservas & Esperas',
    repoUrl: 'https://github.com/jbalibrea1/reservas-esperas',
    publicUrl: 'https://reservas.jbalibrea.dev',
    pinned: true,
    description:
      '📅 Reserva de citas y lista de espera inteligente para peluquerías y barberías. Mobile-first, reserva sin registro, enlace anti no-show, panel de administración y PWA.',
    tags: [
      'React',
      'TypeScript',
      'Elysia',
      'PostgreSQL',
      'Drizzle',
      'Tailwind',
      'shadcn',
    ],
  },
  {
    title: 'Falta Uno (padel-community)',
    repoUrl: 'https://github.com/jbalibrea1/padel-community',
    publicUrl: 'https://padel-pre.jbalibrea.dev/',
    pinned: true,
    description:
      '🎾 Plataforma para organizar partidos de pádel entre amigos: grupos, invitaciones, inscripción con lista de espera y elección de plaza en la pista.',
    tags: [
      'TanStack Start',
      'React',
      'TypeScript',
      'PostgreSQL',
      'Drizzle',
      'Supabase',
      'shadcn',
    ],
  },
  {
    title: 'shortener generator',
    repoUrl: 'https://github.com/jbalibrea1/shortener',
    publicUrl: 'https://sh.jbalibrea.dev',
    pinned: true,
    description:
      "✂️  Acortador de URL's con QR, genera urls únicas como /XyZpwd junto con su QR 😉. Creado con Next.js + shadcn, Node.js, Express y MongoDB",

    tags: ['Next.js', 'Node.js', 'Express', 'MongoDB', 'shadcn'],
  },
  {
    title: 'jbalibrea.dev - Portfolio',
    repoUrl: 'https://github.com/jbalibrea1/jbalibrea.dev',
    description:
      '🚀 Portfolio personal construido con Astro, TypeScript, React y TailwindCSS',
    tags: ['TypeScript', 'Astro', 'Tailwind', 'React', 'Portfolio'],
  },
  {
    title: 'dotfiles',
    repoUrl: 'https://github.com/jbalibrea1/dotfiles',
    description: '✨ Mis dotfiles personales para Nvim, Tmux, i3 y más',
    tags: ['linux', 'lua', 'dotfiles', 'Nvim', 'tmux'],
  },
  {
    title: 'shortener api in different languages',
    repoUrl: 'https://github.com/jbalibrea1/short-url-back',
    pinned: true,
    description: '🌍 API para acortar URLs escrita tanto en express como en Go',
    tags: ['Go', 'Node.js', 'Express'],
  },
  {
    title: 'IdealistaWatch',
    repoUrl: 'https://github.com/borjamorenoMurciaeduca/proyecto-final-daw',
    publicUrl: 'https://ideal.jbalibrea.dev',
    pinned: true,
    description:
      '🏡 Aplicación web para monitorear precios y propiedades de Idealista de manera privada. Permite agregar notas y compartirlas de forma pública o privada. Usuario y contraseña test:test.',
    tags: ['React', 'Laravel', 'MUI', 'MySQL', 'Clean architecture', 'Python'],
  },
  {
    title: 'TODO CS50',
    repoUrl: 'https://github.com/jbalibrea1/cs50-project',
    pinned: true,
    description:
      '📝 Pequeño proyecto TODO creado con Flask, utilizando templates jinja y SQLite como base de datos',
    tags: ['Flask', 'SQLite', 'Bootstrap'],
  },
  {
    title: 'GO',
    repoUrl: 'https://github.com/jbalibrea1/go',
    description: 'Initials go examples',
    tags: ['Go'],
  },
  {
    title: 'Full Stack Open - Deep Dive into Modern Web Development',
    repoUrl: 'https://github.com/jbalibrea1/fullstackopen',
    description: '🧾 Mis soluciones al curso Full Stack Open',
    tags: ['React', 'TypeScript', 'MongoDB', 'Node.js', 'GraphQL', 'Express'],
  },
];

export default githubProjects;
