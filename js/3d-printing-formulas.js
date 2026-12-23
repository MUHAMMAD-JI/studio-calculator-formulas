/**
 * 3D printing calculation formulas: filament, electricity, cost, pricing,
 * FDM clearance fits and miniature scale conversion.
 *
 * Companion code to the 3D printing calculators at
 * https://withcalculator.com/3d-printing/
 *
 * @module 3d-printing-formulas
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
 * Cross-sectional area of round filament.
 * area (mm²) = π × (diameter ÷ 2)²   (2.405 mm² for 1.75 mm)
 * @param {number} diameterMm Filament diameter in mm (1.75 or 2.85 are common).
 * @returns {number} Area in mm².
 */
export function filamentArea(diameterMm) {
  positive(diameterMm, "filament diameter");
  return Math.PI * (diameterMm / 2) ** 2;
}

/**
 * Filament mass per metre.
 * g/m = density (g/cm³) × area (mm²)
 * One metre of filament has a volume of area × 1000 mm³ = area cm³.
 * @param {number} density Density in g/cm³.
 * @param {number} [diameterMm=1.75] Filament diameter in mm.
 * @returns {number} Grams per metre.
 */
export function gramsPerMeter(density, diameterMm = 1.75) {
  positive(density, "density");
  return density * filamentArea(diameterMm);
}

/**
 * Length of a given mass of filament.
 * @param {number} grams Filament mass in grams.
 * @param {number} density Density in g/cm³.
 * @param {number} [diameterMm=1.75] Filament diameter in mm.
 * @returns {number} Length in metres.
 */
export function metersFromGrams(grams, density, diameterMm = 1.75) {
  nonNegative(grams, "grams");
  return grams / gramsPerMeter(density, diameterMm);
}

/**
 * Mass of a given length of filament.
 * @param {number} meters Length in metres.
 * @param {number} density Density in g/cm³.
 * @param {number} [diameterMm=1.75] Filament diameter in mm.
 * @returns {number} Mass in grams.
 */
export function gramsFromMeters(meters, density, diameterMm = 1.75) {
  nonNegative(meters, "meters");
  return meters * gramsPerMeter(density, diameterMm);
}

/**
 * Filament left on a spool.
 * @param {number} scaleReading Total weighed mass (spool + filament).
 * @param {number} emptySpoolMass Mass of the empty spool (same unit).
 * @returns {number} Filament remaining, in the same unit.
 */
export function filamentLeft(scaleReading, emptySpoolMass) {
  nonNegative(emptySpoolMass, "empty spool mass");
  nonNegative(scaleReading, "scale reading");
  if (scaleReading < emptySpoolMass) throw new RangeError("scale reading is below the empty spool mass");
  return scaleReading - emptySpoolMass;
}

/**
 * Check whether enough filament is left for a print, with a safety margin.
 * enough when: filament left ≥ print grams × (1 + margin % ÷ 100)
 * @param {number} leftGrams Filament remaining.
 * @param {number} printGrams Filament the print needs.
 * @param {number} [marginPct=5] Safety margin percentage.
 * @returns {{required:number, enough:boolean, spare:number}}
 */
export function spoolCheck(leftGrams, printGrams, marginPct = 5) {
  nonNegative(leftGrams, "filament left");
  positive(printGrams, "print grams");
  nonNegative(marginPct, "margin");
  const required = printGrams * (1 + marginPct / 100);
  return { required, enough: leftGrams >= required, spare: leftGrams - required };
}

/**
 * Energy used by a print.
 * kWh = (printer W + accessory W) ÷ 1000 × hours
 * @param {number} watts Average printer power while printing.
 * @param {number} hours Print time in hours.
 * @param {number} [accessoryWatts=0] Extra average power, e.g. a filament changer.
 * @returns {number} Energy in kWh.
 */
export function energyKwh(watts, hours, accessoryWatts = 0) {
  nonNegative(watts, "watts");
  nonNegative(hours, "hours");
  nonNegative(accessoryWatts, "accessory watts");
  return ((watts + accessoryWatts) / 1000) * hours;
}

/**
 * Electricity cost.
 * @param {number} kwh Energy in kWh.
 * @param {number} pricePerKwh Price per kWh.
 * @returns {number} Cost.
 */
export function electricityCost(kwh, pricePerKwh) {
  nonNegative(kwh, "kWh");
  nonNegative(pricePerKwh, "price per kWh");
  return kwh * pricePerKwh;
}

/**
 * Filament cost of a print.
 * cost = grams × spool price ÷ grams on the spool
 * @param {number} grams Filament used.
 * @param {number} spoolPrice Price of the spool of filament.
 * @param {number} spoolGrams Net filament mass on the spool (not counting the spool).
 * @returns {number} Cost.
 */
export function filamentCost(grams, spoolPrice, spoolGrams) {
  nonNegative(grams, "grams");
  nonNegative(spoolPrice, "spool price");
  positive(spoolGrams, "spool grams");
  return (grams * spoolPrice) / spoolGrams;
}

/**
 * Printer wear (depreciation) allocated to a print.
 * wear = printer price ÷ expected printing life (hours) × print hours
 * @param {number} printerPrice Printer purchase price.
 * @param {number} lifeHours Expected printing hours over the printer's life.
 * @param {number} hours Print time in hours.
 * @returns {number} Wear cost.
 */
export function printerWear(printerPrice, lifeHours, hours) {
  nonNegative(printerPrice, "printer price");
  positive(lifeHours, "life hours");
  nonNegative(hours, "hours");
  return (printerPrice / lifeHours) * hours;
}

/**
 * Spread the cost of failed prints over the successful ones.
 * cost per good print = cost ÷ (1 − failure rate)
 * @param {number} cost Cost of one print attempt.
 * @param {number} failureRatePct Share of prints that fail, 0 ≤ r < 100.
 * @returns {number} Cost per successful print.
 */
export function costWithFailures(cost, failureRatePct) {
  nonNegative(cost, "cost");
  if (!(failureRatePct >= 0 && failureRatePct < 100)) {
    throw new RangeError("failure rate must be at least 0% and below 100%");
  }
  return cost / (1 - failureRatePct / 100);
}

/**
 * Full production cost of a successful print.
 * @param {object} o
 * @param {number} o.grams Filament used (g).
 * @param {number} o.spoolPrice Spool price.
 * @param {number} o.spoolGrams Net filament on the spool (g).
 * @param {number} o.watts Average printer power (W).
 * @param {number} o.hours Print time (h).
 * @param {number} o.pricePerKwh Electricity price per kWh.
 * @param {number} [o.printerPrice=0] Printer price (for wear).
 * @param {number} [o.lifeHours=1] Expected printer life in printing hours.
 * @param {number} [o.failureRatePct=0] Failure rate percentage.
 * @returns {{filament:number, electricity:number, wear:number, subtotal:number, total:number, perGram:number}}
 */
export function printCost(o) {
  const filament = filamentCost(o.grams, o.spoolPrice, o.spoolGrams);
  const electricity = electricityCost(energyKwh(o.watts, o.hours), o.pricePerKwh);
  const wear = o.printerPrice ? printerWear(o.printerPrice, o.lifeHours, o.hours) : 0;
  const subtotal = filament + electricity + wear;
  const total = costWithFailures(subtotal, o.failureRatePct ?? 0);
  return { filament, electricity, wear, subtotal, total, perGram: total / o.grams };
}

/**
 * Labour cost from hands-on minutes and an hourly rate.
 * @param {number} minutes Hands-on minutes.
 * @param {number} hourlyRate Pay per hour.
 * @returns {number} Labour cost.
 */
export function labourCost(minutes, hourlyRate) {
  nonNegative(minutes, "minutes");
  nonNegative(hourlyRate, "hourly rate");
  return (minutes / 60) * hourlyRate;
}

/**
 * Listing price that leaves a target profit margin after marketplace fees.
 * T = (cost + fixed fee) ÷ (1 − fee % − margin %)
 * The margin is profit ÷ listing price.
 * @param {number} cost Total cost of the sale (production, labour, packaging, postage paid by seller).
 * @param {number} feePct Percentage fees charged on the order total.
 * @param {number} fixedFee Fixed fee per order.
 * @param {number} marginPct Target profit margin percentage of the listing price.
 * @returns {number} Listing price.
 */
export function listingPrice(cost, feePct, fixedFee, marginPct) {
  nonNegative(cost, "cost");
  nonNegative(fixedFee, "fixed fee");
  if (!(feePct >= 0 && marginPct >= 0 && feePct + marginPct < 100)) {
    throw new RangeError("fee % + margin % must be below 100%");
  }
  return (cost + fixedFee) / (1 - (feePct + marginPct) / 100);
}

/**
 * Marketplace fees on an order.
 * @param {number} price Order total the fees apply to.
 * @param {number} feePct Percentage fees.
 * @param {number} fixedFee Fixed fee per order.
 * @returns {number} Fees.
 */
export function marketplaceFees(price, feePct, fixedFee) {
  return (price * feePct) / 100 + fixedFee;
}

/**
 * Profit on a sale.
 * @param {number} price Listing price.
 * @param {number} cost Total cost of the sale.
 * @param {number} feePct Percentage fees.
 * @param {number} fixedFee Fixed fee per order.
 * @returns {{fees:number, profit:number, marginPct:number}}
 */
export function saleProfit(price, cost, feePct, fixedFee) {
  positive(price, "price");
  const fees = marketplaceFees(price, feePct, fixedFee);
  const profit = price - cost - fees;
  return { fees, profit, marginPct: (profit / price) * 100 };
}

/**
 * Hole to draw so that a real part fits with a given total diametral gap.
 * drawn hole = real part diameter + gap
 * @param {number} partDiameter Measured outside diameter of the part.
 * @param {number} gap Total diametral clearance (negative = interference / press fit).
 * @returns {number} Hole diameter to model.
 */
export function drawnHoleForPart(partDiameter, gap) {
  positive(partDiameter, "part diameter");
  return partDiameter + gap;
}

/**
 * Peg to draw so that it fits a real hole with a given total diametral gap.
 * drawn peg = real hole diameter − gap
 * @param {number} holeDiameter Measured diameter of the real hole.
 * @param {number} gap Total diametral clearance (negative = interference / press fit).
 * @returns {number} Peg diameter to model.
 */
export function drawnPegForHole(holeDiameter, gap) {
  positive(holeDiameter, "hole diameter");
  return holeDiameter - gap;
}

/**
 * Split a total diametral gap between hole and peg around a nominal size.
 * drawn hole = size + gap ÷ 2, drawn peg = size − gap ÷ 2
 * @param {number} nominal Nominal diameter.
 * @param {number} gap Total diametral clearance.
 * @returns {{hole:number, peg:number}}
 */
export function splitGap(nominal, gap) {
  positive(nominal, "nominal diameter");
  return { hole: nominal + gap / 2, peg: nominal - gap / 2 };
}

/**
 * Slicer scale percentage to go from one mm scale to another.
 * % = new mm ÷ old mm × 100
 * @param {number} fromMm Current mm scale.
 * @param {number} toMm Target mm scale.
 * @returns {number} Scale percentage.
 */
export function scalePercentMmToMm(fromMm, toMm) {
  positive(fromMm, "current scale");
  positive(toMm, "target scale");
  return (toMm / fromMm) * 100;
}

/**
 * Slicer scale percentage to go from one ratio scale to another.
 * % = old ratio number ÷ new ratio number × 100   (1:72 → 1:48 = 150%)
 * @param {number} fromRatio Denominator of the current ratio (72 for 1:72).
 * @param {number} toRatio Denominator of the target ratio.
 * @returns {number} Scale percentage.
 */
export function scalePercentRatioToRatio(fromRatio, toRatio) {
  positive(fromRatio, "current ratio");
  positive(toRatio, "target ratio");
  return (fromRatio / toRatio) * 100;
}

/**
 * Height of a person at a ratio scale.
 * mm = person height in mm ÷ ratio number
 * @param {number} ratio Denominator of the ratio.
 * @param {number} [personHeightM=1.75] Real person height in metres.
 * @returns {number} Model height in mm.
 */
export function personHeightAtRatio(ratio, personHeightM = 1.75) {
  positive(ratio, "ratio");
  positive(personHeightM, "person height");
  return (personHeightM * 1000) / ratio;
}

/**
 * Slicer scale percentage between a mm scale and a ratio scale.
 * @param {{mm?:number, ratio?:number}} from Current scale, given as mm or ratio.
 * @param {{mm?:number, ratio?:number}} to Target scale, given as mm or ratio.
 * @param {number} [personHeightM=1.75] Person height used to turn a ratio into mm.
 * @returns {number} Scale percentage.
 */
export function scalePercent(from, to, personHeightM = 1.75) {
  const toMm = (s) => {
    if (s.mm !== undefined) return positive(s.mm, "mm scale");
    if (s.ratio !== undefined) return personHeightAtRatio(s.ratio, personHeightM);
    throw new RangeError("scale must have mm or ratio");
  };
  return (toMm(to) / toMm(from)) * 100;
}

/**
 * Material multiplier for a solid print when scaled uniformly.
 * @param {number} scalePct Slicer scale percentage.
 * @returns {number} Volume (material) multiplier.
 */
export function solidMaterialMultiplier(scalePct) {
  positive(scalePct, "scale percentage");
  return (scalePct / 100) ** 3;
}
