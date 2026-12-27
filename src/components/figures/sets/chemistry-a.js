import { from } from "../load";

const basic = from(() => import("../chapters/basic-concepts"));
const atomic = from(() => import("../chapters/atomic-structure"));
const periodic = from(() => import("../chapters/periodicity"));
const bonding = from(() => import("../chapters/chemical-bonding"));
const thermo = from(() => import("../chapters/thermodynamics-chemistry"));
const solutions = from(() => import("../chapters/solutions"));
const balance = from(() => import("../chapters/equilibrium"));
const redox = from(() => import("../chapters/redox-electrochemistry"));
const kinetics = from(() => import("../chapters/chemical-kinetics"));

export default {
  "basic-concepts/the-most-molecules": basic("MostMolecules"),
  "basic-concepts/a-simple-formula": basic("SimpleFormula"),
  "basic-concepts/which-one-runs-out-first": basic("RunsOutFirst"),
  "basic-concepts/mixing-two-solutions": basic("MixingSolutions"),
  "basic-concepts/water-in-a-blue-crystal": basic("BlueCrystal"),
  "basic-concepts/what-a-warm-day-changes": basic("WarmDay"),
  "basic-concepts/an-unknown-gas-is-burnt": basic("GasIsBurnt"),
  "basic-concepts/two-colour-changes-in-one-titration": basic("TwoEndPoints"),

  "atomic-structure/room-in-a-shell": atomic("RoomInAShell"),
  "atomic-structure/where-the-electron-never-is": atomic("WhereItNeverIs"),
  "atomic-structure/iron-loses-three-electrons": atomic("IronIon"),
  "atomic-structure/order-of-energies": atomic("OrderOfEnergies"),
  "atomic-structure/an-excited-lithium-ion": atomic("LithiumIon"),
  "atomic-structure/hydrogen-is-special": atomic("HydrogenIsSpecial"),
  "atomic-structure/an-orbital-from-its-nodes": atomic("OrbitalFromNodes"),
  "atomic-structure/inside-the-bohr-radius": atomic("InsideBohrRadius"),

  "periodicity/the-largest-atom": periodic("LargestAtom"),
  "periodicity/place-in-the-table": periodic("PlaceInTable"),
  "periodicity/same-electrons-different-size": periodic("SameElectrons"),
  "periodicity/a-jump-in-the-numbers": periodic("JumpInNumbers"),
  "periodicity/nitrogen-and-oxygen": periodic("NitrogenOxygen"),
  "periodicity/a-long-period": periodic("LongPeriod"),
  "periodicity/order-of-four-neighbours": periodic("FourNeighbours"),
  "periodicity/chlorine-and-fluorine": periodic("ChlorineFluorine"),
  "periodicity/half-ionised": periodic("HalfIonised"),

  "chemical-bonding/lone-pairs-on-xenon": bonding("XenonPairs"),
  "chemical-bonding/removing-an-electron-from-oxygen": bonding("RemoveElectron"),
  "chemical-bonding/angles-in-four-hydrides": bonding("HydrideAngles"),
  "chemical-bonding/how-many-are-magnetic": bonding("HowManyMagnetic"),
  "chemical-bonding/four-relatives-of-oxygen": bonding("FourRelatives"),
  "chemical-bonding/molecules-with-lone-pairs": bonding("FourShapes"),
  "chemical-bonding/adding-up-lone-pairs": bonding("AddingLonePairs"),
  "chemical-bonding/how-ionic-is-hcl": bonding("HowIonic"),
  "chemical-bonding/which-ones-are-flat": bonding("WhichAreFlat"),

  "thermodynamics-chemistry/heat-in-work-out": thermo("HeatInWorkOut"),
  "thermodynamics-chemistry/energy-from-bonds": thermo("EnergyFromBonds"),
  "thermodynamics-chemistry/when-does-it-start-to-run": thermo("WhenItStarts"),
  "thermodynamics-chemistry/formation-of-methane": thermo("MethaneCycle"),
  "thermodynamics-chemistry/largest-work-of-an-expansion": thermo("LargestWork"),
  "thermodynamics-chemistry/a-weak-acid-costs-energy": thermo("WeakAcidCost"),
  "thermodynamics-chemistry/fast-and-slow-expansion": thermo("FastAndSlow"),
  "thermodynamics-chemistry/cooling-against-a-constant-pressure": thermo("CoolingPiston"),
  "thermodynamics-chemistry/a-crystal-from-its-elements": thermo("CrystalCycle"),
  "thermodynamics-chemistry/water-that-freezes-below-0-c": thermo("FreezeBelowZero"),

  "solutions/gas-in-a-cold-drink": solutions("ColdDrink"),
  "solutions/which-one-freezes-last": solutions("FreezesLast"),
  "solutions/stronger-together": solutions("StrongerTogether"),
  "solutions/pressure-above-a-mixture": solutions("PressureAbove"),
  "solutions/what-the-vapour-contains": solutions("VapourContains"),
  "solutions/molecules-that-pair-up": solutions("PairUp"),
  "solutions/red-cells-in-salt-water": solutions("RedCells"),
  "solutions/how-much-ice": solutions("HowMuchIce"),
  "solutions/distilling-twice": solutions("DistillingTwice"),

  "equilibrium/making-more-ammonia": balance("MoreAmmonia"),
  "equilibrium/half-neutralised": balance("HalfNeutralised"),
  "equilibrium/how-far-does-it-break-up": balance("BreakUp"),
  "equilibrium/dissolving-a-fluoride": balance("DissolvingFluoride"),
  "equilibrium/which-one-falls-out-first": balance("FallsOutFirst"),
  "equilibrium/two-acids-together": balance("TwoAcids"),
  "equilibrium/giving-and-taking-a-proton": balance("GivingProtons"),
  "equilibrium/surprises-with-ph": balance("SurprisesWithPh"),
  "equilibrium/four-mixtures-and-their-ph": balance("FourMixtures"),
  "equilibrium/a-solid-that-gives-two-gases": balance("TwoGases"),

  "redox-electrochemistry/who-gives-who-takes": redox("GivesAndTakes"),
  "redox-electrochemistry/a-simple-battery": redox("SimpleBattery"),
  "redox-electrochemistry/silver-from-a-solution": redox("SilverFromSolution"),
  "redox-electrochemistry/permanganate-and-iron": redox("PermanganateIron"),
  "redox-electrochemistry/a-cell-with-little-copper": redox("LittleCopper"),
  "redox-electrochemistry/how-much-of-the-acid-is-ionised": redox("AcidIonised"),
  "redox-electrochemistry/titrating-oxalic-acid": redox("TitratingOxalic"),
  "redox-electrochemistry/rust-and-batteries": redox("ScratchedLayers"),
  "redox-electrochemistry/from-iron-iii-to-iron": redox("IronThree"),
  "redox-electrochemistry/a-cell-that-measures-acidity": redox("MeasuresAcidity"),

  "chemical-kinetics/three-half-lives": kinetics("ThreeHalfLives"),
  "chemical-kinetics/double-everything": kinetics("DoubleEverything"),
  "chemical-kinetics/a-steady-loss": kinetics("SteadyLoss"),
  "chemical-kinetics/reading-a-table": kinetics("ReadingTable"),
  "chemical-kinetics/what-a-catalyst-does": kinetics("CatalystHill"),
  "chemical-kinetics/following-a-gas-by-its-pressure": kinetics("GasPressure"),
  "chemical-kinetics/a-line-through-the-origin": kinetics("ThroughOrigin"),
  "chemical-kinetics/a-reaction-in-two-steps": kinetics("TwoStepWay"),
  "chemical-kinetics/two-ways-at-the-same-time": kinetics("TwoWays"),
  "chemical-kinetics/the-best-moment-to-stop": kinetics("BestMoment"),
};
