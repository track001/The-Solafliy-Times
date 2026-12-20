export const CURRENT_PUZZLE = 'https://www.janestreet.com/puzzles/current-puzzle/';
export const PUZZLE_ARCHIVE = 'https://www.janestreet.com/puzzles/archive/';

const general = [
  ['First look', 'Read the original wording twice. Separate what is given, what is explicitly required, and what you are assuming. Write the goal in your own words.'],
  ['Find structure', 'Try a small case or isolate one part. Look for symmetry, repeated patterns, constraints, and quantities that remain unchanged.'],
  ['Test your approach', 'Track which observations are deductions and which are guesses. Check each candidate against the original constraints before committing to it.']
];
const shadowboxing = [
  ['First look', 'Start with the photograph and printable sheets rather than trying to interpret the whole image at once. Inventory the numbers, marks, shapes, and layout of each sheet.'],
  ['Find structure', 'Work on one grid at a time. Ask whether its arrangement reminds you of a familiar logic puzzle or an older puzzle from the archive. Note what you can establish without deciding how the sheets relate.'],
  ['Test your approach', 'When you have made progress independently, compare the sheets carefully. Keep track of dimensions, orientations, repeated markings, and any assumptions. Ask what evidence would rule out a proposed interpretation.']
];
export function hintsFor(puzzle) {
  return puzzle?.month === '2026-12' && puzzle?.title?.trim().toLowerCase() === 'shadowboxing'
    ? {specific: true, prompts: shadowboxing} : {specific: false, prompts: general};
}
export function puzzleStatus(puzzle, now = Date.now()) {
  const checked = Date.parse(puzzle?.checkedAt);
  const fresh = puzzle?.status === 'verified' && Number.isFinite(checked) && now-checked < 48*3600000 && checked <= now+86400000;
  const detected = Date.parse(puzzle?.detectedAt);
  return {fresh, newlyDetected: fresh && Number.isFinite(detected) && detected <= now && now-detected < 7*86400000};
}
export function validPuzzle(puzzle) {
  return puzzle?.schema === 1 && typeof puzzle.title === 'string' && puzzle.title.trim().length > 0 && puzzle.title.length <= 180 &&
    /^20\d{2}-(0[1-9]|1[0-2])$/.test(puzzle.month) && Number.isFinite(Date.parse(puzzle.checkedAt)) &&
    ['verified','retained'].includes(puzzle.status);
}
