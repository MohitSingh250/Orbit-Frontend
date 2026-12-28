/** The experiments in the order of the list: id, name, subject, chapters of the syllabus, what it is about, number of goals. */
export const EXPERIMENTS = [
  ["throw", "Throw a ball", "Physics", ["kinematics"], "Angle, speed and the height of the roof decide where it lands."],
  ["slope", "Block on a slope", "Physics", ["laws-of-motion"], "Tilt the board and watch friction grow until the block slips."],
  ["spring", "Block on a spring", "Physics", ["oscillations-waves", "work-energy-power"], "Pull, let go, and follow the time and the energy of a swing."],
  ["orbit", "Launch a satellite", "Physics", ["gravitation"], "One speed gives a circle, others an ellipse, a crash or an escape."],
  ["gas", "Gas in a cylinder", "Physics", ["thermodynamics-physics", "kinetic-theory", "thermodynamics-chemistry"], "Move the piston in four ways and draw your own cycle on the p-V graph."],
  ["lens", "Lens and mirror", "Physics", ["optics"], "Slide a candle along the axis and see the image jump, turn and grow."],
  ["slits", "Two slits", "Physics", ["optics"], "Colour, distance and a thin film move the bright lines."],
  ["magnet", "Charge in a magnetic field", "Physics", ["magnetism"], "Bend its path into a circle, or let two fields cancel."],
  ["resonance", "Coil and capacitor", "Physics", ["emi-ac"], "Turn the frequency until the current is as large as it can be."],
  ["hydrogen", "Jumps in hydrogen", "Chemistry", ["atomic-structure", "atoms-nuclei"], "Move the electron between levels and collect the lines of its light."],
  ["titration", "Acid and base", "Chemistry", ["equilibrium", "practical-chemistry"], "Let the base drip, draw the pH curve and choose the right indicator."],
  ["balance", "A reaction in balance", "Chemistry", ["equilibrium"], "Press, heat or add gas, and see which way the reaction goes back."],
  ["circle", "Unit circle", "Maths", ["trigonometry"], "Sine, cosine and tangent as lengths that you can hold."],
  ["tangent", "Slope of a curve", "Maths", ["limits-differentiability"], "Slide a tangent along a curve while the derivative draws itself."],
  ["area", "Area under a curve", "Maths", ["integral-calculus"], "Move both limits and see the integral grow, shrink and cancel."],
  ["conic", "One curve, four names", "Maths", ["coordinate-geometry"], "Change the eccentricity from a circle to a hyperbola."],
].map(([id, name, subject, chapters, about]) => ({ id, name, subject, chapters, about }));

export const GOALS = 3; // Every experiment has the same number

export const ofChapter = (chapter) => EXPERIMENTS.filter((e) => e.chapters.includes(chapter));
