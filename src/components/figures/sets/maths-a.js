import { from } from "../load";

const sets = from(() => import("../chapters/sets-relations-functions"));
const trig = from(() => import("../chapters/trigonometry"));
const complex = from(() => import("../chapters/complex-quadratic"));
const matrices = from(() => import("../chapters/matrices-determinants"));
const counting = from(() => import("../chapters/permutations-combinations"));
const binomial = from(() => import("../chapters/binomial-theorem"));
const series = from(() => import("../chapters/sequences-series"));

export default {
  "sets-relations-functions/neither-of-the-two-games": sets("TwoGames"),
  "sets-relations-functions/subsets-of-a-small-set": sets("InOrOut"),
  "sets-relations-functions/turning-a-function-round": sets("MirrorOfAGraph"),
  "sets-relations-functions/which-kind-of-relation": sets("ArrowsOfARelation"),
  "sets-relations-functions/reaching-every-element": sets("ReachAll"),
  "sets-relations-functions/completing-an-equivalence-relation": sets("CompleteTheClasses"),
  "sets-relations-functions/counting-relations": sets("FreePairs"),
  "sets-relations-functions/functions-that-undo-themselves": sets("SwapsAmongFive"),
  "sets-relations-functions/once-is-enough": sets("OnceIsEnough"),

  "trigonometry/two-angles-that-add-to-a-right-angle": trig("TwoSineSquares"),
  "trigonometry/the-largest-value-of-a-sum": trig("SineAndCosine"),
  "trigonometry/solutions-in-two-turns": trig("SineInTwoTurns"),
  "trigonometry/back-from-the-sine-of-5": trig("SineOfFive"),
  "trigonometry/adding-two-slopes": trig("TwoSlopes"),
  "trigonometry/adding-inverse-tangents": trig("ThreeTangents"),
  "trigonometry/three-sines-that-add-to-zero": trig("ThreeSines"),
  "trigonometry/a-sum-that-collapses": trig("SlicesOfAnAngle"),
  "trigonometry/smallest-and-largest-value": trig("TwoTurningArrows"),
  "trigonometry/the-triangle-13-14-15": trig("KnownTriangle"),
  "trigonometry/sine-of-a-cosine": trig("CircleAndTwoLines"),

  "complex-quadratic/a-high-power-of-i": complex("QuarterTurns"),
  "complex-quadratic/squares-of-the-roots": complex("SquareOfTheSum"),
  "complex-quadratic/direction-of-a-quotient": complex("DividingTurns"),
  "complex-quadratic/two-equal-roots": complex("TouchingParabola"),
  "complex-quadratic/a-cube-root-of-1": complex("RootsOfOne"),
  "complex-quadratic/both-roots-beyond-2": complex("BeyondTwo"),
  "complex-quadratic/a-number-and-its-reciprocal": complex("SixSteps"),
  "complex-quadratic/a-purely-imaginary-quotient": complex("QuarterTurnView"),
  "complex-quadratic/seventh-roots-of-1": complex("SevenCorners"),
  "complex-quadratic/how-large-can-z-be": complex("FarthestZ"),

  "matrices-determinants/shape-of-a-product": matrices("RowsTimesColumns"),
  "matrices-determinants/a-small-determinant": matrices("AreaOfAShape"),
  "matrices-determinants/doubling-a-matrix": matrices("DoubledBox"),
  "matrices-determinants/inverse-of-a-2-by-2-matrix": matrices("SwapAndChangeSigns"),
  "matrices-determinants/a-matrix-without-inverse": matrices("LightTheMinors"),
  "matrices-determinants/endlessly-many-solutions": matrices("ThirdRowFromTwo"),
  "matrices-determinants/the-fiftieth-power": matrices("SlidingTop"),
  "matrices-determinants/counting-symmetric-matrices": matrices("MirroredMatrices"),
  "matrices-determinants/a-determinant-that-turns-round": matrices("SixDiagonals"),
  "matrices-determinants/a-matrix-equal-to-its-square": matrices("OntoTheLine"),
  "matrices-determinants/a-high-power-with-a-trick": matrices("EqualSteps"),
  "matrices-determinants/how-many-are-singular": matrices("EqualProducts"),

  "permutations-combinations/letters-of-a-word": counting("FiveLetters"),
  "permutations-combinations/everyone-shakes-hands": counting("Handshakes"),
  "permutations-combinations/even-numbers-with-four-digits": counting("LastDigitFirst"),
  "permutations-combinations/diagonals-of-a-polygon": counting("Diagonals"),
  "permutations-combinations/place-in-the-dictionary": counting("BlocksOfWords"),
  "permutations-combinations/solutions-with-lower-limits": counting("StarsAndBars"),
  "permutations-combinations/divisible-by-4": counting("EndingsOfFour"),
  "permutations-combinations/vowels-apart": counting("VowelsInTheGaps"),
  "permutations-combinations/letters-in-wrong-envelopes": counting("TwoLettersRight"),
  "permutations-combinations/never-three-in-a-row": counting("NoThreeInARow"),

  "binomial-theorem/how-many-terms": binomial("ElevenTerms"),
  "binomial-theorem/one-coefficient": binomial("ThreeOfFiveBrackets"),
  "binomial-theorem/the-term-without-x": binomial("BackToTheMiddle"),
  "binomial-theorem/only-the-odd-ones": binomial("OddAndEven"),
  "binomial-theorem/three-coefficients-in-a-row": binomial("EqualStepsInARow"),
  "binomial-theorem/a-remainder": binomial("PowersOnAClock"),
  "binomial-theorem/terms-without-roots": binomial("EveryFourthTerm"),
  "binomial-theorem/a-power-of-three-terms": binomial("PowersThatMakeFour"),
  "binomial-theorem/products-of-different-coefficients": binomial("ProductsAsAreas"),

  "sequences-series/the-twentieth-term": series("NineteenSteps"),
  "sequences-series/half-and-half-again": series("HalvesInASquare"),
  "sequences-series/multiples-of-7": series("TwoStaircases"),
  "sequences-series/the-smallest-sum": series("ShortestSides"),
  "sequences-series/a-chain-of-fractions": series("ChainOfFractions"),
  "sequences-series/a-sum-that-nearly-reaches-1": series("NearlyOne"),
  "sequences-series/a-sum-with-a-hidden-factor": series("HalfIsTheEdge"),
  "sequences-series/ratio-of-two-sums": series("LevelOut"),
  "sequences-series/from-ap-to-gp": series("EvenStepsThenFactors"),
  "sequences-series/a-sequence-in-disguise": series("OneMoreMakesASquare"),
};
