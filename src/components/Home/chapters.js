import { shortName } from "../../utils/syllabus";

// The chapters stand here too, because the server sleeps when nobody practises, and the page has to be complete before it is awake.
// Behind each one is the title of a question with a moving drawing. All numbers come from the server.
const TITLES = {
  Physics: [
    ["units-measurements", "Pendulum and the value of g"], ["kinematics", "A dog that always runs at you"], ["laws-of-motion", "A slope, a pulley and a load"],
    ["work-energy-power", "Through the centre of the circle"], ["rotational-motion", "Speed of a point on a wheel"], ["gravitation", "An elliptical orbit"],
    ["solids-liquids", "Holes in a tank"], ["thermodynamics-physics", "Efficiency from a P-V graph"], ["kinetic-theory", "A tiny hole into space"],
    ["oscillations-waves", "One point of a standing wave"], ["electrostatics", "Bending a beam"], ["current-electricity", "Two bulbs in a row"],
    ["magnetism", "Pitch of a spiral"], ["emi-ac", "A magnet falls through a pipe"], ["em-waves", "Electric part of a wave"],
    ["optics", "Distance between the bright lines"], ["dual-nature", "Electrons behind a slit"], ["atoms-nuclei", "Most of the atom is empty"],
    ["electronic-devices", "Ripples after a rectifier"], ["experimental-skills", "A vernier with an error"],
  ],
  Chemistry: [
    ["periodicity", "The largest atom"], ["p-block", "Bonds in white phosphorus"], ["d-f-block", "Green, violet, colourless"], ["coordination", "All stereoisomers"],
    ["practical-chemistry", "The cross that disappears"], ["organic-purification", "Two isomers in steam"], ["organic-basics", "Every place on the ring"],
    ["hydrocarbons", "Turning around a single bond"], ["organic-halogens", "The path decides the shape"], ["organic-oxygen", "Who makes the silver mirror?"],
    ["organic-nitrogen", "From an amide to a dye"], ["biomolecules", "Pairs in a double strand"], ["basic-concepts", "Which one runs out first?"],
    ["atomic-structure", "Where the electron never is"], ["chemical-bonding", "Which ones are flat?"], ["thermodynamics-chemistry", "Fast and slow expansion"],
    ["solutions", "Red cells in salt water"], ["equilibrium", "Making more ammonia"], ["redox-electrochemistry", "A simple battery"], ["chemical-kinetics", "What a catalyst does"],
  ],
  Maths: [
    ["sets-relations-functions", "Functions that undo themselves"], ["complex-quadratic", "Seventh roots of 1"], ["matrices-determinants", "A determinant that turns round"],
    ["permutations-combinations", "Everyone shakes hands"], ["binomial-theorem", "One coefficient"], ["sequences-series", "Half and half again"],
    ["limits-differentiability", "The best open box"], ["integral-calculus", "A sum that becomes an integral"], ["differential-equations", "A curve that swings wider"],
    ["coordinate-geometry", "Facts about one ellipse"], ["three-d-geometry", "Lines that pass each other"], ["vectors", "Across a regular tetrahedron"],
    ["statistics-probability", "Two dice"], ["trigonometry", "Solutions in two turns"],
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
