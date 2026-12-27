import { from } from "../load";

const emWaves = from(() => import("../chapters/em-waves"));
const dual = from(() => import("../chapters/dual-nature"));
const current = from(() => import("../chapters/current-electricity"));
const electro = from(() => import("../chapters/electrostatics"));
const magnetism = from(() => import("../chapters/magnetism"));
const emi = from(() => import("../chapters/emi-ac"));
const optics = from(() => import("../chapters/optics"));
const nuclei = from(() => import("../chapters/atoms-nuclei"));
const devices = from(() => import("../chapters/electronic-devices"));
const skills = from(() => import("../chapters/experimental-skills"));

export default {
  "em-waves/from-short-to-long-waves": emWaves("Spectrum"),
  "em-waves/electric-part-of-a-wave": emWaves("ElectricPart"),
  "em-waves/where-does-b-point": emWaves("WhereB"),
  "em-waves/light-in-a-plastic": emWaves("InPlastic"),
  "em-waves/current-through-an-empty-gap": emWaves("EmptyGap"),
  "em-waves/reading-a-wave-equation": emWaves("WaveEquation"),
  "em-waves/field-near-a-small-lamp": emWaves("SmallLamp"),
  "em-waves/energy-in-the-two-fields": emWaves("TwoEnergies"),
  "em-waves/a-wave-inside-glass": emWaves("InsideGlass"),
  "em-waves/light-pushes-a-mirror": emWaves("LightOnMirror"),
  "em-waves/a-sail-held-up-by-sunlight": emWaves("SunSail"),

  "dual-nature/energy-of-a-photon": dual("PhotonEnergy"),
  "dual-nature/which-light-frees-electrons": dual("WhichLight"),
  "dual-nature/wavelength-of-an-electron": dual("FastElectron"),
  "dual-nature/one-slope-for-all-metals": dual("OneSlope"),
  "dual-nature/stopping-the-electrons": dual("StopThem"),
  "dual-nature/proton-and-alpha-particle": dual("ProtonAndAlpha"),
  "dual-nature/two-wavelengths-one-metal": dual("TwoWavelengths"),
  "dual-nature/wavelength-on-the-move": dual("OnTheMove"),
  "dual-nature/a-ball-that-charges-itself": dual("SelfCharging"),
  "dual-nature/electrons-behind-a-slit": dual("BehindASlit"),

  "current-electricity/the-lamp-lights-at-once": current("LampAtOnce"),
  "current-electricity/a-wire-pulled-longer": current("PulledWire"),
  "current-electricity/resistance-inside-a-cell": current("InsideACell"),
  "current-electricity/two-bulbs-in-a-row": current("TwoBulbs"),
  "current-electricity/two-cells-side-by-side": current("TwoCells"),
  "current-electricity/the-balance-point-moves": current("MetreBridge"),
  "current-electricity/a-ladder-that-shrinks": current("Ladder"),
  "current-electricity/a-capacitor-that-leaks": current("LeakyCapacitor"),

  "electrostatics/inside-a-charged-metal-ball": electro("MetalBall"),
  "electrostatics/charge-in-the-middle-of-a-face": electro("ChargeOnFace"),
  "electrostatics/half-filled-capacitor": electro("HalfFilled"),
  "electrostatics/sharing-a-charge": electro("ShareCharge"),
  "electrostatics/an-earthed-shell-inside-another": electro("EarthedShell"),
  "electrostatics/where-three-charges-balance": electro("ThreeCharges"),
  "electrostatics/two-spheres-and-a-wire": electro("TwoSpheres"),
  "electrostatics/a-capacitor-cut-off-from-its-battery": electro("CutOff"),
  "electrostatics/the-strongest-field-inside-a-cloud": electro("ChargeCloud"),
  "electrostatics/a-charged-drop-splits": electro("DropSplits"),

  "magnetism/along-the-field": magnetism("AlongTheField"),
  "magnetism/field-near-a-wire": magnetism("NearAWire"),
  "magnetism/does-the-field-give-energy": magnetism("NoWork"),
  "magnetism/two-wires-side-by-side": magnetism("TwoWires"),
  "magnetism/one-wire-more-turns": magnetism("MoreTurns"),
  "magnetism/letting-most-of-the-current-pass-by": magnetism("Shunt"),
  "magnetism/magnetic-materials": magnetism("Materials"),
  "magnetism/a-charged-rod-that-turns": magnetism("ChargedRod"),
  "magnetism/a-field-that-grows-with-distance": magnetism("GrowingField"),

  "emi-ac/emf-in-a-coil": emi("TenTurns"),
  "emi-ac/peak-of-the-mains": emi("MainsPeak"),
  "emi-ac/a-small-transformer": emi("SmallTransformer"),
  "emi-ac/voltage-across-the-coil-at-resonance": emi("Resonance"),
  "emi-ac/a-current-that-is-still-growing": emi("GrowingCurrent"),
  "emi-ac/adding-a-capacitor": emi("AddCapacitor"),

  "optics/how-deep-is-the-pool": optics("Pool"),
  "optics/a-glass-lens-in-water": optics("LensInWater"),
  "optics/slits-of-different-brightness": optics("TwoBrightness"),
  "optics/the-wide-bright-band": optics("OneSlit"),
  "optics/a-third-polariser": optics("ThirdPolariser"),
  "optics/mica-in-front-of-a-slit": optics("SheetOnSlit"),
  "optics/brightness-away-from-the-centre": optics("AwayFromCentre"),
  "optics/a-lens-with-a-mirror-on-its-back": optics("SilveredLens"),
  "optics/a-ray-that-bends-downwards": optics("BendingRay"),

  "atoms-nuclei/two-nuclei-compared": nuclei("TwoNuclei"),
  "atoms-nuclei/freeing-an-excited-electron": nuclei("FreeIt"),
  "atoms-nuclei/energy-that-holds-helium-together": nuclei("LostMass"),
  "atoms-nuclei/first-lines-of-two-series": nuclei("FirstLines"),
  "atoms-nuclei/energy-from-fission": nuclei("Fission"),
  "atoms-nuclei/hydrogen-and-the-helium-ion": nuclei("HeliumIon"),
  "atoms-nuclei/an-atom-without-a-nucleus": nuclei("Positronium"),
  "atoms-nuclei/atom-hits-atom": nuclei("AtomHitsAtom"),
  "atoms-nuclei/measuring-the-blood": nuclei("BloodSample"),
  "atoms-nuclei/made-and-lost-at-the-same-time": nuclei("MadeAndLost"),

  "electronic-devices/silicon-with-a-little-arsenic": devices("Arsenic"),
  "electronic-devices/how-often-does-nand-give-1": devices("NandTable"),
  "electronic-devices/a-junction-with-a-battery": devices("Junction"),
  "electronic-devices/colour-of-an-led": devices("LedColour"),
  "electronic-devices/two-inverters-and-a-nand": devices("TwoInverters"),
  "electronic-devices/electrons-in-p-type-silicon": devices("MassAction"),
  "electronic-devices/ripples-after-a-rectifier": devices("Ripples"),
  "electronic-devices/a-circuit-with-three-inputs": devices("ThreeInputs"),
  "electronic-devices/two-real-diodes-side-by-side": devices("RealDiodes"),
  "electronic-devices/worse-than-pure": devices("WorseThanPure"),

  "experimental-skills/weighing-a-ruler": skills("WeighRuler"),
  "experimental-skills/two-pins-that-move-together": skills("TwoPins"),
  "experimental-skills/index-of-a-glass-slab": skills("GlassSlab"),
  "experimental-skills/half-the-needle-s-swing": skills("HalfSwing"),
  "experimental-skills/the-tube-is-a-little-longer": skills("ResonanceTube"),
  "experimental-skills/a-vernier-with-an-error": skills("ZeroError"),
  "experimental-skills/a-straight-line-from-a-mirror": skills("MirrorGraph"),
  "experimental-skills/hot-metal-in-cold-water": skills("HotMetal"),
  "experimental-skills/balls-that-sink-in-oil": skills("SinkingBalls"),
  "experimental-skills/a-slope-that-gives-stiffness": skills("StretchedWire"),
  "experimental-skills/a-swing-that-dies-away": skills("DyingSwing"),
};
