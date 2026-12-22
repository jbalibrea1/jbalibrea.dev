export interface Github {
  title: string;
  repoUrl?: string;
  publicUrl?: string;
  pinned?: boolean;
  inDevelopment?: boolean;
  /** Página propia que cuenta el proyecto */
  caseUrl?: string;
  /** Cómo está probado */
  testing?: string;
  description: string;
  tags: string[];
}
