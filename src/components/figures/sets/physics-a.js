import { from } from "../load";

const units = from(() => import("../chapters/units-measurements"));
const kinetic = from(() => import("../chapters/kinetic-theory"));
const liquids = from(() => import("../chapters/solids-liquids"));
const heat = from(() => import("../chapters/thermodynamics-physics"));
const gravity = from(() => import("../chapters/gravitation"));
const laws = from(() => import("../chapters/laws-of-motion"));
const swings = from(() => import("../chapters/oscillations-waves"));
const work = from(() => import("../chapters/work-energy-power"));
const turning = from(() => import("../chapters/rotational-motion"));
const kinematics = from(() => import("../chapters/kinematics"));

export default {
  "units-measurements/counting-significant-figures": units("CountDigits"),
  "units-measurements/density-of-a-cube": units("CubeErrors"),
  "units-measurements/a-vernier-with-50-divisions": units("FiftyDivisions"),
  "units-measurements/screw-gauge-with-a-hidden-zero": units("ScrewGauge"),
  "units-measurements/pendulum-and-the-value-of-g": units("TimedSwings"),
  "units-measurements/which-reading-ruins-young-s-modulus": units("WireErrors"),
  "units-measurements/a-drop-that-trembles": units("TremblingDrop"),
  "units-measurements/error-in-a-focal-length": units("LensErrors"),

  "kinetic-theory/same-temperature-different-gases": kinetic("SameTemperature"),
  "kinetic-theory/warm-air-takes-more-space": kinetic("WarmGas"),
  "kinetic-theory/oxygen-as-fast-as-hydrogen": kinetic("OxygenHeated"),
  "kinetic-theory/ratio-of-specific-heats": kinetic("WaysToMove"),
  "kinetic-theory/how-far-to-the-next-collision": kinetic("FreePath"),
  "kinetic-theory/molecules-that-break-up": kinetic("BreakUp"),
  "kinetic-theory/air-leaves-an-open-flask": kinetic("OpenFlask"),
  "kinetic-theory/two-statements-about-gas-molecules": kinetic("SpeedCurve"),
  "kinetic-theory/a-moving-vessel-stops": kinetic("VesselStops"),
  "kinetic-theory/a-tiny-hole-into-space": kinetic("TinyHole"),

  "solids-liquids/same-depth-different-vessels": liquids("ThreeVessels"),
  "solids-liquids/two-wires-one-load": liquids("TwoWires"),
  "solids-liquids/raindrops-that-join": liquids("RaindropsJoin"),
  "solids-liquids/energy-from-joining-drops": liquids("DropsGiveEnergy"),
  "solids-liquids/a-rail-with-no-space-to-grow": liquids("RodBetweenWalls"),
  "solids-liquids/steam-on-ice": liquids("SteamOnIce"),
  "solids-liquids/tea-that-cools": liquids("TeaCools"),
  "solids-liquids/a-shield-between-two-hot-plates": liquids("HeatShield"),
  "solids-liquids/three-rods-at-one-point": liquids("ThreeRods"),
  "solids-liquids/a-spinning-rod-gets-longer": liquids("SpinningRod"),

  "thermodynamics-physics/signs-in-the-first-law": heat("FirstLaw"),
  "thermodynamics-physics/work-of-an-expanding-gas": heat("SteadyPressure"),
  "thermodynamics-physics/best-possible-engine": heat("BestEngine"),
  "thermodynamics-physics/where-does-the-heat-go": heat("HeatSplits"),
  "thermodynamics-physics/cooling-without-giving-heat": heat("SlowExpansion"),
  "thermodynamics-physics/an-engine-that-runs-backwards": heat("EngineBackwards"),
  "thermodynamics-physics/heat-capacity-of-an-unusual-process": heat("SteepProcess"),
  "thermodynamics-physics/two-engines-in-a-chain": heat("EngineChain"),
  "thermodynamics-physics/pressure-grows-with-volume": heat("PressureWithVolume"),

  "gravitation/one-quarter-of-the-weight": gravity("QuarterWeight"),
  "gravitation/down-a-deep-mine": gravity("DeepMine"),
  "gravitation/two-thirds-of-the-escape-speed": gravity("TwoThirdsUp"),
  "gravitation/potential-where-the-field-is-zero": gravity("FieldIsZero"),
  "gravitation/falling-through-a-cavity": gravity("Cavity"),

  "laws-of-motion/book-on-a-table": laws("BookAndEarth"),
  "laws-of-motion/friction-that-has-not-reached-its-limit": laws("FrictionOnSlope"),
  "laws-of-motion/banked-road-without-friction": laws("BankedRoad"),
  "laws-of-motion/smooth-or-rough-slope": laws("TwoSlopes"),
  "laws-of-motion/rope-around-a-pole": laws("RopeOnPole"),

  "oscillations-waves/energy-half-way-out": swings("EnergyHalfWay"),
  "oscillations-waves/two-pipes-in-tune": swings("TwoPipes"),
  "oscillations-waves/tuning-a-string-by-ear": swings("TuningByBeats"),
  "oscillations-waves/adding-mass-in-mid-swing": swings("ClayOnBlock"),

  "work-energy-power/a-little-more-momentum": work("MomentumSquare"),
  "work-energy-power/engine-with-constant-power": work("SteadyPower"),
  "work-energy-power/where-can-the-particle-rest": work("HillAndValley"),

  "rotational-motion/hardest-to-spin": turning("HardestToSpin"),
  "rotational-motion/two-tangents": turning("TwoTangentAxes"),
  "rotational-motion/sharing-energy-while-rolling": turning("RollingEnergy"),
  "rotational-motion/turning-up-to-speed": turning("SpeedingWheel"),

  "kinematics/the-last-second-of-a-fall": kinematics("LastSecond"),
  "kinematics/braking-that-depends-on-speed": kinematics("BoatSlowsDown"),
  "kinematics/reading-a-parabola": kinematics("ParabolaPath"),
};
