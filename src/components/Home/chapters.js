import { weightText } from "../../utils/syllabus";

// The chapters stand here too, because the server sleeps when nobody practises, and the page has to be complete before it is awake.
// [id, name, title]: the name is the one of this page, and the title belongs to a question of the chapter with a moving drawing.
const ROWS = {
  Physics: [
    ["units-measurements", "Units and measurements", "A star that beats"], ["kinematics", "Kinematics", "Six dogs"], ["laws-of-motion", "Laws of motion", "Bead on a spinning ring"],
    ["work-energy-power", "Work, energy and power", "The nail under the thread"], ["rotational-motion", "Rotational motion", "The great race"],
    ["gravitation", "Gravitation", "From one orbit to a higher one"], ["solids-liquids", "Solids and liquids", "The water clock"],
    ["thermodynamics-physics", "Thermodynamics", "A petrol engine on paper"], ["kinetic-theory", "Kinetic theory", "Two rooms and a tiny hole"],
    ["oscillations-waves", "Oscillations and waves", "Two pulses meet"], ["electrostatics", "Electrostatics", "A near miss"],
    ["current-electricity", "Current electricity", "The blinking lamp"], ["magnetism", "Magnetism", "Along the screw"], ["emi-ac", "Induction and AC", "The magnet and the ring"],
    ["em-waves", "Electromagnetic waves", "A standing wave of microwaves"], ["optics", "Optics", "Where the rainbow stands"],
    ["dual-nature", "Dual nature of matter", "Standing waves in a box"], ["atoms-nuclei", "Atoms and nuclei", "Bouncing off gold"],
    ["electronic-devices", "Electronic devices", "Pumping up the voltage"], ["experimental-skills", "Experimental skills", "A little longer than the tube"],
  ],
  Chemistry: [
    ["periodicity", "Periodic table", "Does the electron jump?"], ["p-block", "P block", "White phosphorus in lye"], ["d-f-block", "D and F block", "The orange volcano"],
    ["coordination", "Coordination", "Six different ligands"], ["practical-chemistry", "Practical chemistry", "Purple is its own signal"],
    ["organic-purification", "Purification", "Who runs farthest?"], ["organic-basics", "Organic basics", "Turning around a bond"],
    ["hydrocarbons", "Hydrocarbons", "Bromine loses its colour"], ["organic-halogens", "Haloalkanes", "One geometry, one alkene"],
    ["organic-oxygen", "Oxygen compounds", "Pushing an equilibrium"], ["organic-nitrogen", "Nitrogen compounds", "Gas from an amine"],
    ["biomolecules", "Biomolecules", "Half of a helix melts"], ["basic-concepts", "Mole concept", "Who runs out first?"], ["atomic-structure", "Atomic structure", "Round and round"],
    ["chemical-bonding", "Chemical bonding", "Five regions around sulphur"], ["thermodynamics-chemistry", "Thermodynamics", "Work against the air"],
    ["solutions", "Solutions", "Pushing water back"], ["equilibrium", "Equilibrium", "Squeezed gas"], ["redox-electrochemistry", "Electrochemistry", "Copper on the spoon"],
    ["chemical-kinetics", "Chemical kinetics", "There and back"],
  ],
  Maths: [
    ["sets-relations-functions", "Sets and functions", "Same both ways"], ["complex-quadratic", "Complex numbers", "Walking round an octagon"],
    ["matrices-determinants", "Matrices", "Turning in small steps"], ["permutations-combinations", "Permutations", "Round the building site"],
    ["binomial-theorem", "Binomial theorem", "Signs that change in pairs"], ["sequences-series", "Sequences and series", "Square in a square"],
    ["limits-differentiability", "Limits and derivatives", "A box from a square"], ["integral-calculus", "Integral calculus", "Many small fractions"],
    ["differential-equations", "Differential equations", "Cooling tea"], ["coordinate-geometry", "Coordinate geometry", "From one focus to the other"],
    ["three-d-geometry", "3D geometry", "An ant on a box"], ["vectors", "Vectors", "A box that can be flattened"], ["statistics-probability", "Probability", "The beetle on the cube"],
    ["trigonometry", "Trigonometry", "There and back again"],
  ],
};

const codeOf = (id, title) => `${id}/${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;

/** Subject -> [{ id, name, title, code }] in the order of the syllabus. `code` is the question with the drawing. */
export const CHAPTERS = Object.fromEntries(Object.entries(ROWS).map(([subject, chapters]) => [
  subject, chapters.map(([id, name, title]) => ({ id, name, title, code: codeOf(id, title) })),
]));
export const SUBJECTS = Object.keys(CHAPTERS);

export const chapterLink = (id) => `/problems?chapter=${id}`;

/** "About 3 questions in JEE Main". Empty until the server has answered. */
export const weight = (chapter) => (chapter ? `${weightText(chapter).replace(" a paper", "")} in JEE Main` : "");
