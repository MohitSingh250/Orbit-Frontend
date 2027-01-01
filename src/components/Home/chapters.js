import { shortName } from "../../utils/syllabus";

// The chapters stand here too, because the server sleeps when nobody practises, and the page has to be complete before it is awake.
// Behind each one is the title of a question with a moving drawing. All numbers come from the server.
const TITLES = {
  Physics: [
    ["units-measurements", "A star that beats"], ["kinematics", "Six dogs"], ["laws-of-motion", "Bead on a spinning ring"],
    ["work-energy-power", "The nail under the thread"], ["rotational-motion", "The great race"], ["gravitation", "From one orbit to a higher one"],
    ["solids-liquids", "The water clock"], ["thermodynamics-physics", "A petrol engine on paper"], ["kinetic-theory", "Two rooms and a tiny hole"],
    ["oscillations-waves", "Two pulses meet"], ["electrostatics", "A near miss"], ["current-electricity", "The blinking lamp"],
    ["magnetism", "Along the screw"], ["emi-ac", "The magnet and the ring"], ["em-waves", "A standing wave of microwaves"],
    ["optics", "Where the rainbow stands"], ["dual-nature", "Standing waves in a box"], ["atoms-nuclei", "Bouncing off gold"],
    ["electronic-devices", "Pumping up the voltage"], ["experimental-skills", "A little longer than the tube"],
  ],
  Chemistry: [
    ["periodicity", "Does the electron jump?"], ["p-block", "White phosphorus in lye"], ["d-f-block", "The orange volcano"], ["coordination", "Six different ligands"],
    ["practical-chemistry", "Purple is its own signal"], ["organic-purification", "Who runs farthest?"], ["organic-basics", "Turning around a bond"],
    ["hydrocarbons", "Bromine loses its colour"], ["organic-halogens", "One geometry, one alkene"], ["organic-oxygen", "Pushing an equilibrium"],
    ["organic-nitrogen", "Gas from an amine"], ["biomolecules", "Half of a helix melts"], ["basic-concepts", "Who runs out first?"],
    ["atomic-structure", "Round and round"], ["chemical-bonding", "Five regions around sulphur"], ["thermodynamics-chemistry", "Work against the air"],
    ["solutions", "Pushing water back"], ["equilibrium", "Squeezed gas"], ["redox-electrochemistry", "Copper on the spoon"], ["chemical-kinetics", "There and back"],
  ],
  Maths: [
    ["sets-relations-functions", "Same both ways"], ["complex-quadratic", "Walking round an octagon"], ["matrices-determinants", "Turning in small steps"],
    ["permutations-combinations", "Round the building site"], ["binomial-theorem", "Signs that change in pairs"], ["sequences-series", "Square in a square"],
    ["limits-differentiability", "A box from a square"], ["integral-calculus", "Many small fractions"], ["differential-equations", "Cooling tea"],
    ["coordinate-geometry", "From one focus to the other"], ["three-d-geometry", "An ant on a box"], ["vectors", "A box that can be flattened"],
    ["statistics-probability", "The beetle on the cube"], ["trigonometry", "There and back again"],
  ],
};

const firstWord = (id) => id[0].toUpperCase() + id.slice(1).split("-")[0];
const codeOf = (id, title) => `${id}/${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;

/** Subject -> [{ id, name, title, code }] in the order of the syllabus. `code` is the question with the drawing. */
export const CHAPTERS = Object.fromEntries(Object.entries(TITLES).map(([subject, chapters]) => [
  subject, chapters.map(([id, title]) => ({ id, name: shortName({ id, name: firstWord(id) }), title, code: codeOf(id, title) })),
]));
export const SUBJECTS = Object.keys(CHAPTERS);

export const chapterLink = (id) => `/problems?chapter=${id}`;

/** The number of problems of a chapter. Empty until it is known, so there is never a wrong one. */
export const problemsIn = (info, id) => info[id]?.questions || null;
