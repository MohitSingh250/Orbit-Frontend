import { createElement, lazy } from "react";

/** One drawing from a file with several. If the file cannot be loaded, the still picture of the question takes its place. */
const from = (load) => (name) => lazy(() => load().then(
  (file) => ({ default: file[name] }),
  () => ({ default: ({ picture }) => picture && createElement("img", { src: picture.src, alt: picture.alt }) }),
));

const motion = from(() => import("./motion"));
const forces = from(() => import("./forces"));
const energy = from(() => import("./energy"));
const rotation = from(() => import("./rotation"));
const waves = from(() => import("./waves"));
const space = from(() => import("./space"));
const fields = from(() => import("./fields"));
const circuits = from(() => import("./circuits"));
const optics = from(() => import("./optics"));
const matter = from(() => import("./matter"));
const atoms = from(() => import("./atoms"));
const curves = from(() => import("./curves"));

/** The questions with a moving drawing, by the code of the question. */
export const FIGURES = {
  "kinematics/average-speed-over-two-halves": motion("TwoHalves"),
  "kinematics/distance-from-a-velocity-graph": motion("SteadyGraph"),
  "kinematics/there-and-partly-back": motion("ThereAndBack"),
  "kinematics/same-range-two-angles": motion("SameRange"),
  "kinematics/rain-seen-from-a-bicycle": motion("Rain"),
  "kinematics/two-stones-and-a-cliff": motion("TowerStones"),
  "kinematics/crossing-a-river-to-a-chosen-point": motion("River"),
  "kinematics/two-balls-in-the-air": motion("TwoBalls"),
  "kinematics/hitting-a-slope-at-a-right-angle": motion("SlopeThrow"),
  "kinematics/a-dog-that-always-runs-at-you": motion("Pursuit"),

  "laws-of-motion/weighing-yourself-in-a-lift": forces("Lift"),
  "laws-of-motion/two-blocks-one-push": forces("OnePush"),
  "laws-of-motion/movable-pulley": forces("MovablePulley"),
  "laws-of-motion/a-slope-a-pulley-and-a-load": forces("SlopeAndLoad"),
  "laws-of-motion/two-blocks-that-may-slip": forces("BlockOnBlock"),
  "laws-of-motion/wedge-that-is-pushed": forces("PushedWedge"),
  "laws-of-motion/coin-on-a-turning-table": forces("Turntable"),

  "work-energy-power/work-from-a-force-graph": energy("ForceGraph"),
  "work-energy-power/fastest-where": energy("FastestWhere"),
  "work-energy-power/block-meets-a-spring": energy("SpringHit"),
  "work-energy-power/pulling-a-chain-back-on-a-table": energy("Chain"),
  "work-energy-power/tension-at-the-top-and-the-bottom": energy("VerticalCircle"),
  "work-energy-power/through-the-centre-of-the-circle": energy("SlackString"),
  "work-energy-power/slowing-a-neutron": energy("Neutron"),
  "work-energy-power/every-bounce-counts": energy("Bounces"),
  "work-energy-power/two-blocks-and-a-light-spring": energy("SpringBetween"),
  "work-energy-power/ball-on-a-slanting-path": energy("SlantingBounce"),

  "rotational-motion/balancing-two-masses": rotation("Balance"),
  "rotational-motion/speed-of-a-point-on-a-wheel": rotation("RollingPoint"),
  "rotational-motion/skater-pulls-in-the-arms": rotation("Skater"),
  "rotational-motion/disc-with-a-hole": rotation("HoleInDisc"),
  "rotational-motion/race-down-a-slope": rotation("SlopeRace"),
  "rotational-motion/a-falling-pole": rotation("FallingPole"),
  "rotational-motion/a-pulley-that-is-not-light": rotation("HeavyPulley"),
  "rotational-motion/which-way-does-the-spool-roll": rotation("Spool"),
  "rotational-motion/from-sliding-to-rolling": rotation("SlideToRoll"),
  "rotational-motion/clay-hits-the-end-of-a-rod": rotation("ClayAndRod"),
  "rotational-motion/rolling-over-a-step": rotation("Step"),

  "oscillations-waves/at-the-end-of-the-swing": waves("SpringSwing"),
  "oscillations-waves/a-spring-cut-in-two": waves("CutSpring"),
  "oscillations-waves/from-half-way-to-the-end": waves("HalfToEnd"),
  "oscillations-waves/a-pendulum-in-a-speeding-car": waves("CarPendulum"),
  "oscillations-waves/one-point-of-a-standing-wave": waves("StandingWave"),
  "oscillations-waves/a-period-from-a-piece-of-a-curve": waves("SwingGraph"),
  "oscillations-waves/four-things-that-swing": waves("FourSwings"),
  "oscillations-waves/an-echo-in-front-of-a-wall": waves("Echo"),
  "oscillations-waves/the-fastest-swinging-rod": waves("SwingingRods"),

  "gravitation/floating-in-a-space-station": space("Station"),
  "gravitation/lifting-a-satellite-to-a-higher-orbit": space("HigherOrbit"),
  "gravitation/a-quick-satellite": space("QuickSatellite"),
  "gravitation/an-elliptical-orbit": space("Ellipse"),
  "gravitation/bringing-a-satellite-down": space("ComingDown"),

  "magnetism/a-wire-like-a-hairpin": fields("Hairpin"),
  "magnetism/pitch-of-a-spiral": fields("Spiral"),
  "magnetism/three-particles-one-energy": fields("ThreeParticles"),
  "magnetism/starting-from-rest-in-crossed-fields": fields("CrossedFields"),
  "emi-ac/a-magnet-falls-through-a-pipe": fields("MagnetInPipe"),
  "emi-ac/pulling-a-rod-along-rails": fields("RodOnRails"),
  "emi-ac/a-resistor-at-each-end": fields("TwoResistors"),
  "emi-ac/a-rod-that-charges-a-capacitor": fields("RodAndCapacitor"),
  "emi-ac/two-free-rods-on-rails": fields("TwoRods"),
  "emi-ac/a-rod-that-turns-about-an-inner-point": fields("TurningRod"),
  "emi-ac/a-loop-falls-into-a-field": fields("FallingLoop"),
  "electrostatics/turning-a-dipole": fields("Dipole"),
  "electrostatics/bending-a-beam": fields("Beam"),

  "electrostatics/energy-in-one-of-four": circuits("FourCapacitors"),
  "current-electricity/a-bridge-in-disguise": circuits("Bridge"),
  "current-electricity/a-capacitor-in-the-circuit": circuits("RcCircuit"),
  "electronic-devices/which-diode-conducts": circuits("TwoDiodes"),
  "electronic-devices/a-zener-keeps-the-voltage": circuits("Zener"),
  "electronic-devices/four-nand-gates": circuits("NandGates"),

  "optics/image-in-a-concave-mirror": optics("Mirror"),
  "optics/when-light-cannot-leave": optics("GlassToAir"),
  "optics/a-prism-at-its-best-angle": optics("BestAngle"),
  "experimental-skills/the-lowest-point-of-the-curve": optics("DeviationCurve"),
  "optics/two-places-for-one-lens": optics("TwoPlaces"),
  "optics/a-drop-on-the-glass": optics("DropOnGlass"),
  "optics/a-glass-ball-as-a-lens": optics("GlassBall"),
  "optics/distance-between-the-bright-lines": optics("TwoSlits"),
  "experimental-skills/read-the-scale": optics("Vernier"),

  "thermodynamics-physics/efficiency-from-a-p-v-graph": matter("Cycle"),
  "thermodynamics-physics/heat-that-changes-its-sign": matter("StraightLine"),
  "thermodynamics-physics/gas-rushes-into-a-vacuum": matter("FreeExpansion"),
  "thermodynamics-physics/one-side-is-heated": matter("HeatedSide"),
  "solids-liquids/holes-in-a-tank": matter("TankHoles"),
  "solids-liquids/water-in-a-thin-tube": matter("ThinTube"),
  "solids-liquids/wood-in-water-and-in-oil": matter("Floating"),
  "solids-liquids/a-narrow-part-of-a-pipe": matter("NarrowPipe"),

  "atoms-nuclei/most-of-the-atom-is-empty": atoms("GoldFoil"),
  "atoms-nuclei/as-close-as-it-can-get": atoms("ClosestApproach"),
  "atoms-nuclei/how-many-lines": atoms("HowManyLines"),
  "atomic-structure/one-photon-in-many-lines-out": atoms("OnePhoton"),
  "atomic-structure/a-wave-around-the-nucleus": atoms("ElectronWave"),
  "dual-nature/brighter-light": atoms("BrighterLight"),
  "chemical-bonding/shape-of-sulfur-tetrafluoride": atoms("SulfurTetrafluoride"),
  "chemical-bonding/two-pyramids": atoms("TwoPyramids"),
  "chemical-bonding/sigma-bonds-in-allene": atoms("Allene"),

  "coordinate-geometry/length-of-a-tangent": curves("TangentLength"),
  "coordinate-geometry/a-shared-chord": curves("SharedChord"),
  "coordinate-geometry/middles-of-chords": curves("MiddlesOfChords"),
  "coordinate-geometry/a-chord-through-the-focus": curves("FocalChord"),
  "coordinate-geometry/a-line-cut-in-half": curves("LineCutInHalf"),
  "coordinate-geometry/the-largest-circle-inside": curves("CircleInside"),
  "integral-calculus/area-under-a-parabola": curves("UnderParabola"),
  "integral-calculus/between-a-line-and-a-parabola": curves("LineAndParabola"),
  "integral-calculus/a-line-across-a-parabola": curves("LineAcross"),
  "integral-calculus/under-a-roof": curves("UnderRoof"),
  "limits-differentiability/a-hole-in-a-graph": curves("HoleInGraph"),
  "limits-differentiability/the-top-of-a-cubic": curves("TopOfCubic"),
  "limits-differentiability/the-best-open-box": curves("OpenBox"),
  "complex-quadratic/two-circles-in-the-plane": curves("TwoCircles"),
  "complex-quadratic/points-twice-as-far": curves("TwiceAsFar"),
};
