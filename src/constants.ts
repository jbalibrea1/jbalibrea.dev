export interface GiscusConfig {
  id: string;
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  mapping: string;
  reactionsEnabled: string;
  emitMetadata: string;
  inputPosition: string;
  lang: string;
  loading: string;
}

export const GISCUS: GiscusConfig = {
  id: 'comments',
  repo: 'jbalibrea1/jbalibrea.dev',
  repoId: 'R_kgDOMIkSww',
  category: 'q&a',
  categoryId: 'DIC_kwDOMIkSw84CqS14',
  mapping: 'pathname',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  lang: 'es',
  loading: 'lazy',
};

// Partido a propósito: `RevealEmail.astro` lo une en el navegador
export const CONTACT_EMAIL = {
  user: 'hola',
  domain: 'jbalibrea.dev',
} as const;
