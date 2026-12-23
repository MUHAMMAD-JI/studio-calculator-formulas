import { test } from "node:test";
import assert from "node:assert/strict";
import * as f from "../js/3d-printing-formulas.js";

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, a + " != " + b);

test("filament geometry", () => {
  close(f.filamentArea(1.75), 2.405282, 1e-5);
  close(f.gramsPerMeter(1.24), 2.9825, 1e-3);
  close(Math.round(f.metersFromGrams(1000, 1.24)), 335, 0.5);
  close(Math.round(f.metersFromGrams(1000, 1.24, 2.85)), 126, 0.5);
  close(f.gramsFromMeters(f.metersFromGrams(250, 1.25), 1.25), 250);
});

test("spool check", () => {
  close(f.filamentLeft(520, 140), 380);
  const s = f.spoolCheck(380, 320, 5);
  close(s.required, 336);
  assert.equal(s.enough, true);
  close(s.spare, 44);
});

test("electricity", () => {
  close(f.energyKwh(105, 4), 0.42);
  close(f.electricityCost(0.42, 0.1817), 0.076314);
});

test("print cost", () => {
  close(f.filamentCost(85, 20, 1000), 1.7);
  close(f.printerWear(500, 5000, 4), 0.4);
  close(f.costWithFailures(2, 10), 2 / 0.9);
  const c = f.printCost({ grams: 85, spoolPrice: 20, spoolGrams: 1000, watts: 105, hours: 4, pricePerKwh: 0.1817, failureRatePct: 0 });
  close(c.total, 1.7 + 0.42 * 0.1817);
  assert.throws(() => f.costWithFailures(1, 100), RangeError);
});

test("pricing", () => {
  close(f.labourCost(30, 20), 10);
  const T = f.listingPrice(10, 9.5, 0.45, 30);
  const r = f.saleProfit(T, 10, 9.5, 0.45);
  close(r.marginPct, 30);
  const be = f.listingPrice(10, 9.5, 0.45, 0);
  close(f.saleProfit(be, 10, 9.5, 0.45).profit, 0);
  assert.throws(() => f.listingPrice(10, 60, 0, 40), RangeError);
});

test("tolerance", () => {
  close(f.drawnHoleForPart(22, 0.2), 22.2);
  close(f.drawnPegForHole(22, 0.2), 21.8);
  const s = f.splitGap(22, 0.2);
  close(s.hole, 22.1);
  close(s.peg, 21.9);
});

test("miniature scale", () => {
  close(f.scalePercentMmToMm(28, 32), 114.285714, 1e-5);
  close(f.scalePercentRatioToRatio(72, 48), 150);
  close(f.personHeightAtRatio(60), 29.166667, 1e-5);
  close(f.scalePercent({ mm: 28 }, { ratio: 60 }), (1750 / 60 / 28) * 100);
  close(f.solidMaterialMultiplier(114.2857142857), 1.492711, 1e-5);
});
