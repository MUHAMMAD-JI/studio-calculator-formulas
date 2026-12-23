"""Unit tests for studio_formulas.py. Run: python3 test_studio_formulas.py"""
import unittest

import studio_formulas as s


class PotteryTests(unittest.TestCase):
    def test_stages(self):
        self.assertAlmostEqual(s.drying_shrinkage(100, 94), 6)
        self.assertAlmostEqual(s.firing_shrinkage(94, 88), 6 / 94 * 100)
        self.assertAlmostEqual(s.total_shrinkage(100, 88), 12)
        self.assertAlmostEqual(s.combine_stage_shrinkage(6, 6 / 94 * 100), 12)

    def test_wet_size(self):
        self.assertAlmostEqual(s.wet_size_for_fired_size(150, 12), 150 / 0.88)
        self.assertAlmostEqual(s.fired_size_from_wet_size(s.wet_size_for_fired_size(150, 12), 12), 150)
        with self.assertRaises(ValueError):
            s.wet_size_for_fired_size(100, 100)

    def test_volume(self):
        self.assertAlmostEqual(s.volume_multiplier(12), 0.681472)
        self.assertAlmostEqual(s.volume_shrinkage(12), 31.8528)
        self.assertAlmostEqual(s.fired_capacity(500, 12), 340.736)
        self.assertAlmostEqual(s.wet_capacity_for_fired_capacity(350, 12), 350 / 0.681472)

    def test_absorption_moisture(self):
        self.assertAlmostEqual(s.water_absorption(100, 102), 2)
        self.assertAlmostEqual(s.moisture_wet_basis(100, 80), 20)
        self.assertAlmostEqual(s.moisture_dry_basis(100, 80), 25)
        self.assertAlmostEqual(s.wet_basis_to_dry_basis(20), 25)
        self.assertAlmostEqual(s.dry_basis_to_wet_basis(25), 20)

    def test_batch(self):
        b = s.scale_batch([50, 30, 20], 1000, [2])
        self.assertEqual(b["base_masses"], [500, 300, 200])
        self.assertEqual(b["addition_masses"], [20])
        self.assertAlmostEqual(b["complete_dry_mass"], 1020)
        c = s.scale_batch([50, 30, 20], 1000, [2], "complete")
        self.assertAlmostEqual(c["base_weight"], 1000 / 1.02)
        self.assertAlmostEqual(c["complete_dry_mass"], 1000)
        self.assertEqual(s.normalize_to_100([1, 1]), [50, 50])
        with self.assertRaises(ValueError):
            s.scale_batch([40, 50], 100)


class PrintingTests(unittest.TestCase):
    def test_filament(self):
        self.assertAlmostEqual(s.filament_area(1.75), 2.405282, places=5)
        self.assertAlmostEqual(s.meters_from_grams(1000, 1.24), 335.3, places=0)
        self.assertAlmostEqual(s.meters_from_grams(1000, 1.24, 2.85), 126.4, places=0)
        self.assertEqual(s.filament_left(520, 140), 380)
        chk = s.spool_check(380, 320, 5)
        self.assertAlmostEqual(chk["required"], 336)
        self.assertTrue(chk["enough"])

    def test_cost(self):
        self.assertAlmostEqual(s.energy_kwh(105, 4), 0.42)
        self.assertAlmostEqual(s.filament_cost(85, 20, 1000), 1.7)
        self.assertAlmostEqual(s.printer_wear(500, 5000, 4), 0.4)
        self.assertAlmostEqual(s.cost_with_failures(2, 10), 2 / 0.9)
        c = s.print_cost(85, 20, 1000, 105, 4, 0.1817)
        self.assertAlmostEqual(c["total"], 1.7 + 0.42 * 0.1817)

    def test_pricing(self):
        self.assertAlmostEqual(s.labour_cost(30, 20), 10)
        T = s.listing_price(10, 9.5, 0.45, 30)
        self.assertAlmostEqual(s.sale_profit(T, 10, 9.5, 0.45)["margin_pct"], 30)

    def test_tolerance_and_scale(self):
        self.assertAlmostEqual(s.drawn_hole_for_part(22, 0.2), 22.2)
        self.assertAlmostEqual(s.drawn_peg_for_hole(22, 0.2), 21.8)
        self.assertEqual(s.split_gap(22, 0.2), {"hole": 22.1, "peg": 21.9})
        self.assertAlmostEqual(s.scale_percent_mm_to_mm(28, 32), 32 / 28 * 100)
        self.assertAlmostEqual(s.scale_percent_ratio_to_ratio(72, 48), 150)
        self.assertAlmostEqual(s.person_height_at_ratio(56), 31.25)
        self.assertAlmostEqual(s.scale_percent({"mm": 28}, {"ratio": 60}), 1750 / 60 / 28 * 100)


if __name__ == "__main__":
    unittest.main(verbosity=2)
