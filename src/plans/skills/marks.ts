/* A drawn mark for each skill, in a 64 by 64 box: ink lines, white, and one color from
   --mark. */
const W = `fill="#fffdf8"`;
const M = `fill="var(--mark)"`;

export const marks: Record<string, string> = {
  "design-agency": `<rect ${W} x="5" y="16" width="15" height="32" rx="3"/><rect ${M} x="24.500" y="10" width="15" height="44" rx="3"/><rect ${W} x="44" y="16" width="15" height="32" rx="3"/><path d="M28 32l3 3.500 5-6.500"/>`,
  conductor: `<path d="M20 45L45 9"/><path ${M} d="M12 57c-3-4 1-11 6-13l4 3c0 6-5 13-10 10z"/><path d="M34 47a12 12 0 0 0 12-12M36 56a21 21 0 0 0 20-21"/>`,
  gavel: `<path ${M} d="M22 22l14-14 13 13-14 14z"/><path d="M18 24l15 15M38 6l14 14M27 32L9 50"/><path ${W} d="M32 50h24v7H32z"/>`,
  "address-review": `<path ${W} d="M9 10h46a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H30L18 55V44H9a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z"/><path d="M22 27l7 7 14-15" stroke="var(--deep)" stroke-width="4"/>`,
  "experiment-sign-off": `<path ${W} d="M25 7h14M28 7v17L12 50c-2 4 0 7 4 7h32c4 0 6-3 4-7L36 24V7"/><path ${M} d="M20 38h24l8 12c2 4 0 7-4 7H16c-4 0-6-3-4-7z"/>`,
  dream: `<path ${M} d="M40 8a25 25 0 1 0 16 38A21 21 0 0 1 40 8z"/><path d="M46 15h9l-9 11h9M36 30h6l-6 7h6"/>`,
  "catch-up": `<circle ${W} cx="33" cy="33" r="23"/><path d="M33 18v15l10 7"/><path d="M10 14v12h12" /><path d="M10.500 26A23 23 0 0 1 33 10"/>`,
  todo: `<rect ${W} x="10" y="6" width="44" height="52" rx="5"/><path d="M18 20l4 4 6-8M18 38l4 4 6-8" stroke="var(--deep)" stroke-width="4"/><path d="M35 21h12M35 39h12"/>`,
  "character-art": `<path ${W} d="M16 26c0-12 7-17 16-17s16 5 16 17v9c0 12-7 21-16 21s-16-9-16-21z"/><path fill="currentColor" d="M14 28c-2-14 6-22 18-22s20 8 18 22c-3-3-4-7-5-10-8 2-19 2-26 0-1 3-2 7-5 10z"/><path d="M19 33l3-4h5l3 4-3 5h-5zM34 33l3-4h5l3 4-3 5h-5zM30 33h4" stroke="#c8785a"/><path d="M26 47c4 3 8 3 12 0"/>`,
  "john-mode": `<rect ${M} x="5" y="17" width="54" height="30" rx="15"/><circle ${W} cx="44" cy="32" r="10"/><path d="M15 32h12"/>`,
};
