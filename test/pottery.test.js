import { test } from "node:test";
import assert from "node:assert/strict";
import * as p from "../js/pottery-formulas.js";

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, a + " != " + b);

test("stage shrinkage uses the right baselines (methodology example)", () => {
  close(p.dryingShrinkage(100, 94), 6);
  close(p.firingShrinkage(94, 88), (6 / 94) * 100);
  close(p.totalShrinkage(100, 88), 12);
  // 6 + 6.383 = 12.383 is wrong; combining gives 12
  close(p.combineStageShrinkage(6, (6 / 94) * 100), 12);
});

test("wet size for a fired target divides, not adds", () => {
  close(p.wetSizeForFiredSize(150, 12), 170.4545454545, 1e-9);
  close(p.wetSizeForFiredSize(100, 12), 113.6363636364, 1e-9);
  close(p.firedSizeFromWetSize(p.wetSizeForFiredSize(150, 12), 12), 150);
  assert.throws(() => p.wetSizeForFiredSize(100, 100), RangeError);
});

test("volume shrinkage", () => {
  close(p.volumeMultiplier(12), 0.681472);
  close(p.volumeShrinkage(12), 31.8528);
  close(p.firedCapacity(500, 12), 340.736);
  close(p.wetCapacityForFiredCapacity(350, 12), 350 / 0.681472);
});

test("cylinder capacity", () => {
  close(p.cylinderCapacity(10, 10), Math.PI * 25 * 10);
});

test("water absorption", () => {
  close(p.waterAbsorption(100, 102), 2);
  close(p.waterAbsorption(50, 51), 2);
});

test("moisture content wet vs dry basis", () => {
  close(p.moistureWetBasis(100, 80), 20);
  close(p.moistureDryBasis(100, 80), 25);
  close(p.wetBasisToDryBasis(20), 25);
  close(p.dryBasisToWetBasis(25), 20);
});

test("normalize and batch scaling", () => {
  const n = p.normalizeTo100([50, 30, 20]);
  close(n[0], 50);
  const b = p.scaleBatch({ base: [50, 30, 20], additions: [2], target: 1000 });
  assert.deepEqual(b.baseMasses, [500, 300, 200]);
  assert.deepEqual(b.additionMasses, [20]);
  close(b.completeDryMass, 1020);
  const c = p.scaleBatch({ base: [50, 30, 20], additions: [2], target: 1000, targetMode: "complete" });
  close(c.baseWeight, 1000 / 1.02);
  close(c.completeDryMass, 1000);
  const g = p.scaleBatch({ base: [40, 60], additions: [5], target: 1000 });
  close(g.baseMasses[0], 400);
  close(g.additionMasses[0], 50);
  assert.throws(() => p.scaleBatch({ base: [40, 50], target: 100 }), RangeError);
  assert.throws(() => p.dryingShrinkage(0, 1), RangeError);
});
