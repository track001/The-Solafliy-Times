export const CURRENT_PUZZLE = 'https://www.janestreet.com/puzzles/current-puzzle/';
export const PUZZLE_ARCHIVE = 'https://www.janestreet.com/puzzles/archive/';

const general = [
  ['First look', 'Read the original wording twice. Separate what is given, what is explicitly required, and what you are assuming. Write the goal in your own words.'],
  ['Find structure', 'Try a small case or isolate one part. Look for symmetry, repeated patterns, constraints, and quantities that remain unchanged.'],
  ['Test your approach', 'Track which observations are deductions and which are guesses. Check each candidate against the original constraints before committing to it.']
];
export function hintsFor(puzzle,practice=false,profile=null) {
 if(practice&&puzzle?.month==='2026-12'&&puzzle.title==='Shadowboxing')return {specific:true,prompts:[
  ['Read the two notes together','The photograph matters. One note mentions extra puzzles and the other mentions a short phrase. Write down two questions. What does each grid do on its own? What could the five results do together?'],
  ['Make a key for the five sheets','Start with the sheet with thick outlines. Trace one enclosed region and count its cells. On a separate sheet, list the symbols you see, such as arrows, squares, or numbers. Don’t assume all five grids follow the same rule.'],
  ['Test a connection','Count rows and columns on each sheet before stacking them. For two grids that seem related, mark a few matching positions and try lowering the top layer’s opacity. If one alignment looks promising, check it somewhere else before trusting it.']
 ]}
 if(practice&&profile)return {specific:true,prompts:[
  ['Make a table', 'Start a row with these headings in your notebook. '+profile.columns.join(', ')+'. Fill in just one example from the puzzle.'],
  [profile.title,profile.guidance],general[2]
 ]}
 return {specific:false,prompts:general}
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
