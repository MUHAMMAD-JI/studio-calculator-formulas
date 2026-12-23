# Studio Calculator Formulas

Open-source pottery/ceramics and 3D printing calculation formulas, reference tables, and a printable clay shrinkage test card. Companion code to the interactive calculators at **[withcalculator.com](https://withcalculator.com)**.

- JavaScript (ES modules, JSDoc) and Python (standard library) implementations of the same formulas
- Unit tests for every formula, using the worked examples published on the calculator pages
- Reference datasets: filament densities and miniature/model scales, each row with its source
- A printable A4/US Letter clay shrinkage test card with a 100 mm calibration bar

> Results are estimates. Shrinkage, absorption and print fit depend on the material, process and equipment, so confirm them with your own test pieces.

## Contents

- [Pottery and ceramics](#pottery-and-ceramics)
  - [Linear shrinkage](#linear-shrinkage)
  - [Sizing wet work from a fired target](#sizing-wet-work-from-a-fired-target)
  - [Volume shrinkage](#volume-shrinkage)
  - [Water absorption](#water-absorption)
  - [Moisture content](#moisture-content)
  - [Glaze and clay batching](#glaze-and-clay-batching)
- [3D printing](#3d-printing)
  - [Filament weight and length](#filament-weight-and-length)
  - [Electricity](#electricity)
  - [Print cost](#print-cost)
  - [Marketplace pricing](#marketplace-pricing)
  - [Clearance and tolerance](#clearance-and-tolerance)
  - [Miniature scale](#miniature-scale)
- [Usage](#usage)
- [Repository layout](#repository-layout)
- [Interactive calculators](#interactive-calculators)
- [License and citation](#license-and-citation)

## Pottery and ceramics

All methods below follow [How our clay calculations work](https://withcalculator.com/clay/methodology/). Measure the same two reference marks on one specimen, wet, bone-dry and after the final firing has cooled, and keep every length in one calculation in the same unit.

### Linear shrinkage

Each stage percentage uses its own starting length as the baseline. Let **W** be the wet marked length, **D** the bone-dry marked length and **F** the final-fired marked length.

| Stage | Formula | Baseline |
|---|---|---|
| Drying (wet to bone-dry) | (W − D) ÷ W × 100 | wet length |
| Firing (bone-dry to final-fired) | (D − F) ÷ D × 100 | bone-dry length |
| Total (wet to final-fired) | (W − F) ÷ W × 100 | wet length |

**Do not add stage percentages.** For a test bar with W = 100 mm, D = 94 mm and F = 88 mm:

- drying = (100 − 94) ÷ 100 × 100 = **6%**
- firing = (94 − 88) ÷ 94 × 100 = **6.383%**
- total = (100 − 88) ÷ 100 × 100 = **12%**, not 12.383%

If you only know the two stage rates, combine them:

    total (%) = [1 − (1 − D/100) × (1 − F/100)] × 100

Try it: [clay shrinkage calculator](https://withcalculator.com/clay/shrinkage-calculator/). Background: [drying vs. firing shrinkage](https://withcalculator.com/clay/guides/drying-vs-firing-shrinkage/) and [how to test clay shrinkage](https://withcalculator.com/clay/guides/clay-shrinkage-test/).

### Sizing wet work from a fired target

    required wet size = desired fired size ÷ (1 − total shrinkage ÷ 100)

At 12% total shrinkage a 150 mm fired piece needs 150 ÷ 0.88 ≈ **170.45 mm** wet. Adding 12% to 150 mm gives 168 mm, which fires too small. Use the wet-to-final-fired rate, not a dry-to-fired rate alone.

### Volume shrinkage

A vessel shrinks in height, width and depth, so capacity shrinks by the cube of the linear factor:

    volume multiplier = (1 − s ÷ 100)³
    fired capacity = wet capacity × (1 − s ÷ 100)³
    required wet capacity = target fired capacity ÷ (1 − s ÷ 100)³

At 12% linear shrinkage, 0.88³ = 0.681472, so the volume loss is about **31.85%**, not 12%. A 500 mL wet capacity fires to about **340.74 mL**. This uniform model ignores distortion and glaze thickness.

A roughly cylindrical cavity holds π × (inside diameter ÷ 2)² × inside height; with centimetres the result is in mL.

Try it: [pottery volume shrinkage calculator](https://withcalculator.com/clay/volume-shrinkage-calculator/). Background: [why pots hold less after firing](https://withcalculator.com/clay/guides/pottery-volume-shrinkage/).

### Water absorption

    absorption (%) = (saturated mass − dry fired mass) ÷ dry fired mass × 100

A specimen weighing 100 g dry and 102 g saturated has 2% absorption. Try it: [water absorption calculator](https://withcalculator.com/clay/water-absorption-calculator/). Background: [clay absorption test](https://withcalculator.com/clay/guides/clay-absorption-test/).

### Moisture content

For unfired clay, weigh a sample before and after thorough drying.

| Basis | Formula | Example (100 g wet, 80 g dry) |
|---|---|---|
| Wet basis | (wet − dry) ÷ wet × 100 | 20% |
| Dry basis | (wet − dry) ÷ dry × 100 | 25% |
| Dry solids (% of wet mass) | dry ÷ wet × 100 | 80% |

Converting between bases:

    dry basis = 100 × wet basis ÷ (100 − wet basis)
    wet basis = 100 × dry basis ÷ (100 + dry basis)

Always label the basis. Try it: [clay moisture content calculator](https://withcalculator.com/clay/moisture-content-calculator/).

### Glaze and clay batching

By convention the base recipe totals 100 and colorants, opacifiers or other additions are listed as extra percentages of the base dry weight.

    base material (g) = B × pᵢ ÷ 100
    addition (g)      = B × aⱼ ÷ 100
    complete dry mass = B × (1 + A ÷ 100)

where B is the base dry weight and A is the sum of the addition percentages.

- **Target is the base only:** B = target; additions go on top. A 1,000 g base with a 2% addition weighs 1,020 g in total.
- **Target is the whole batch:** B = target ÷ (1 + A ÷ 100). For 1,000 g total with 2% additions, B ≈ 980.39 g.

If the base does not total 100, normalize it first (each part ÷ sum × 100); leave addition percentages unchanged.

Try it: [glaze batch calculator](https://withcalculator.com/clay/glaze-batch-calculator/) and [clay batch recipe calculator](https://withcalculator.com/clay/clay-batch-recipe-calculator/). Background: [how to batch a glaze](https://withcalculator.com/clay/guides/how-to-batch-a-glaze/).

## 3D printing

### Filament weight and length

    cross-section (mm²) = π × (diameter ÷ 2)²
    grams per metre     = density (g/cm³) × cross-section (mm²)
    metres              = grams ÷ grams per metre

1.75 mm filament has a cross-section of about 2.405 mm². PLA at 1.24 g/cm³ weighs about 2.98 g/m, so a 1 kg spool holds about 335 m. Filament left on a spool = scale reading − empty spool mass.

Typical densities are in [datasets/filament-densities.csv](datasets/filament-densities.csv). Try it: [filament calculator](https://withcalculator.com/3d-printing/filament-calculator/).

### Electricity

    kWh  = (printer W + accessory W) ÷ 1,000 × hours
    cost = kWh × price per kWh

A printer averaging 105 W for a 4-hour print uses 0.42 kWh. Try it: [3D printer electricity cost calculator](https://withcalculator.com/3d-printing/electricity-cost-calculator/).

### Print cost

    filament    = grams × spool price ÷ grams of filament on the spool
    electricity = watts ÷ 1,000 × hours × price per kWh
    wear        = printer price ÷ expected printing life (hours) × print hours
    cost per good print = (filament + electricity + wear) ÷ (1 − failure rate)

85 g from a $20, 1 kg spool costs $1.70 in filament. Try it: [3D print cost calculator](https://withcalculator.com/3d-printing/print-cost-calculator/).

### Marketplace pricing

Marketplace fees grow with the price, so the price must cover the fees charged on itself:

    listing price = (cost + fixed fee) ÷ (1 − fee % − margin %)

Here the margin is profit ÷ listing price, and break-even is the same formula with margin = 0. Try it: [3D print price calculator for Etsy and eBay](https://withcalculator.com/3d-printing/print-price-calculator/).

### Clearance and tolerance

A fit is set by the total gap between hole and peg (hole diameter − peg diameter):

    drawn hole = real part diameter + gap
    drawn peg  = real hole diameter − gap
    split gap:  drawn hole = size + gap ÷ 2,  drawn peg = size − gap ÷ 2

A 22 mm (608 bearing) part with a 0.20 mm gap gives a 22.20 mm hole. Published FDM guides put a snug fit at roughly 0.1 to 0.3 mm total gap; print a test on your own printer. Try it: [3D printing tolerance calculator](https://withcalculator.com/3d-printing/tolerance-calculator/).

### Miniature scale

    mm to mm:       scale % = new mm ÷ old mm × 100
    ratio to ratio: scale % = old ratio number ÷ new ratio number × 100
    person height at a ratio = person height (mm) ÷ ratio number
    solid material multiplier = (scale factor)³

28 mm to 32 mm is 32 ÷ 28 = 114.3%. 1:72 to 1:48 is 72 ÷ 48 = 150%. Common scales are in [datasets/miniature-scales.csv](datasets/miniature-scales.csv). Try it: [miniature scale calculator](https://withcalculator.com/3d-printing/miniature-scale-calculator/).

## Usage

JavaScript (Node.js 18+):

    import { totalShrinkage, wetSizeForFiredSize } from "./js/pottery-formulas.js";
    import { gramsPerMeter } from "./js/3d-printing-formulas.js";

    console.log(totalShrinkage(100, 88));          // 12
    console.log(wetSizeForFiredSize(150, 12));     // 170.4545...
    console.log(gramsPerMeter(1.24));              // 2.9825...

Python (3.8+):

    cd python
    python3 studio_formulas.py                     # short demo

Run the tests:

    npm test                                       # node --test test/*.test.js
    cd python && python3 test_studio_formulas.py

## Repository layout

    js/pottery-formulas.js          Pottery and ceramics formulas (ESM, JSDoc)
    js/3d-printing-formulas.js      3D printing formulas (ESM, JSDoc)
    python/studio_formulas.py       Matching Python implementation
    python/test_studio_formulas.py  Python unit tests
    test/*.test.js                  JavaScript unit tests
    datasets/filament-densities.csv Typical densities with manufacturer sources
    datasets/miniature-scales.csv   Ratio and mm scales with sources
    print/clay-shrinkage-test-card-and-formulas.pdf  Printable test card
    CITATION.cff                    Citation metadata (Zenodo-ready)
    LICENSE                         MIT

## Interactive calculators

| Topic | Calculator |
|---|---|
| Clay shrinkage | https://withcalculator.com/clay/shrinkage-calculator/ |
| Volume shrinkage | https://withcalculator.com/clay/volume-shrinkage-calculator/ |
| Water absorption | https://withcalculator.com/clay/water-absorption-calculator/ |
| Moisture content | https://withcalculator.com/clay/moisture-content-calculator/ |
| Glaze batch | https://withcalculator.com/clay/glaze-batch-calculator/ |
| Clay batch recipe | https://withcalculator.com/clay/clay-batch-recipe-calculator/ |
| Printable test card | https://withcalculator.com/clay/test-card/ |
| Test log | https://withcalculator.com/clay/test-log/ |
| Methodology | https://withcalculator.com/clay/methodology/ |
| 3D print price | https://withcalculator.com/3d-printing/print-price-calculator/ |
| 3D print cost | https://withcalculator.com/3d-printing/print-cost-calculator/ |
| Filament | https://withcalculator.com/3d-printing/filament-calculator/ |
| Electricity cost | https://withcalculator.com/3d-printing/electricity-cost-calculator/ |
| Tolerance | https://withcalculator.com/3d-printing/tolerance-calculator/ |
| Miniature scale | https://withcalculator.com/3d-printing/miniature-scale-calculator/ |

## License and citation

Code is released under the [MIT License](LICENSE). If you use this repository, please cite it using [CITATION.cff](CITATION.cff).
