/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /* The sections of a page that isn't the homepage (data/site.ts). */
    sections?: readonly import("./data/site").SectionInfo[];
  }
}
