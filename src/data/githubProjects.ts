import type { Github } from '@/interfaces/Github';

export const githubProjects: Github[] = [
  {
    title: 'Panel 3D',
    caseUrl: '/repositories/panel-3d',
    testing: 'Tests unitarios en CI y E2E con Playwright',
    publicUrl: 'https://3d.jbalibrea.dev',
    description:
      'PWA multi-tenant para talleres de impresión 3D: cálculo real de costes de fabricación, inventario de modelos y filamento, presupuestos compartibles con PDF en navegador y cola de producción.',
    tags: [
      'React',
      'TypeScript',
      'TanStack Router',
      'Elysia',
      'Bun',
      'PostgreSQL',
      'Drizzle',
      'PWA',
    ],
  },
  {
    title: 'Reservas & Esperas',
    inDevelopment: true,
    testing: 'Tests automatizados en CI',
    publicUrl: 'https://reservas.jbalibrea.dev',
    pinned: true,
    description:
      'Aplicación mobile-first y PWA de reservas y lista de espera inteligente para peluquerías y barberías: reserva sin registro, enlace anti no-show y panel de administración.',
    tags: [
      'React',
      'TypeScript',
      'TanStack Router',
      'Elysia',
      'Bun',
      'PostgreSQL',
      'Drizzle',
    ],
  },
  {
    title: 'Falta Uno',
    inDevelopment: true,
    testing: 'Tests unitarios y de integración en CI, E2E con Playwright',
    publicUrl: 'https://padel-pre.jbalibrea.dev/',
    pinned: true,
    description:
      'Plataforma para organizar partidos de pádel entre amigos con grupos por roles, invitaciones, inscripción atómica con lista de espera, elección visual de plaza en pista y notificaciones push.',
    tags: [
      'React',
      'TypeScript',
      'TanStack Router',
      'Elysia',
      'Bun',
      'PostgreSQL',
      'Drizzle',
      'Supabase',
    ],
  },
  {
    title: 'Shortener',
    inDevelopment: true,
    testing: 'Tests unitarios y de integración en CI',
    publicUrl: 'https://sh.jbalibrea.dev',
    pinned: true,
    description:
      'Acortador de URLs con analítica de clics, códigos QR y panel de administración. Redirecciones 302 servidas desde caché en Redis con ingesta asíncrona de métricas y previews mediante Redis Streams y un worker dedicado.',
    tags: [
      'React',
      'TypeScript',
      'TanStack Router',
      'Elysia',
      'Bun',
      'PostgreSQL',
      'Redis',
      'Drizzle',
    ],
  },
  {
    title: 'Shortener API (Go & Express)',
    repoUrl: 'https://github.com/jbalibrea1/short-url-back',
    pinned: true,
    description:
      'API REST para acortar URLs implementada en paralelo en Go y Node.js/Express para comparar arquitectura y rendimiento.',
    tags: ['Go', 'Node.js', 'Express'],
  },
  {
    title: 'jbalibrea.dev - Portfolio',
    repoUrl: 'https://github.com/jbalibrea1/jbalibrea.dev',
    description:
      'Portfolio personal y blog técnico construido con Astro, TypeScript, Tailwind CSS y Pagefind.',
    tags: ['TypeScript', 'Astro', 'Tailwind', 'React', 'Portfolio'],
  },
  {
    title: 'dotfiles',
    repoUrl: 'https://github.com/jbalibrea1/dotfiles',
    description:
      'Configuración personal de entorno Linux para Neovim, Tmux, i3 y utilidades de terminal.',
    tags: ['Linux', 'Lua', 'dotfiles', 'Neovim', 'tmux'],
  },
  {
    title: 'IdealistaWatch',
    repoUrl: 'https://github.com/borjamorenoMurciaeduca/proyecto-final-daw',
    publicUrl: 'https://ideal.jbalibrea.dev',
    description:
      'Aplicación web para monitorear precios y propiedades de Idealista de forma privada, añadir notas y compartir listados (proyecto final de DAW, desarrollado en equipo).',
    tags: ['React', 'Laravel', 'MUI', 'MySQL', 'Clean architecture', 'Python'],
  },
];

export default githubProjects;
