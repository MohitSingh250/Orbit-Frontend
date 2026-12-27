import { from } from "../load";

const basics = from(() => import("../chapters/organic-basics"));
const hydrocarbons = from(() => import("../chapters/hydrocarbons"));
const halogens = from(() => import("../chapters/organic-halogens"));
const oxygen = from(() => import("../chapters/organic-oxygen"));
const nitrogen = from(() => import("../chapters/organic-nitrogen"));
const biomolecules = from(() => import("../chapters/biomolecules"));
const purification = from(() => import("../chapters/organic-purification"));
const practical = from(() => import("../chapters/practical-chemistry"));
const coordination = from(() => import("../chapters/coordination"));
const metals = from(() => import("../chapters/d-f-block"));
const pBlock = from(() => import("../chapters/p-block"));

export default {
  "organic-basics/rings-and-double-bonds": basics("RingsAndDoubleBonds"),
  "organic-basics/chains-of-five-carbons": basics("ChainsOfFive"),
  "organic-basics/the-most-stable-cation": basics("StableCation"),
  "organic-basics/two-alike-centres": basics("AlikeCentres"),
  "organic-basics/the-odd-ring-out": basics("OddRing"),
  "organic-basics/every-place-on-the-ring": basics("EveryPlace"),
  "organic-basics/counting-c-h-bonds": basics("CountingHydrogen"),
  "organic-basics/a-double-bond-between-two-centres": basics("DoubleBondAndCentres"),

  "hydrocarbons/a-quick-test-for-a-double-bond": hydrocarbons("QuickTest"),
  "hydrocarbons/where-does-the-bromine-go": hydrocarbons("WhereBromineGoes"),
  "hydrocarbons/kinds-of-hydrogen": hydrocarbons("KindsOfHydrogen"),
  "hydrocarbons/back-from-the-pieces": hydrocarbons("BackFromPieces"),
  "hydrocarbons/cis-or-trans": hydrocarbons("CisOrTrans"),
  "hydrocarbons/a-mixed-wurtz-reaction": hydrocarbons("MixedWurtz"),
  "hydrocarbons/turning-around-a-single-bond": hydrocarbons("Newman"),
  "hydrocarbons/gases-from-an-electrolysis": hydrocarbons("KolbeCell"),
  "hydrocarbons/how-stable-is-benzene": hydrocarbons("BenzeneEnergy"),
  "hydrocarbons/a-cation-that-moves": hydrocarbons("MovingCation"),

  "organic-halogens/room-for-the-attack": halogens("RoomForAttack"),
  "organic-halogens/twice-as-much-of-both": halogens("TwiceAsMuch"),
  "organic-halogens/all-alkenes-from-one-halide": halogens("AllAlkenes"),
  "organic-halogens/which-one-falls-apart-first": halogens("FallsApart"),
  "organic-halogens/more-inverted-than-kept": halogens("Racemisation"),
  "organic-halogens/the-path-decides-the-shape": halogens("Umbrella"),
  "organic-halogens/every-alkene-from-a-tertiary-halide": halogens("EveryAlkene"),
  "organic-halogens/two-paths-at-the-same-time": halogens("TwoPaths"),
  "organic-halogens/one-alkene-and-no-other": halogens("OneAlkene"),

  "organic-oxygen/cloudy-at-once": oxygen("LucasTest"),
  "organic-oxygen/who-makes-the-silver-mirror": oxygen("SilverMirror"),
  "organic-oxygen/no-hydrogen-next-door": oxygen("NoHydrogen"),
  "organic-oxygen/half-to-acid-half-to-alcohol": oxygen("Cannizzaro"),
  "organic-oxygen/two-aldehydes-how-many-products": oxygen("AldolTable"),
  "organic-oxygen/which-bond-breaks": oxygen("EtherCleavage"),
  "organic-oxygen/high-boiling-points": oxygen("AcidPair"),
  "organic-oxygen/aromatic-carbonyl-compounds": oxygen("AromaticCarbonyl"),
  "organic-oxygen/an-alcohol-that-changes-its-skeleton": oxygen("MovingMethyl"),
  "organic-oxygen/an-ester-and-three-clues": oxygen("EsterClues"),

  "organic-nitrogen/all-the-way-to-the-salt": nitrogen("ToTheSalt"),
  "organic-nitrogen/one-carbon-less": nitrogen("CarbonLess"),
  "organic-nitrogen/methylamines-in-water": nitrogen("AminesInWater"),
  "organic-nitrogen/a-surprise-in-the-nitration": nitrogen("NitrationSurprise"),
  "organic-nitrogen/the-solid-that-does-not-dissolve": nitrogen("Hinsberg"),
  "organic-nitrogen/five-compounds-in-a-row": nitrogen("FiveInARow"),
  "organic-nitrogen/primary-amines-with-four-carbons": nitrogen("PrimaryAmines"),
  "organic-nitrogen/from-an-amide-to-a-dye": nitrogen("AmideToDye"),

  "biomolecules/links-in-a-chain": biomolecules("LinksInAChain"),
  "biomolecules/no-charge-on-the-whole": biomolecules("NoCharge"),
  "biomolecules/pairs-in-a-double-strand": biomolecules("BasePairs"),
  "biomolecules/a-boiled-egg": biomolecules("BoiledEgg"),
  "biomolecules/two-forms-of-one-ring": biomolecules("TwoAnomers"),
  "biomolecules/three-amino-acids-in-a-row": biomolecules("Tripeptides"),
  "biomolecules/a-solution-that-turns-the-light": biomolecules("Mutarotation"),
  "biomolecules/when-sugar-stops-turning-light": biomolecules("SugarStops"),

  "organic-purification/two-isomers-in-steam": purification("SteamIsomers"),
  "organic-purification/a-spot-on-the-plate": purification("PlateSpot"),
  "organic-purification/bromine-as-silver-bromide": purification("SilverBromide"),
  "organic-purification/ammonia-caught-in-acid": purification("Kjeldahl"),
  "organic-purification/nitrogen-over-water": purification("NitrogenOverWater"),
  "organic-purification/sulfur-as-barium-sulfate": purification("BariumSulfate"),
  "organic-purification/an-amine-from-its-ashes": purification("AmineAshes"),

  "practical-chemistry/a-ring-between-two-liquids": practical("BrownRing"),
  "practical-chemistry/oxalic-acid-against-permanganate": practical("OxalicTitration"),
  "practical-chemistry/why-acid-comes-first": practical("AcidFirst"),
  "practical-chemistry/dissolves-in-one-base-only": practical("OneBaseOnly"),
  "practical-chemistry/heat-of-neutralisation": practical("Neutralisation"),
  "practical-chemistry/how-pure-is-the-salt": practical("PureSalt"),
  "practical-chemistry/the-cross-that-disappears": practical("HiddenCross"),
  "practical-chemistry/two-indicators-one-flask": practical("TwoIndicators"),

  "coordination/counting-the-bonds-to-the-metal": coordination("ThreeRings"),
  "coordination/a-weak-ligand-on-cobalt": coordination("WeakLigand"),
  "coordination/energy-in-a-crystal-field": coordination("FieldEnergy"),
  "coordination/all-stereoisomers": coordination("AllStereoisomers"),
  "coordination/which-one-absorbs-the-shortest-waves": coordination("WavesAndGaps"),
  "coordination/silver-chloride-from-a-cobalt-salt": coordination("FreeChloride"),
  "coordination/four-complexes-of-nickel": coordination("NickelShapes"),
  "coordination/tetrahedron-and-octahedron": coordination("TwoFields"),
  "coordination/adding-up-single-electrons": coordination("SingleElectrons"),

  "d-f-block/a-magnetic-iron-ion": metals("IronMoment"),
  "d-f-block/twins-in-the-table": metals("Twins"),
  "d-f-block/half-a-shell-of-f-electrons": metals("HalfShell"),
  "d-f-block/permanganate-and-iodide-in-neutral-solution": metals("IodideElectrons"),
  "d-f-block/why-copper-is-noble": metals("CopperLadder"),
  "d-f-block/iron-in-an-ore": metals("IronOre"),
  "d-f-block/green-violet-colourless": metals("FollowManganese"),

  "p-block/how-many-protons-can-it-give": pBlock("PhosphorousAcid"),
  "p-block/strength-of-the-hydrogen-halides": pBlock("HydrogenHalides"),
  "p-block/bonds-in-white-phosphorus": pBlock("WhitePhosphorus"),
  "p-block/boiling-points-in-group-15": pBlock("HydrideBoiling"),
  "p-block/chlorine-in-hot-alkali": pBlock("HotAlkali"),
  "p-block/boron-halides": pBlock("BackBonding"),
  "p-block/acids-with-two-sulfur-atoms-and-one-with-one": pBlock("SulfurAcids"),
  "p-block/from-phosphorus-to-a-phosphide": pBlock("ToPhosphide"),
};
