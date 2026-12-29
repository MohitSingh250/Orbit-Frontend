/** The experiments in the order of the list: id, name, subject, chapters of the syllabus, what it is about, and whether it is new. */
export const EXPERIMENTS = [
  ["throw", "Throw a ball", "Physics", ["kinematics"], "Angle, speed and the height of the roof decide where it lands."],
  ["slope", "Block on a slope", "Physics", ["laws-of-motion"], "Tilt the board and watch friction grow until the block slips."],
  ["collision", "Two carts crash", "Physics", ["work-energy-power", "laws-of-motion"], "Mass, speed and bounce decide who comes back and how fast.", true],
  ["rolling", "Race down a slope", "Physics", ["rotational-motion"], "Ring, disc or ball: let two shapes race and see what the mass does.", true],
  ["orbit", "Launch a satellite", "Physics", ["gravitation"], "One speed gives a circle, others an ellipse, a crash or an escape."],
  ["spring", "Block on a spring", "Physics", ["oscillations-waves", "work-energy-power"], "Pull, let go, and follow the time and the energy of a swing."],
  ["string", "Waves on a string", "Physics", ["oscillations-waves"], "Find the frequencies at which the string swings in one, two or three loops.", true],
  ["gas", "Gas in a cylinder", "Physics", ["thermodynamics-physics", "kinetic-theory", "thermodynamics-chemistry"], "Move the piston in four ways and draw your own cycle on the p-V graph."],
  ["charges", "Field of two charges", "Physics", ["electrostatics"], "Move two charges and find the points without a field or without a potential.", true],
  ["bridge", "Meter bridge", "Physics", ["current-electricity", "experimental-skills"], "Slide the jockey until the needle rests, and find an unknown resistor.", true],
  ["magnet", "Charge in a magnetic field", "Physics", ["magnetism"], "Bend its path into a circle, or let two fields cancel."],
  ["resonance", "Coil and capacitor", "Physics", ["emi-ac"], "Turn the frequency until the current is as large as it can be."],
  ["lens", "Lens and mirror", "Physics", ["optics"], "Slide a candle along the axis and see the image jump, turn and grow."],
  ["slits", "Two slits", "Physics", ["optics"], "Colour, distance and a thin film move the bright lines."],
  ["photo", "Light on a metal", "Physics", ["dual-nature"], "Free electrons with light, then stop the fastest of them with a voltage.", true],
  ["decay", "Radioactive decay", "Physics", ["atoms-nuclei", "chemical-kinetics"], "Nobody knows which nucleus goes next, but 400 of them follow a law.", true],
  ["vernier", "Vernier callipers", "Physics", ["units-measurements", "experimental-skills"], "Grip a coin, read both scales, and correct the zero error.", true],
  ["hydrogen", "Jumps in hydrogen", "Chemistry", ["atomic-structure", "atoms-nuclei"], "Move the electron between levels and collect the lines of its light."],
  ["shapes", "Shapes of molecules", "Chemistry", ["chemical-bonding"], "Add bonds and lone pairs, and turn the molecule in your hand.", true],
  ["splitting", "Colour of a complex", "Chemistry", ["coordination", "d-f-block"], "Fill the split d levels and see magnetism and colour change.", true],
  ["titration", "Acid and base", "Chemistry", ["equilibrium", "practical-chemistry"], "Let the base drip, draw the pH curve and choose the right indicator."],
  ["balance", "A reaction in balance", "Chemistry", ["equilibrium"], "Press, heat or add gas, and see which way the reaction goes back."],
  ["rate", "How fast molecules react", "Chemistry", ["chemical-kinetics"], "Heat and a catalyst let more molecules over the same hill.", true],
  ["cell", "Build a cell", "Chemistry", ["redox-electrochemistry"], "Choose two metals and two solutions, and read the voltage.", true],
  ["raoult", "Two liquids, one vapour", "Chemistry", ["solutions"], "Mix two liquids and compare what is in the vapour with what is in the glass.", true],
  ["newman", "Twist a molecule", "Chemistry", ["hydrocarbons", "organic-basics"], "Turn one half of butane and feel the hills of its energy.", true],
  ["circle", "Unit circle", "Maths", ["trigonometry"], "Sine, cosine and tangent as lengths that you can hold."],
  ["tangent", "Slope of a curve", "Maths", ["limits-differentiability"], "Slide a tangent along a curve while the derivative draws itself."],
  ["area", "Area under a curve", "Maths", ["integral-calculus"], "Move both limits and see the integral grow, shrink and cancel."],
  ["conic", "One curve, four names", "Maths", ["coordinate-geometry"], "Change the eccentricity from a circle to a hyperbola."],
  ["arrows", "Two vectors", "Maths", ["vectors", "three-d-geometry"], "Hold two arrows and watch their dot and cross product.", true],
  ["complex", "Multiply complex numbers", "Maths", ["complex-quadratic"], "Multiplying turns and stretches. Powers draw circles and spirals.", true],
  ["matrix", "A matrix moves the plane", "Maths", ["matrices-determinants"], "Pull two arrows, and the whole plane follows. Its area is the determinant.", true],
  ["galton", "Balls through pins", "Maths", ["statistics-probability", "binomial-theorem"], "Every pin is a coin toss. Together they draw the binomial distribution.", true],
].map(([id, name, subject, chapters, about, isNew = false]) => ({ id, name, subject, chapters, about, isNew }));

// Free for everybody, so that every subject can be tried. All others belong to Premium.
const FREE = new Set(["throw", "slope", "spring", "gas", "bridge", "lens", "hydrogen", "shapes", "titration", "cell", "circle", "tangent", "area", "conic"]);
export const isFree = (id) => FREE.has(id);
export const PREMIUM_EXPERIMENTS = EXPERIMENTS.filter((e) => !isFree(e.id));

const WEEK = 7 * 24 * 60 * 60 * 1000;
const MONDAY = Date.parse("2026-01-05T00:00:00+05:30");
const STEP = 7; // Not one after the other, so the subject changes from week to week
/** One Premium experiment is open for everybody from Monday to Sunday. */
export const openThisWeek = (now = Date.now()) => PREMIUM_EXPERIMENTS[(Math.floor((now - MONDAY) / WEEK) * STEP) % PREMIUM_EXPERIMENTS.length].id;
/** Whether somebody may use an experiment. `premium` says whether they have Premium. */
export const isOpen = (id, premium) => premium || isFree(id) || id === openThisWeek();

export const GOALS = 3; // Every experiment has the same number
export const STAR = 5; // So many right predictions bring the star

export const ofChapter = (chapter) => EXPERIMENTS.filter((e) => e.chapters.includes(chapter));
/** The next experiment in the list that somebody may use. */
export const nextOf = (id, premium) => {
  const at = EXPERIMENTS.findIndex((e) => e.id === id);
  return [...EXPERIMENTS.slice(at + 1), ...EXPERIMENTS.slice(0, at + 1)].find((e) => isOpen(e.id, premium));
};
