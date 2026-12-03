// Central configuration constants for FOLDLINE Broadsheet Press.

export const EDITION_STRIP_COUNT = 10;
export const TWIN_SEAM_MULTIPLIER = 3;
export const STANDARD_SEAM_MULTIPLIER = 1;
export const MAX_STREAK_TIER = 3;
export const MIN_WORD_LENGTH = 3;

export const STAGE_LOGICAL_WIDTH = 1232;
export const STAGE_LOGICAL_HEIGHT = 344;

export const PRESS_PALETTE = Object.freeze({
  walnutDark: '#2C1B10',
  walnutMid: '#3A2618',
  walnutWarm: '#523622',
  paperCream: '#F6EFE2',
  paperBright: '#FBF7EE',
  paperRecessed: '#EDE2CE',
  paperPleatLeft: '#E2D3B8',
  paperPleatRight: '#D2BE9D',
  paperEdge: '#B9A382',
  inkDeep: '#191715',
  inkMuted: '#4A3F35',
  inkFaint: '#6B5B4B',
  vermilion: '#C83228',
  vermilionDark: '#8F1F18',
  vermilionSoft: '#FCECE9',
  emerald: '#1E6B4B',
  emeraldDark: '#134A33',
  emeraldSoft: '#E6F4EC',
  brass: '#B58428',
  brassBright: '#D8A33B',
  brassSoft: '#FBF3DF',
});

export const EDITION_GRADES = Object.freeze([
  { minScore: 4000, title: 'MASTER BOOKBINDER', seal: 'GOLD COLOPHON' },
  { minScore: 3000, title: 'CHIEF TYPESETTER', seal: 'VERMILION PROOF' },
  { minScore: 2000, title: 'JOURNEYMAN PRESSMAN', seal: 'BRASS IMPRINT' },
  { minScore: 1000, title: 'APPRENTICE FOLDER', seal: 'FIRST GALLEY' },
  { minScore: 0, title: 'PAPER CUTTER', seal: 'PRESS TRIAL' },
]);

export function resolveEditionGrade(score) {
  for (const tier of EDITION_GRADES) {
    if (score >= tier.minScore) return tier;
  }
  return EDITION_GRADES[EDITION_GRADES.length - 1];
}
