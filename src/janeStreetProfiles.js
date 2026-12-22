// Original study scaffolds, reviewed against the corresponding official solutions.
// No candidate values or solved boards are stored here. Only reveal for archived editions.
const profiles = {
  "2026-11": [
    "Letter groups",
    "Group|Image cue|Candidate words|Letter difference|Position",
    "Try forming related groups, track surplus and missing letters, then test a spatial ordering. Keep the final extraction for your own attempt."
  ],
  "2026-10": [
    "Region geometry",
    "Region|Cells|Symmetry|Capitol|Travel cost",
    "Sketch candidate regions, test their fixed cells, and compare shortest weighted paths. Recalculate every row total."
  ],
  "2026-09": [
    "Wordplay ledger",
    "Clue|Candidate song|Artist|Letter change|Evidence",
    "Use the clues to identify candidate songs and compare altered names. Record changes in the original order."
  ],
  "2026-08": [
    "Random-walk states",
    "State|Neighbor states|Transition probability|Equation|Result",
    "Represent movement on both surfaces. Group equivalent states, set up transition equations, and check the complementary event."
  ],
  "2026-07": [
    "3D knight route",
    "Step|Square and height|Tower visited|Score|Check",
    "Track possible tower locations and legal three-dimensional moves. Check path uniqueness and update the score after each step."
  ],
  "2026-06": [
    "Clue answer ledger",
    "Clue|Candidate|Shared property|Evidence",
    "Record candidate clue answers, compare letter boundaries, and check each against the pictured layout."
  ],
  "2026-05": [
    "Arc and region ledger",
    "Region|Arc orientations|Area|Smooth boundary count|Score",
    "Draw arcs and trace closed regions. Account for curved area terms and smooth boundary segments before computing row and column totals."
  ],
  "2026-04": [
    "Word search ledger",
    "Location|Candidate word|Related phrase|Shape|Unused letters",
    "Mark word candidates by location and shape. Test relationships suggested by the title, then inventory unused letters."
  ],
  "2026-03": [
    "Spherical probability",
    "Event|Geometry|Count or area|Probability|Derivation",
    "Draw visibility hemispheres, partition the sphere, and use symmetry and boundary contributions to reason about the small-distance limit."
  ],
  "2026-02": [
    "Nested shapes",
    "Label|Candidate value|Cell count|Contained shape|Check",
    "Resolve algebraic clue values, then grow connected shapes with rotations and reflections. Track row totals separately."
  ],
  "2026-01": [
    "Coordinate and letter ledger",
    "Clue|Coordinate|Candidate place|Offset|Letter transformation",
    "Record photographic observations and coordinate candidates. Test ordering and letter transformations only after the entries are grounded."
  ],
  "2025-12": [
    "Strategy thresholds",
    "Scenario|First throw threshold|Information|Expected win|Check",
    "First model the fair game, then the informed opponent, then your counter-strategy. Compare keeping and rerolling against conditional distributions."
  ],
  "2025-11": [
    "Foldable net",
    "Face|Dimensions|Marked cells|Opposite face|Sum",
    "Sketch retained cells and candidate folds. Check six nonoverlapping faces, opposing marks, and face totals."
  ],
  "2025-10": [
    "Game-state ledger",
    "Balls and strikes|Payoff matrix|Mixed strategy|Value|Reach probability",
    "Work backwards from terminal states, find the indifference strategies, then compute the probability of reaching full count for candidate parameters."
  ],
  "2025-09": [
    "Hook and pentomino ledger",
    "Hook|Digit count|Pentomino|Sum|Connectivity",
    "Keep number placements and shape labels on separate views. Verify global connectivity as well as local shape and boundary conditions."
  ],
  "2025-08": [
    "Image clue ledger",
    "Position|Expression|Card numbers|Chip counts|Letter candidates",
    "Identify expressions consistently, test indexing against card values, and keep letter transformations in reading order."
  ],
  "2025-07": [
    "Overtaking model",
    "Slow speed|Fast speed|Encounter weight|Loss|Integral",
    "Separate the encounter rate from the loss per encounter. Sketch space-time paths and compare the expected cost across thresholds."
  ],
  "2025-06": [
    "Tiling coordinate ledger",
    "Picture|Tile sizes|Missing square|Row and column|Letters",
    "Complete candidate tilings independently, record the position of the smallest square, and test how the boundary markings encode coordinates."
  ],
  "2025-05": [
    "Digit displacement ledger",
    "Region|Initial digit|Tile|Neighbor increments|Row numbers",
    "Keep initial values distinct from displaced values. Check conservation of increments, protected cells, and the row number constraints."
  ],
  "2025-04": [
    "Recursive probability",
    "State|Root value|Subtree event|Recurrence|Residual",
    "Distinguish paths that permit no ones from paths that permit one. Derive recurrences from the root and two independent subtrees, then check the root probability."
  ],
  "2025-03": [
    "Ray tracing ledger",
    "Entry|Mirror sequence|Segment lengths|Product|Exit",
    "Trace rays in both directions. Compare segment products with given clues and check that mirrors never share an edge."
  ],
  "2025-02": [
    "Word transfer ledger",
    "Clue number|Word bank A|Word bank B|Candidate phrase|Transferred letter",
    "Compare letter inventories between candidate words and phrases. Record any transferred letter and keep the clue-number order separate."
  ],
  "2025-01": [
    "Sudoku and divisibility",
    "Candidate divisor|Candidate row|Digit set|Grid constraints|GCD",
    "Use the sum of row values to constrain common divisors. Compare candidate digit permutations and verify every Sudoku condition before comparing GCDs."
  ]
};
const titles={"2026-11":"Pressure Points","2026-10":"It's a Metric, Too","2026-09":"Hint Singles","2026-08":"Andy's Afternoon Amble","2026-07":"‘Pent-Up’ Frustration 3 / Knight Moves 7","2026-06":"Regional Artwork","2026-05":"Arch Madness","2026-04":"Can U Dig It?","2026-03":"Planetary Parade","2026-02":"Subtiles 2","2026-01":"Timely Journey","2025-12":"Robot Javelin","2025-11":"Shut the Box","2025-10":"Robot Baseball","2025-09":"Hooks 11","2025-08":"Dogs Playing Poker","2025-07":"Robot Road Trip","2025-06":"Some Ones, Somewhere","2025-05":"Number Cross 5","2025-04":"Sum One, Somewhere","2025-03":"Hall of Mirrors 3","2025-02":"Top Score (Give or Take)","2025-01":"Somewhat Square Sudoku"};
const starterRows={"2026-11":19,"2026-10":11,"2026-09":23,"2026-08":4,"2026-07":13,"2026-06":14,"2026-05":10,"2026-04":13,"2026-03":7,"2026-02":17,"2026-01":24,"2025-12":3,"2025-11":6,"2025-10":12,"2025-09":9,"2025-08":8,"2025-07":4,"2025-06":9,"2025-05":11,"2025-04":2,"2025-03":10,"2025-02":14,"2025-01":9};
export function profileFor(item){const p=profiles[item?.month];return p&&item?.title===titles[item.month]&&item?.solutionUrl?{title:p[0],columns:p[1].split('|'),guidance:p[2],starterRows:starterRows[item.month]}:null;}
