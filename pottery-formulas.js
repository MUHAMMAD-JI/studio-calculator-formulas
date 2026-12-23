/**
 * Pottery and ceramics calculation formulas.
 *
 * Companion code to the clay and pottery calculators at
 * https://withcalculator.com/clay/ . The methods follow the site's
 * methodology page: https://withcalculator.com/clay/methodology/
 *
 * Conventions
 * - Shrinkage percentages are linear unless the name says "volume".
 * - Each stage percentage uses its own starting length as the baseline.
 * - Lengths may use any single unit, as long as every length in one
 *   calculation uses the same unit.
 *
 * @module pottery-formulas
 * @license MIT
 */

/** @param {number} x @param {string} name */
function positive(x, name) {
  if (typeof x !== "number" || !Number.isFinite(x) || x <= 0) {
    throw new RangeError(name + " must be a positive finite number");
  }
  return x;
}

/** @param {number} x @param {string} name */
function nonNegative(x, name) {
  if (typeof x !== "number" || !Number.isFinite(x) || x < 0) {
    throw new RangeError(name + " must be a non-negative finite number");
  }
  return x;
}

/**
 * Drying shrinkage, wet to bone-dry, as a percentage of the wet length.
 * drying (%) = (W − D) ÷ W × 100
 * @param {number} wet Wet marked length.
 * @param {number} dry Bone-dry marked length (same unit).
 * @returns {number} Percentage.
 */
export function dryingShrinkage(wet, dry) {
  positive(wet, "wet length");
  nonNegative(dry, "dry length");
  return ((wet - dry) / wet) * 100;
}

/**
 * Firing shrinkage, bone-dry to final-fired, as a percentage of the dry length.
 * firing (%) = (D − F) ÷ D × 100
 * @param {number} dry Bone-dry marked length.
 * @param {number} fired Final-fired marked length (same unit).
 * @returns {number} Percentage.
 */
export function firingShrinkage(dry, fired) {
  positive(dry, "dry length");
  nonNegative(fired, "fired length");
  return ((dry - fired) / dry) * 100;
}

/**
 * Total linear shrinkage, wet to final-fired, as a percentage of the wet length.
 * total (%) = (W − F) ÷ W × 100
 * @param {number} wet Wet marked length.
 * @param {number} fired Final-fired marked length (same unit).
 * @returns {number} Percentage.
 */
export function totalShrinkage(wet, fired) {
  positive(wet, "wet length");
  nonNegative(fired, "fired length");
  return ((wet - fired) / wet) * 100;
}

/**
 * Combine drying and firing stage rates into the total rate.
 * The two stage rates must NOT be added, because they use different baselines.
 * total (%) = [1 − (1 − D/100) × (1 − F/100)] × 100
 * @param {number} dryingPct Drying shrinkage percentage (wet baseline).
 * @param {number} firingPct Firing shrinkage percentage (dry baseline).
 * @returns {number} Total wet-to-fired percentage.
 */
export function combineStageShrinkage(dryingPct, firingPct) {
  return (1 - (1 - dryingPct / 100) * (1 - firingPct / 100)) * 100;
}

/** @param {number} s */
function checkShrinkage(s) {
  if (!(s >= 0 && s < 100)) {
    throw new RangeError("shrinkage must be at least 0% and below 100%");
  }
}

/**
 * Wet size needed to reach a desired fired size.
 * wet size = desired fired size ÷ (1 − total shrinkage/100)
 * Adding the shrinkage percentage to the target gives the wrong answer.
 * @param {number} desiredFired Desired final-fired dimension.
 * @param {number} totalPct Total wet-to-fired linear shrinkage, 0 ≤ s < 100.
 * @returns {number} Required wet dimension (same unit).
 */
export function wetSizeForFiredSize(desiredFired, totalPct) {
  positive(desiredFired, "desired fired size");
  checkShrinkage(totalPct);
  return desiredFired / (1 - totalPct / 100);
}

/**
 * Fired size produced by a given wet size.
 * fired size = wet size × (1 − total shrinkage/100)
 * @param {number} wetSize Wet dimension.
 * @param {number} totalPct Total wet-to-fired linear shrinkage, 0 ≤ s < 100.
 * @returns {number} Fired dimension (same unit).
 */
export function firedSizeFromWetSize(wetSize, totalPct) {
  positive(wetSize, "wet size");
  checkShrinkage(totalPct);
  return wetSize * (1 - totalPct / 100);
}

/**
 * Fraction of volume remaining after uniform linear shrinkage.
 * volume multiplier = (1 − s/100)³
 * @param {number} linearPct Total linear shrinkage percentage, 0 ≤ s < 100.
 * @returns {number} Volume multiplier between 0 and 1.
 */
export function volumeMultiplier(linearPct) {
  checkShrinkage(linearPct);
  return (1 - linearPct / 100) ** 3;
}

/**
 * Volume shrinkage percentage from uniform linear shrinkage.
 * @param {number} linearPct Total linear shrinkage percentage.
 * @returns {number} Volume loss percentage.
 */
export function volumeShrinkage(linearPct) {
  return (1 - volumeMultiplier(linearPct)) * 100;
}

/**
 * Fired capacity of a vessel from its wet (unfired) capacity.
 * @param {number} wetCapacity Wet interior capacity.
 * @param {number} linearPct Total linear shrinkage percentage.
 * @returns {number} Fired capacity (same unit).
 */
export function firedCapacity(wetCapacity, linearPct) {
  positive(wetCapacity, "wet capacity");
  return wetCapacity * volumeMultiplier(linearPct);
}

/**
 * Wet capacity needed to reach a target fired capacity.
 * @param {number} targetFiredCapacity Target fired capacity.
 * @param {number} linearPct Total linear shrinkage percentage.
 * @returns {number} Required wet capacity (same unit).
 */
export function wetCapacityForFiredCapacity(targetFiredCapacity, linearPct) {
  positive(targetFiredCapacity, "target fired capacity");
  return targetFiredCapacity / volumeMultiplier(linearPct);
}

/**
 * Interior capacity of a roughly cylindrical vessel.
 * V = π × (inside diameter ÷ 2)² × inside height
 * With centimetres the result is cm³, which equals mL.
 * @param {number} insideDiameter Inside diameter.
 * @param {number} insideHeight Inside height (same unit).
 * @returns {number} Volume in cubic units.
 */
export function cylinderCapacity(insideDiameter, insideHeight) {
  positive(insideDiameter, "inside diameter");
  positive(insideHeight, "inside height");
  return Math.PI * (insideDiameter / 2) ** 2 * insideHeight;
}

/** Millilitres in one US fluid ounce. */
export const ML_PER_US_FL_OZ = 29.5735295625;
/** Millilitres in one Imperial fluid ounce. */
export const ML_PER_IMP_FL_OZ = 28.4130625;

/**
 * Water absorption of a fired specimen.
 * absorption (%) = (saturated mass − dry fired mass) ÷ dry fired mass × 100
 * @param {number} dryFiredMass Mass of the dry fired specimen.
 * @param {number} saturatedMass Mass of the saturated specimen (same unit).
 * @returns {number} Absorption percentage.
 */
export function waterAbsorption(dryFiredMass, saturatedMass) {
  positive(dryFiredMass, "dry fired mass");
  nonNegative(saturatedMass, "saturated mass");
  return ((saturatedMass - dryFiredMass) / dryFiredMass) * 100;
}

/**
 * Wet-basis moisture content of unfired clay.
 * wet basis (%) = (wet − dry) ÷ wet × 100
 * @param {number} wetMass Mass before drying.
 * @param {number} dryMass Mass after thorough drying (same unit).
 * @returns {number} Percentage.
 */
export function moistureWetBasis(wetMass, dryMass) {
  positive(wetMass, "wet mass");
  nonNegative(dryMass, "dry mass");
  return ((wetMass - dryMass) / wetMass) * 100;
}

/**
 * Dry-basis moisture content of unfired clay.
 * dry basis (%) = (wet − dry) ÷ dry × 100
 * @param {number} wetMass Mass before drying.
 * @param {number} dryMass Mass after thorough drying (same unit).
 * @returns {number} Percentage (can exceed 100).
 */
export function moistureDryBasis(wetMass, dryMass) {
  positive(dryMass, "dry mass");
  nonNegative(wetMass, "wet mass");
  return ((wetMass - dryMass) / dryMass) * 100;
}

/**
 * Convert wet-basis moisture to dry-basis moisture.
 * @param {number} wetBasisPct Wet-basis percentage, below 100.
 * @returns {number} Dry-basis percentage.
 */
export function wetBasisToDryBasis(wetBasisPct) {
  if (!(wetBasisPct < 100)) throw new RangeError("wet-basis moisture must be below 100%");
  return (100 * wetBasisPct) / (100 - wetBasisPct);
}

/**
 * Convert dry-basis moisture to wet-basis moisture.
 * @param {number} dryBasisPct Dry-basis percentage.
 * @returns {number} Wet-basis percentage.
 */
export function dryBasisToWetBasis(dryBasisPct) {
  return (100 * dryBasisPct) / (100 + dryBasisPct);
}

/**
 * Normalize a list of recipe parts or percentages so they total 100.
 * @param {number[]} parts Base recipe amounts.
 * @returns {number[]} Percentages totalling 100.
 */
export function normalizeTo100(parts) {
  if (!Array.isArray(parts) || parts.length === 0) throw new RangeError("parts must be a non-empty array");
  parts.forEach((p) => nonNegative(p, "recipe part"));
  const sum = parts.reduce((a, b) => a + b, 0);
  positive(sum, "sum of recipe parts");
  return parts.map((p) => (p / sum) * 100);
}

/**
 * Scale a glaze or clay-body batch.
 *
 * Base material mass = B × pᵢ ÷ 100, where B is the base dry weight.
 * Addition mass      = B × aⱼ ÷ 100 (additions are percentages of the base).
 * Complete dry mass  = B × (1 + A ÷ 100), A = sum of addition percentages.
 *
 * @param {object} opts
 * @param {number[]} opts.base Base recipe percentages; must total 100 (use normalizeTo100 first).
 * @param {number[]} [opts.additions] Addition percentages of the base dry weight.
 * @param {number} opts.target Target dry weight in grams (or any mass unit).
 * @param {"base"|"complete"} [opts.targetMode] "base": target is the base only, additions on top.
 *   "complete": target is the whole dry batch including additions.
 * @returns {{baseWeight:number, baseMasses:number[], additionMasses:number[], completeDryMass:number}}
 */
export function scaleBatch({ base, additions = [], target, targetMode = "base" }) {
  positive(target, "target weight");
  if (!Array.isArray(base) || base.length === 0) throw new RangeError("base must be a non-empty array");
  base.forEach((p) => nonNegative(p, "base percentage"));
  additions.forEach((a) => nonNegative(a, "addition percentage"));
  const sum = base.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 100) > 1e-6) {
    throw new RangeError("base percentages must total 100 (got " + sum + "); normalize first");
  }
  const A = additions.reduce((a, b) => a + b, 0);
  let B;
  if (targetMode === "base") B = target;
  else if (targetMode === "complete") B = target / (1 + A / 100);
  else throw new RangeError('targetMode must be "base" or "complete"');
  return {
    baseWeight: B,
    baseMasses: base.map((p) => (B * p) / 100),
    additionMasses: additions.map((a) => (B * a) / 100),
    completeDryMass: B * (1 + A / 100),
  };
}

/** Grams in one avoirdupois pound. */
export const GRAMS_PER_POUND = 453.59237;
/** Grams in one avoirdupois ounce. */
export const GRAMS_PER_OUNCE = 28.349523125;
