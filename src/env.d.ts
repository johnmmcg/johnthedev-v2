/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** False on the live site (astro.config). */
  readonly REVIEW: boolean;
}
