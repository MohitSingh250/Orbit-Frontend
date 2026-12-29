// Questions to predict a result. Every function makes one with new numbers: { ask, answer, unit, off?, options?, why, setup? }.
// `off` is how far a number may be off, at least 3 % are always fine. `setup` holds the names of the sliders and choices.
import { G, R, TWIST, bridge, cell, circuit, crash, enough, fillD, flight, image, inField, orbitOf, photo, rollDown, slits, swing, vapour } from "./science";
import { num, tex } from "../../utils/lab";

const one = (list) => list[Math.floor(Math.random() * list.length)];
/** A number between two ends in steps. */
const pick = (from, to, step = 1) => Number((from + Math.floor(Math.random() * (Math.round((to - from) / step) + 1)) * step).toFixed(6));
const round = (x, digits = 1) => Number(x.toFixed(digits));
/** A question with words to choose from. The right one comes first here and is mixed in with the others. */
function choice(ask, words, why, setup) {
  const options = [...words].sort(() => Math.random() - 0.5);
  return { ask, options, answer: options.indexOf(words[0]), why, setup };
}

export const QUESTIONS = {
  throw: [
    () => {
      const [speed, angle] = [pick(10, 20), one([15, 30, 45, 60, 75])];
      return { ask: `A ball is thrown from the ground with ${speed} m/s at ${angle}°. How far does it fly? Take g = 9.8 m/s².`, answer: round(flight(speed, angle).range), unit: "m", why: `$R=\\dfrac{u^2\\sin2\\theta}{g}=\\dfrac{${speed}^2\\cdot\\sin${2 * angle}^\\circ}{9.8}$`, setup: { Speed: speed, Angle: angle, "Height of the roof": 0 } };
    },
    () => {
      const [speed, height] = [pick(8, 20), pick(5, 15)];
      return { ask: `A ball is thrown straight forward (0°) with ${speed} m/s from a roof of ${height} m. How long is it in the air? Take g = 9.8 m/s².`, answer: round(flight(speed, 0, height).time, 2), unit: "s", why: `The speed forward does not matter: $t=\\sqrt{\\dfrac{2h}{g}}=\\sqrt{\\dfrac{${2 * height}}{9.8}}$`, setup: { Speed: speed, Angle: 0, "Height of the roof": height } };
    },
    () => {
      const angle = pick(20, 40, 5);
      return { ask: `A throw at ${angle}° lands at some place. With which other angle does the ball land there too, with the same speed from the ground?`, answer: 90 - angle, unit: "°", off: 0.5, why: `$\\sin2\\theta$ is the same for $\\theta$ and $90^\\circ-\\theta$.`, setup: { Speed: 20, Angle: 90 - angle, "Height of the roof": 0 } };
    },
  ],
  slope: [
    () => {
      const mu = pick(0.2, 0.9, 0.1);
      return { ask: `The friction coefficient at rest is ${num(mu, 1)}. At which angle does the block begin to slip?`, answer: round((Math.atan(mu) * 180) / Math.PI), unit: "°", off: 0.8, why: `$\\tan\\theta=\\mu$, so $\\theta=\\tan^{-1}${mu}$. The mass does not matter.`, setup: { "Friction μ at rest": mu } };
    },
    () => {
      const [angle, mass] = [pick(5, 14), pick(1, 4, 0.5)];
      return { ask: `A block of ${num(mass)} kg rests on a board at ${angle}°, with μ = 0.5. How large is the friction? Take g = 9.8 m/s².`, answer: round(mass * G * Math.sin((angle * Math.PI) / 180), 2), unit: "N", why: `It is at rest, so friction is only $mg\\sin\\theta$, not $\\mu N$.`, setup: { "Friction μ at rest": 0.5, Mass: mass, Angle: angle } };
    },
  ],
  collision: [
    () => {
      const [m1, u1, m2] = [pick(1, 5), pick(2, 5), pick(1, 6)];
      return { ask: `A cart of ${m1} kg with ${u1} m/s hits a cart of ${m2} kg at rest, and they stick together (e = 0). How fast are they afterwards?`, answer: round(crash(m1, u1, m2, 0, 0).v1, 2), unit: "m/s", why: `The momentum stays: $v=\\dfrac{${m1}\\cdot${u1}}{${m1}+${m2}}$`, setup: { "Mass of cart 1": m1, "Speed of cart 1": u1, "Mass of cart 2": m2, "Velocity of cart 2": 0, "Bounce, e": 0 } };
    },
    () => {
      const [m, u1, e] = [pick(1, 4), pick(2, 5), one([0.2, 0.4, 0.5, 0.6, 0.8])];
      const lost = (1 - e * e) / 2;
      return { ask: `Two equal carts of ${m} kg: one comes with ${u1} m/s, the other is at rest, e = ${e}. What part of the energy is lost, in percent?`, answer: round(100 * lost), unit: "%", why: `$\\Delta E=\\dfrac12\\cdot\\dfrac{m_1m_2}{m_1+m_2}(1-e^2)u^2$, and for equal masses that is $\\dfrac{1-e^2}2$ of the energy.`, setup: { "Mass of cart 1": m, "Speed of cart 1": u1, "Mass of cart 2": m, "Velocity of cart 2": 0, "Bounce, e": e } };
    },
  ],
  rolling: [
    () => {
      const [[shape, name, k, words], angle] = [one([["ring", "ring", 1, "1"], ["disc", "disc", 0.5, "\\frac12"], ["ball", "solid ball", 0.4, "\\frac25"]]), one([10, 20, 30])];
      return { ask: `A ${name} rolls down a slope of ${angle}° without slipping. What is its acceleration? Take g = 9.8 m/s².`, answer: round(rollDown(k, angle, 1).a, 2), unit: "m/s²", why: `$a=\\dfrac{g\\sin\\theta}{1+I/mr^2}=\\dfrac{9.8\\sin${angle}^\\circ}{1+${words}}$`, setup: { A: shape, Angle: angle, "Friction μ": 1 } };
    },
    () => choice("Which one arrives first, when all of them roll down the same slope from rest?", ["Solid ball", "Disc", "Hollow ball", "Ring"], "The smaller $I/mr^2$ is, the less energy goes into turning: $\\frac25<\\frac12<\\frac23<1$.", { A: "ball", B: "disc", Angle: 20, "Friction μ": 1 }),
  ],
  orbit: [
    () => {
      const v = one([0.8, 0.85, 0.9, 1.1, 1.2, 1.25]);
      return { ask: `A satellite is launched sideways at distance r with ${num(v, 2)} v₀, where v₀ belongs to the circle. How far away is it on the opposite side, in units of r?`, answer: round(orbitOf(v).other, 2), unit: "r", why: `From energy and angular momentum: $\\dfrac{r'}{r}=\\dfrac{v^2}{2v_0^2-v^2}=\\dfrac{${tex(v * v, 4)}}{2-${tex(v * v, 4)}}$`, setup: { "Speed at the launch": v } };
    },
    () => choice("A satellite is launched sideways with 1.3 times the speed for a circle. What is its path?", ["An ellipse, and the launch point is the nearest point", "An ellipse, and the launch point is the farthest point", "A parabola, it just escapes", "A larger circle"], "It escapes only from $\\sqrt2=1.41$ on. It is faster than on the circle, so it climbs away from the launch point.", { "Speed at the launch": 1.3 }),
  ],
  spring: [
    () => {
      const [mass, k] = [pick(0.5, 4, 0.5), pick(5, 40, 5)];
      return { ask: `A block of ${num(mass)} kg on a smooth table is fixed to a spring with ${k} N/m. How long does one swing take?`, answer: round(2 * Math.PI * Math.sqrt(mass / k), 2), unit: "s", why: `$T=2\\pi\\sqrt{\\dfrac mk}=2\\pi\\sqrt{\\dfrac{${mass}}{${k}}}$`, setup: { Mass: mass, "Spring constant": k } };
    },
    () => {
      const [k, cm] = [pick(10, 40, 10), pick(10, 30, 5)];
      return { ask: `A spring with ${k} N/m swings with an amplitude of ${cm} cm and a mass of 1 kg. How fast is the block in the middle?`, answer: round((cm / 100) * Math.sqrt(k), 2), unit: "m/s", why: `All the energy is in the motion there: $v=A\\sqrt{\\dfrac km}=${cm / 100}\\sqrt{${k}}$`, setup: { Mass: 1, "Spring constant": k, Pull: cm / 100 } };
    },
  ],
  string: [
    () => {
      const [pull, loops] = [one([20, 45, 80, 125]), pick(1, 3)];
      const f = loops * swing(10, pull, false).first;
      return { ask: `A string of 1.2 m with 5 g per metre is held at both ends and pulled with ${pull} N. At which frequency does it swing in ${loops} ${loops === 1 ? "loop" : "loops"}?`, answer: round(f), unit: "Hz", why: `$v=\\sqrt{\\dfrac T\\mu}=\\sqrt{\\dfrac{${pull}}{0.005}}=${tex(Math.sqrt(pull / 0.005), 0)}$ m/s and $f=\\dfrac{${loops}v}{2L}$`, setup: { "The other end": "held", "Pull on the string": pull, Frequency: round(f * 2, 0) / 2 } };
    },
    () => choice("A string has its first resonance at 20 Hz with one end held and one end free. Where is the next one?", ["60 Hz", "40 Hz", "30 Hz", "80 Hz"], "With one free end only the odd multiples exist: 1, 3, 5 …, because an odd number of quarter waves must fit.", { "The other end": "free", "Pull on the string": 45, Frequency: 59 }),
  ],
  gas: [
    () => {
      const v = one([10, 15, 20]);
      return { ask: `One mole of a gas with single atoms is pressed without heat from 30 L at 300 K to ${v} L. How hot does it get?`, answer: Math.round(300 * (30 / v) ** (2 / 3)), unit: "K", why: `$TV^{\\gamma-1}$ stays the same, with $\\gamma=\\frac53$: $T=300\\cdot\\left(\\dfrac{30}{${v}}\\right)^{2/3}$`, setup: { "What stays the same": "heat", Volume: v } };
    },
    () => {
      const v = one([15, 20, 40]);
      return { ask: `One mole of a gas stays at 300 K while its volume goes from 30 L to ${v} L. How much work does the gas do? Give the sign. R = 8.314.`, answer: Math.round(R * 300 * Math.log(v / 30)), unit: "J", why: `$W=RT\\ln\\dfrac{V_2}{V_1}=8.314\\cdot300\\cdot\\ln\\dfrac{${v}}{30}$. ${v < 30 ? "It is pressed, so it is negative." : "It expands, so it is positive."}`, setup: { "What stays the same": "temperature", Volume: v } };
    },
  ],
  charges: [
    () => {
      const [a, b] = one([[4, 1], [1, 4], [6, 1], [5, 2], [3, 6]]);
      return { ask: `Charges of ${a} nC and ${b} nC are 3 m apart. How far from the ${a} nC charge is the point between them without a field?`, answer: round((3 * Math.sqrt(a)) / (Math.sqrt(a) + Math.sqrt(b)), 2), unit: "m", why: `$\\dfrac{${a}}{x^2}=\\dfrac{${b}}{(3-x)^2}$, so $\\dfrac{x}{3-x}=\\sqrt{\\dfrac{${a}}{${b}}}$`, setup: { "Charge A": a, "Charge B": b, "Distance A to B": 3, "Point, across": 0.5, "Point, up": 0 } };
    },
    () => {
      const [a, b] = [pick(2, 6), -pick(1, 6)];
      return { ask: `A point is 1 m away from a charge of ${a} nC and 1 m away from a charge of ${num(b, 0)} nC. What is the potential there? k = 9 × 10⁹.`, answer: 9 * (a + b), unit: "V", off: 0.5, why: `Potentials are added with their signs: $V=9\\left(\\dfrac{${a}}1+\\dfrac{${b}}1\\right)$`, setup: { "Charge A": a, "Charge B": b, "Distance A to B": 2, "Point, across": 0, "Point, up": 0 } };
    },
  ],
  bridge: [
    () => {
      const [r, l] = [pick(2, 10), pick(30, 70, 5)];
      return { ask: `The unknown wire is in the left gap and ${r} Ω in the right one. The needle rests at ${l} cm. How large is the unknown resistance?`, answer: round((r * l) / (100 - l), 2), unit: "Ω", why: `$X=R\\cdot\\dfrac{l}{100-l}=${r}\\cdot\\dfrac{${l}}{${100 - l}}$` };
    },
    () => {
      const [[wire, x], r] = [one([["one", 6.8], ["two", 12.4], ["three", 3.3]]), pick(4, 16)];
      return { ask: `A wire of ${x} Ω is in the left gap and ${r} Ω in the right one. Where does the needle rest?`, answer: round(bridge(x, r, 50).balance), unit: "cm", why: `$l=100\\cdot\\dfrac{X}{X+R}=100\\cdot\\dfrac{${x}}{${tex(x + r)}}$`, setup: { "Unknown wire": wire, "Known resistor": r, "The unknown wire is in the": "left", Jockey: 50 } };
    },
  ],
  magnet: [
    () => {
      const [v, b] = [pick(0.5, 1.5, 0.25), pick(0.1, 0.25, 0.05)];
      return { ask: `A proton flies with ${num(v, 2)} × 10⁶ m/s across a magnetic field of ${num(b, 2)} T. How large is the radius of its circle, in cm? q/m = 9.58 × 10⁷ C/kg.`, answer: round(100 * inField({ v, b, e: 0, mass: 1, charge: 1 }).radius), unit: "cm", why: `$r=\\dfrac{mv}{qB}=\\dfrac{${v}\\cdot10^6}{9.58\\cdot10^7\\cdot${b}}$ m`, setup: { Particle: "proton", "Speed at the start": v, "Magnetic field": b, "Electric field, upwards": 0 } };
    },
    () => {
      const [v, b] = [one([0.5, 1]), one([0.05, 0.1, 0.15])];
      return { ask: `A charge flies with ${num(v)} × 10⁶ m/s through ${num(b, 2)} T. Which electric field lets it go straight on, in kV/m?`, answer: round(v * b * 1000), unit: "kV/m", why: `$qE=qvB$, so $E=vB=${v}\\cdot10^6\\cdot${b}$ V/m`, setup: { "Speed at the start": v, "Magnetic field": b, "Electric field, upwards": round(v * b * 1000) } };
    },
  ],
  resonance: [
    () => {
      const [mh, uf] = [pick(50, 200, 50), one([20, 40, 50, 100])];
      return { ask: `A coil of ${mh} mH and a capacitor of ${uf} µF are in a row. At which frequency is the current largest?`, answer: round(circuit(40, mh, uf, 50).best), unit: "Hz", why: `$f_0=\\dfrac{1}{2\\pi\\sqrt{LC}}$. The resistor does not matter for it.`, setup: { Coil: mh, Capacitor: uf, Frequency: round(circuit(40, mh, uf, 50).best * 2, 0) / 2 } };
    },
    () => {
      const r = one([10, 20, 25, 40, 50]);
      return { ask: `A source of 10 V drives a coil, a capacitor and ${r} Ω in a row, at resonance. How large is the current?`, answer: round(10 / r, 3), unit: "A", why: `Coil and capacitor cancel, so only the resistor is left: $I=\\dfrac{10}{${r}}$ A`, setup: { Resistor: r, Coil: 100, Capacitor: 40, Frequency: 79.5 } };
    },
  ],
  lens: [
    () => {
      const [f, far] = [pick(8, 14), pick(18, 40, 2)];
      return { ask: `A candle stands ${far} cm in front of a convex lens with f = ${f} cm. How far behind the lens is the image?`, answer: round(image("lens", f, -far).v), unit: "cm", why: `$\\dfrac1v=\\dfrac1f+\\dfrac1u=\\dfrac1{${f}}-\\dfrac1{${far}}$`, setup: { "On the bench": "convex", "Focal length": f, "Distance of the candle": far } };
    },
    () => {
      const [f, far] = [pick(10, 20, 2), pick(10, 40, 5)];
      return { ask: `A candle stands ${far} cm in front of a convex mirror with a focal length of ${f} cm. How large is the image compared with the candle, as a number?`, answer: round(image("mirror", f, -far).m, 2), unit: "times", why: `$m=-\\dfrac vu=\\dfrac{f}{f+|u|}=\\dfrac{${f}}{${f + far}}$. It is upright and always smaller.`, setup: { "On the bench": "convexMirror", "Focal length": f, "Distance of the candle": far } };
    },
  ],
  slits: [
    () => {
      const [nm, gap, far] = [pick(450, 650, 50), one([0.25, 0.5, 1]), one([1, 1.5, 2])];
      return { ask: `Light of ${nm} nm falls on two slits ${num(gap, 2)} mm apart. The screen is ${num(far)} m away. How far apart are the bright lines?`, answer: round(slits(nm, gap, far).width, 2), unit: "mm", why: `$\\beta=\\dfrac{\\lambda D}{d}=\\dfrac{${nm}\\cdot10^{-6}\\cdot${far * 1000}}{${gap}}$ mm`, setup: { Wavelength: nm, "Between the slits": gap, "To the screen": far, "Film over the upper slit, n = 1.5": 0 } };
    },
    () => {
      const [nm, film] = [one([500, 600]), one([1.2, 2.4, 3, 6])];
      return { ask: `A film of ${num(film)} µm with n = 1.5 covers one slit. By how many fringes does the pattern of light with ${nm} nm move?`, answer: round((500 * film) / nm, 2), unit: "fringes", why: `$\\dfrac{(n-1)t}{\\lambda}=\\dfrac{0.5\\cdot${film * 1000}}{${nm}}$`, setup: { Wavelength: nm, "Film over the upper slit, n = 1.5": film } };
    },
  ],
  photo: [
    () => {
      const [[metal, name, work], nm] = [one([["cs", "caesium", 2.14], ["na", "sodium", 2.75]]), one([200, 250, 300, 400])];
      return { ask: `Light of ${nm} nm falls on ${name} with a work function of ${work} eV. Which voltage just stops the current? Take hc = 1240 eV nm and give the size.`, answer: round(photo(work, nm, 0, 1).fastest, 2), unit: "V", why: `$eV_0=\\dfrac{1240}{${nm}}-${work}$ eV`, setup: { Metal: metal, Wavelength: nm } };
    },
    () => choice("The current is stopped with a voltage. Now you double the brightness of the light. What happens?", ["Nothing, the current stays zero", "A small current flows again", "The stopping voltage doubles", "The electrons get faster"], "Twice as many photons free twice as many electrons, but each of them has the same energy as before.", { Metal: "na", Wavelength: 300, "Voltage of the right plate": -1.5, "Light, photons": 10 }),
  ],
  decay: [
    () => {
      const [half, n] = [pick(2, 6), pick(2, 4)];
      return { ask: `400 nuclei have a half-life of ${half} s. How many are left after ${half * n} s, on average?`, answer: 400 / 2 ** n, unit: "nuclei", off: 1, why: `${half * n} s are ${n} half-lives: $400\\cdot\\left(\\frac12\\right)^{${n}}$`, setup: { "Half-life": half } };
    },
    () => {
      const [half, part] = [pick(2, 6), one([4, 8, 16])];
      return { ask: `After which time have only 1/${part} of the nuclei not decayed yet, if the half-life is ${half} s?`, answer: half * Math.log2(part), unit: "s", why: `$\\frac1{${part}}=\\left(\\frac12\\right)^{${Math.log2(part)}}$, so it takes ${Math.log2(part)} half-lives.`, setup: { "Half-life": half } };
    },
  ],
  vernier: [
    () => {
      const [mm, line] = [pick(11, 35), pick(1, 9)];
      return { ask: `The zero of the lower scale lies just after ${mm} mm, and its line ${line} meets a line of the upper one. The least count is 0.1 mm and there is no zero error. What is the size?`, answer: round(mm + line / 10), unit: "mm", off: 0.04, why: `$${mm}+${line}\\cdot0.1$ mm` };
    },
    () => {
      const [shown, error] = [pick(12, 30, 0.1), one([0.2, 0.3, -0.2, -0.4])];
      return { ask: `Callipers show ${num(shown)} mm. With closed jaws they show ${num(error)} mm. What is the true size?`, answer: round(shown - error), unit: "mm", off: 0.04, why: `True size = reading − zero error: $${tex(shown)}-(${tex(error)})$` };
    },
  ],
  hydrogen: [
    () => {
      const [to, from] = one([[1, 2], [1, 3], [2, 3], [2, 4], [2, 5]]);
      const ev = 13.6 * (1 / to ** 2 - 1 / from ** 2);
      return { ask: `An electron in hydrogen falls from n = ${from} to n = ${to}. How much energy has the photon?`, answer: round(ev, 2), unit: "eV", why: `$E=13.6\\left(\\dfrac1{${to}^2}-\\dfrac1{${from}^2}\\right)$ eV` };
    },
    () => {
      const n = pick(3, 6);
      return { ask: `Many hydrogen atoms are in the state n = ${n}. How many different lines can their light have at most, on the way down to n = 1?`, answer: (n * (n - 1)) / 2, unit: "lines", off: 0.1, why: `Every pair of levels gives one line: $\\dfrac{n(n-1)}2$` };
    },
  ],
  shapes: [
    () => {
      const [name, right, bonds, lone] = one([["SF₄", "See-saw", 4, 1], ["XeF₄", "Flat square", 4, 2], ["ClF₃", "T-shape", 3, 2], ["NH₃", "Pyramid", 3, 1], ["BrF₅", "Pyramid on a square", 5, 1], ["XeF₂", "Linear", 2, 3]]);
      const others = ["See-saw", "Flat square", "T-shape", "Pyramid", "Linear", "Tetrahedron", "Bent"].filter((x) => x !== right).sort(() => Math.random() - 0.5).slice(0, 3);
      return choice(`Which shape has ${name}?`, [right, ...others], `The middle atom has ${bonds} bonds and ${lone} lone ${lone === 1 ? "pair" : "pairs"}.`, { Bonds: bonds, "Lone pairs": lone });
    },
    () => choice("Which of these molecules has the smallest angle between its bonds?", ["H₂O", "NH₃", "CH₄", "BF₃"], "H₂O has two lone pairs, NH₃ one, CH₄ none: 104.5°, 107° and 109.5°. BF₃ is flat with 120°.", { Bonds: 2, "Lone pairs": 2 }),
  ],
  splitting: [
    () => {
      const [count, strong] = [pick(4, 7), Math.random() < 0.5];
      const { unpaired } = fillD(count, strong, false);
      return { ask: `How many unpaired electrons has an octahedral d${"⁰¹²³⁴⁵⁶⁷"[count]} complex in a ${strong ? "strong" : "weak"} field?`, answer: unpaired, unit: "electrons", off: 0.1, why: strong ? "A strong field pairs the electrons in the lower three places first." : "In a weak field every one of the five places gets one electron before any pair is made.", setup: { "d electrons": count, "Splitting": strong ? 28000 : 12000, "Shape of the complex": "octa" } };
    },
    () => {
      const n = pick(1, 5);
      return { ask: `A complex has ${n} unpaired ${n === 1 ? "electron" : "electrons"}. How large is its magnetic moment, from the spins alone?`, answer: round(Math.sqrt(n * (n + 2)), 2), unit: "µB", why: `$\\mu=\\sqrt{n(n+2)}=\\sqrt{${n}\\cdot${n + 2}}$`, setup: { "d electrons": n, "Splitting": 12000, "Shape of the complex": "octa" } };
    },
  ],
  titration: [
    () => choice("Acetic acid is titrated with NaOH. What is the pH when exactly all of the acid has reacted?", ["Above 7", "Exactly 7", "Below 7", "Equal to the pKₐ"], "Only acetate and Na⁺ are left, and acetate takes H⁺ from water. The pH is about 8.7.", { "Acid in the flask": "weak", "Base added": 25 }),
    () => {
      const added = one([5, 10, 15, 20]);
      return { ask: `25 mL of 0.1 M acetic acid (pKₐ 4.74) get ${added} mL of 0.1 M NaOH. What is the pH?`, answer: round(4.74 + Math.log10(added / (25 - added)), 2), unit: "", off: 0.05, why: `A buffer: $pH=4.74+\\log\\dfrac{${added}}{${25 - added}}$`, setup: { "Acid in the flask": "weak", "Base added": added } };
    },
  ],
  balance: [
    () => choice("N₂O₄ ⇌ 2 NO₂ is at rest. You halve the volume. How does [NO₂] compare with before, when it is at rest again?", ["It is higher", "It is lower", "It is the same", "It is exactly twice as high"], "It first doubles, then the reaction takes a part of it back. The old value is not reached again.", { Volume: 3 }),
    () => choice("Splitting N₂O₄ takes up heat. What happens to K when you heat the gas?", ["K gets larger", "K gets smaller", "K stays, only Q changes", "It depends on the volume"], "For a reaction that takes up heat, $K$ grows with the temperature. The volume never changes $K$.", { Temperature: 330 }),
  ],
  rate: [
    () => {
      const hill = pick(40, 90, 10);
      return { ask: `A reaction has an activation energy of ${hill} kJ/mol. By which factor does it get faster from 300 K to 310 K?`, answer: round(enough(hill, 310) / enough(hill, 300), 2), unit: "times", off: 0.06, why: `$\\ln\\dfrac{k_2}{k_1}=\\dfrac{${hill * 1000}}{8.314}\\left(\\dfrac1{300}-\\dfrac1{310}\\right)$`, setup: { "Activation energy": hill, Temperature: 300, Catalyst: "no" } };
    },
    () => choice("What does a catalyst change?", ["Only the activation energy, for both directions", "The activation energy and ΔH", "The equilibrium constant", "Only the activation energy of the way forward"], "Both directions get the same lower hill. The start and the end stay where they are, so $\\Delta H$ and $K$ do not change.", { Catalyst: "yes" }),
  ],
  cell: [
    () => {
      const [[l, el, ln], [r, er, rn]] = one([[["zn", -0.76, "Zn"], ["ag", 0.8, "Ag"]], [["fe", -0.44, "Fe"], ["cu", 0.34, "Cu"]], [["mg", -2.37, "Mg"], ["cu", 0.34, "Cu"]], [["zn", -0.76, "Zn"], ["fe", -0.44, "Fe"]]]);
      return { ask: `E° is ${num(el, 2)} V for ${ln} and ${num(er, 2)} V for ${rn}. What is the standard voltage of a cell made from them?`, answer: round(er - el, 2), unit: "V", why: `$E^\\circ=E^\\circ_{plus}-E^\\circ_{minus}=${er}-(${el})$. The numbers of electrons do not matter for it.`, setup: { "Left metal": l, "Right metal": r, "Left solution, log c": 0, "Right solution, log c": 0 } };
    },
    () => {
      const x = pick(1, 4);
      return { ask: `A zinc and copper cell (E° = 1.10 V) has 1 M Cu²⁺ and only 10⁻${"⁰¹²³⁴"[x]} M Zn²⁺. What is its voltage?`, answer: round(cell([-0.76, 2], 10 ** -x, [0.34, 2], 1).volts, 3), unit: "V", off: 0.006, why: `$E=1.10-\\dfrac{0.0591}2\\log10^{-${x}}$`, setup: { "Left metal": "zn", "Right metal": "cu", "Left solution, log c": -x, "Right solution, log c": 0 } };
    },
  ],
  raoult: [
    () => {
      const [x, a, b] = [pick(0.2, 0.8, 0.1), pick(20, 60, 10), pick(60, 100, 10)];
      return { ask: `Two ideal liquids: pure A has ${a} kPa and pure B ${b} kPa. The part of B in the liquid is ${num(x)}. What is the pressure of the vapour?`, answer: round(vapour(x, a, b).total), unit: "kPa", why: `$p=${tex(1 - x)}\\cdot${a}+${tex(x)}\\cdot${b}$`, setup: { "B in the liquid": x, "Pure A": a, "Pure B": b, "The two liquids": "ideal" } };
    },
    () => {
      const [a, b] = one([[20, 80], [40, 80], [25, 100], [30, 60]]);
      return { ask: `Equal amounts of A (pure ${a} kPa) and B (pure ${b} kPa) are mixed. How large is the part of B in the vapour?`, answer: round(vapour(0.5, a, b).y, 3), unit: "", off: 0.01, why: `$y_B=\\dfrac{x_Bp_B^\\circ}{p}=\\dfrac{${b / 2}}{${(a + b) / 2}}$`, setup: { "B in the liquid": 0.5, "Pure A": a, "Pure B": b, "The two liquids": "ideal" } };
    },
  ],
  newman: [
    () => {
      const angle = one([20, 30, 40, 60, 80, 90]);
      return { ask: `Eclipsed ethane lies 12 kJ/mol above the staggered form, and $E=6(1+\\cos3\\theta)$. How much energy has it at ${angle}°?`, answer: round(TWIST.ethane(angle)), unit: "kJ/mol", off: 0.15, why: `$6(1+\\cos${3 * angle}^\\circ)$`, setup: { Molecule: "ethane", Twist: angle } };
    },
    () => choice("Which order of the forms of butane is right, the most stable one first?", ["Anti, gauche, eclipsed, fully eclipsed", "Gauche, anti, eclipsed, fully eclipsed", "Anti, eclipsed, gauche, fully eclipsed", "Fully eclipsed, eclipsed, gauche, anti"], "The large groups want to be far apart, and the bonds do not want to stand behind each other.", { Molecule: "butane", Twist: 180 }),
  ],
  circle: [
    () => {
      const angle = one([120, 135, 150, 210, 225, 240, 300, 315, 330]);
      return { ask: `What is cos ${angle}°? Give a decimal number.`, answer: round(Math.cos((angle * Math.PI) / 180), 3), unit: "", off: 0.01, why: `The point at ${angle}° is ${Math.cos((angle * Math.PI) / 180) < 0 ? "left" : "right"} of the middle. Use the angle to the horizontal axis, ${Math.abs(angle < 270 ? 180 - angle : 360 - angle)}°.`, setup: { Angle: angle } };
    },
    () => {
      const angle = pick(20, 80, 5);
      return { ask: `sin ${angle}° has the same value as the sine of another angle between 90° and 180°. Which one?`, answer: 180 - angle, unit: "°", off: 0.5, why: "Both points are at the same height: $\\sin(180^\\circ-\\theta)=\\sin\\theta$.", setup: { Angle: 180 - angle } };
    },
  ],
  tangent: [
    () => {
      const x = pick(-2, 2, 0.5);
      return { ask: `How steep is the curve x³ − 3x at x = ${num(x)}?`, answer: round(3 * x * x - 3, 2), unit: "", off: 0.05, why: `$f'(x)=3x^2-3=3\\cdot${tex(x * x, 2)}-3$`, setup: { Curve: "cubic", "Place of the tangent, x": x } };
    },
    () => choice("Where is |x² − 1| continuous, but without a derivative?", ["At x = −1 and x = 1", "At x = 0", "Nowhere", "Only at x = 1"], "At both places the curve has a corner: the slopes from the left and from the right are not the same.", { Curve: "corner", "Place of the tangent, x": 1 }),
  ],
  area: [
    () => {
      const b = pick(-1, 2, 0.5);
      return { ask: `What is the integral of 4 − x² from −2 to ${num(b)}?`, answer: round(4 * b - b ** 3 / 3 + 16 / 3, 2), unit: "", off: 0.03, why: `$\\left[4x-\\dfrac{x^3}3\\right]_{-2}^{${b}}$`, setup: { Curve: "hill", "Lower limit, a": -2, "Upper limit, b": b } };
    },
    () => {
      const b = one([1, 4, 9]);
      return { ask: `What is the integral of √x from 0 to ${b}?`, answer: round((2 / 3) * b ** 1.5, 2), unit: "", off: 0.03, why: `$\\frac23x^{3/2}$ at $x=${b}$`, setup: { Curve: "root", "Lower limit, a": 0, "Upper limit, b": b } };
    },
  ],
  conic: [
    () => {
      const [a, b, e] = one([[5, 4, 0.6], [5, 3, 0.8], [10, 6, 0.8], [13, 5, 0.923]]);
      return { ask: `An ellipse has the half axes ${a} and ${b}. What is its eccentricity?`, answer: e, unit: "", off: 0.01, why: `$e=\\sqrt{1-\\dfrac{b^2}{a^2}}=\\sqrt{1-\\dfrac{${b * b}}{${a * a}}}$`, setup: { "Eccentricity, e": round(e, 2) } };
    },
    () => choice("Every point of a curve is 1.5 times as far from a point S as from a line. What is the curve?", ["A hyperbola", "A parabola", "An ellipse", "A circle"], "The ratio is the eccentricity: above 1 it is a hyperbola, 1 is a parabola, below 1 an ellipse.", { "Eccentricity, e": 1.5 }),
  ],
  arrows: [
    () => {
      const [ax, ay, bx, by] = [pick(1, 5), pick(-3, 3), pick(-4, 4), pick(1, 4)];
      return { ask: `a = (${ax}, ${num(ay, 0)}) and b = (${num(bx, 0)}, ${by}). What is a · b?`, answer: ax * bx + ay * by, unit: "", off: 0.1, why: `$(${ax})(${bx})+(${ay})(${by})$`, setup: { "a, across": ax, "a, up": ay, "b, across": bx, "b, up": by } };
    },
    () => {
      const [ax, ay, bx, by] = [pick(2, 5), pick(0, 2), pick(-1, 1), pick(2, 4)];
      return { ask: `How large is the area of the parallelogram between a = (${ax}, ${ay}) and b = (${num(bx, 0)}, ${by})?`, answer: Math.abs(ax * by - ay * bx), unit: "", off: 0.1, why: `$|\\vec a\\times\\vec b|=|(${ax})(${by})-(${ay})(${bx})|$`, setup: { "a, across": ax, "a, up": ay, "b, across": bx, "b, up": by } };
    },
  ],
  complex: [
    () => {
      const [d, e] = [pick(100, 300, 20), pick(80, 300, 20)];
      return { ask: `z has the angle ${d}° and w has the angle ${e}°. Which angle has zw, between 0° and 360°?`, answer: (d + e) % 360, unit: "°", off: 1, why: `Angles are added: ${d}° + ${e}° = ${d + e}°${d + e >= 360 ? `, and a full turn less is ${(d + e) % 360}°` : ""}.`, setup: { "What to do": "product", "Angle of z": d, "Angle of w": e } };
    },
    () => {
      const d = one([30, 40, 45, 60, 90, 120]);
      return { ask: `z has the length 1 and the angle ${d}°. What is the smallest n above zero with zⁿ = 1?`, answer: 360 / d, unit: "", off: 0.1, why: `$n\\cdot${d}^\\circ$ must be a full turn.`, setup: { "What to do": "powers", "Length of z": 1, "Angle of z": d } };
    },
  ],
  matrix: [
    () => {
      const [a, b, c, d] = [pick(-2, 2), pick(-2, 2), pick(-2, 2), pick(-2, 2)];
      return { ask: `By which factor does the matrix $\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}$ change every area?`, answer: Math.abs(a * d - b * c), unit: "times", off: 0.05, why: `The size of the determinant: $|(${a})(${d})-(${b})(${c})|$`, setup: { a, b, c, d } };
    },
    () => choice("A matrix has the determinant 0. What is true?", ["Its columns are parallel, and it has no inverse", "It turns the plane by 90°", "It leaves every point where it is", "It flips the plane and has an inverse"], "The whole plane is pressed onto a line or a point, so nobody can tell where a point came from.", { a: 1, b: 2, c: 0.5, d: 1 }),
  ],
  galton: [
    () => {
      const [n, p] = [pick(5, 10), one([0.3, 0.4, 0.5, 0.6, 0.7])];
      return { ask: `A ball falls through ${n} rows of pins and goes right with a chance of ${num(p)} each time. Into which box does it fall on average?`, answer: round(n * p, 2), unit: "", off: 0.05, why: `$\\mu=np=${n}\\cdot${p}$`, setup: { "Rows of pins": n, "Chance to go right": p } };
    },
    () => {
      const [n, k] = one([[4, 2], [5, 2], [6, 3], [6, 2], [8, 4]]);
      const ways = { "4,2": 6, "5,2": 10, "6,3": 20, "6,2": 15, "8,4": 70 }[`${n},${k}`];
      return { ask: `With ${n} rows and equal chances: how likely is box ${k}, in percent?`, answer: round((100 * ways) / 2 ** n), unit: "%", why: `$\\binom{${n}}{${k}}\\left(\\frac12\\right)^{${n}}=\\dfrac{${ways}}{${2 ** n}}$`, setup: { "Rows of pins": n, "Chance to go right": 0.5 } };
    },
  ],
};
