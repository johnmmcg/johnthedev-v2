/* A drawn mark for each skill, in a 64 by 64 box: ink lines, white, and one color from
   --mark. */
const W = `fill="#fffdf8"`;
const M = `fill="var(--mark)"`;

export const marks: Record<string, string> = {
  "design-agency": `<rect ${W} x="5" y="16" width="15" height="32" rx="3"/><rect ${M} x="24.500" y="10" width="15" height="44" rx="3"/><rect ${W} x="44" y="16" width="15" height="32" rx="3"/><path d="M28 32l3 3.500 5-6.500"/>`,
  conductor: `<path d="M20 45L45 9"/><path ${M} d="M12 57c-3-4 1-11 6-13l4 3c0 6-5 13-10 10z"/><path d="M34 47a12 12 0 0 0 12-12M36 56a21 21 0 0 0 20-21"/>`,
  gavel: `<path ${M} d="M22 22l14-14 13 13-14 14z"/><path d="M18 24l15 15M38 6l14 14M27 32L9 50"/><path ${W} d="M32 50h24v7H32z"/>`,
  verify: `<rect ${W} x="15" y="5" width="34" height="54" rx="6"/><path d="M28 11h8"/><circle ${M} cx="32" cy="34" r="11"/><path d="M27 34.500l3.500 3.500 6.500-7.500"/>`,
  "figjam-review": `<rect ${W} x="5" y="11" width="46" height="42" rx="4"/><path d="M12 45l10-13 8 9 5-5 9 9"/><path ${M} d="M47 5a12 12 0 0 1 12 12c0 8-12 18-12 18S35 25 35 17A12 12 0 0 1 47 5z"/><path d="M43 17h8"/>`,
  backburner: `<path d="M22 6c-4 4 4 6 0 10M34 6c-4 4 4 6 0 10"/><path ${W} d="M10 24h36v14a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z"/><path d="M5 24h46M46 30h13"/><path ${M} d="M28 50c4 3 5 5 5 7 0 3-2 4-5 4s-5-1-5-4c0-2 1-4 5-7z" stroke-width="2.400"/>`,
  dream: `<path ${M} d="M40 8a25 25 0 1 0 16 38A21 21 0 0 1 40 8z"/><path d="M46 15h9l-9 11h9M36 30h6l-6 7h6"/>`,
  "character-art": `<path ${W} d="M16 26c0-12 7-17 16-17s16 5 16 17v9c0 12-7 21-16 21s-16-9-16-21z"/><path fill="currentColor" d="M14 28c-2-14 6-22 18-22s20 8 18 22c-3-3-4-7-5-10-8 2-19 2-26 0-1 3-2 7-5 10z"/><path d="M19 33l3-4h5l3 4-3 5h-5zM34 33l3-4h5l3 4-3 5h-5zM30 33h4" stroke="#c8785a"/><path d="M26 47c4 3 8 3 12 0"/>`,
};
