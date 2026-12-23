"""Generate the printable clay shrinkage test card PDF (A4).
Run: python3 make_test_card.py [output.pdf]
Requires reportlab. Print at 100% / "Actual size" and check the 100 mm bar.
"""
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

OUT = sys.argv[1] if len(sys.argv) > 1 else "clay-shrinkage-test-card-and-formulas.pdf"
INK = HexColor("#2b2b2b"); ACCENT = HexColor("#8a4b2a"); LIGHT = HexColor("#f3ece6")
W, H = A4
c = canvas.Canvas(OUT, pagesize=A4)
c.setTitle("Clay Shrinkage Test Card and Formulas")
c.setAuthor("WithCalculator.com")
c.setSubject("Printable clay shrinkage test card with 100 mm calibration bar, firing log and formulas")
M = 14 * mm
y = H - M

def text(x, yy, s, size=9, font="Helvetica", color=INK):
    c.setFillColor(color); c.setFont(font, size); c.drawString(x, yy, s)

def line_field(x, yy, label, width, size=8.5):
    text(x, yy, label, size)
    lw = c.stringWidth(label, "Helvetica", size)
    c.setStrokeColor(HexColor("#999999")); c.setLineWidth(0.4)
    c.line(x + lw + 2, yy - 1, x + width, yy - 1)

# Header
c.setFillColor(ACCENT); c.rect(0, H - 4 * mm, W, 4 * mm, stroke=0, fill=1)
text(M, y - 6 * mm, "Clay Shrinkage Test Card", 20, "Helvetica-Bold", ACCENT)
text(M, y - 12 * mm, "One card per specimen  |  Measure the same marks, every time.", 9.5)
text(M, y - 17 * mm, "Print at 100% (Actual size). Do not use 'Fit to page'. Check the calibration bar below with a ruler.", 8, "Helvetica-Oblique")
y -= 24 * mm

# Calibration bar: exactly 100 mm long
bx = M; by = y - 9 * mm
c.setStrokeColor(INK); c.setLineWidth(0.6)
c.line(bx, by, bx + 100 * mm, by)
for i in range(0, 101):
    h = 4 * mm if i % 10 == 0 else (2.5 * mm if i % 5 == 0 else 1.5 * mm)
    c.line(bx + i * mm, by, bx + i * mm, by + h)
    if i % 10 == 0:
        c.setFont("Helvetica", 6.5); c.setFillColor(INK)
        c.drawCentredString(bx + i * mm, by + h + 1.2 * mm, str(i))
text(bx + 104 * mm, by + 4 * mm, "Calibration bar:", 7.5, "Helvetica-Bold")
text(bx + 104 * mm, by + 0.5 * mm, "0 to 100 must", 7.5)
text(bx + 104 * mm, by - 3 * mm, "measure 100 mm", 7.5)
text(M, by - 6.5 * mm, "Use this bar to mark or check a 100 mm wet reference on the test bar (marks, not the bar ends).", 7.5)
y = by - 13 * mm

def section(title):
    global y
    c.setFillColor(LIGHT); c.rect(M, y - 5.5 * mm, W - 2 * M, 6 * mm, stroke=0, fill=1)
    text(M + 2 * mm, y - 4 * mm, title, 10, "Helvetica-Bold", ACCENT)
    y -= 11 * mm

col2 = W / 2 + 2 * mm
fw = W / 2 - M - 4 * mm

section("01  Identify the specimen")
for l1, l2 in [("Clay body / manufacturer", "Specimen ID / date"),
               ("Batch / mix reference", "Forming method / direction"),
               ("Wet bar dimensions (L x W x thickness)", "Length unit (mm, cm or in)")]:
    line_field(M, y, l1, fw); line_field(col2, y, l2, fw)
    y -= 6.5 * mm
y -= 1.5 * mm

section("02  Record marked lengths")
text(M, y, "All lengths use the same unit. W is the wet marked spacing, not the overall bar length. Leave unmeasured stages blank.", 7.5)
y -= 7 * mm
for l1, l2 in [("W  Wet marked length", "D  Bone-dry marked length"),
               ("B  Bisque marked length (optional)", "F  Final-fired marked length")]:
    line_field(M, y, l1, fw); line_field(col2, y, l2, fw)
    y -= 6.5 * mm
y -= 1.5 * mm

section("03  Firing log")
rows = ["Cone / witness-cone result", "Peak temperature (with °C or °F)", "Firing schedule reference / date",
        "Kiln ID / shelf / position", "Atmosphere (e.g. oxidation / reduction)"]
text(col2, y, "Bisque (optional)", 8.5, "Helvetica-Bold")
text(col2 + 55 * mm, y, "Final firing", 8.5, "Helvetica-Bold")
y -= 6.5 * mm
c.setStrokeColor(HexColor("#bbbbbb")); c.setLineWidth(0.4)
for r in rows:
    text(M, y, r, 8.5)
    c.line(col2, y - 1, col2 + 50 * mm, y - 1)
    c.line(col2 + 55 * mm, y - 1, W - M, y - 1)
    y -= 6 * mm
y -= 1.5 * mm

section("04  Calculate linear shrinkage")
calcs = [("Drying: wet to dry", "(W − D) ÷ W × 100"),
         ("Firing: dry to final", "(D − F) ÷ D × 100"),
         ("Total: wet to final", "(W − F) ÷ W × 100"),
         ("Optional: dry to bisque", "(D − B) ÷ D × 100"),
         ("Optional: bisque to final", "(B − F) ÷ B × 100")]
for name, f in calcs:
    text(M, y, name, 8.5, "Helvetica-Bold")
    text(M + 48 * mm, y, f + "  =", 8.5)
    c.setStrokeColor(HexColor("#999999")); c.line(M + 100 * mm, y - 1, M + 125 * mm, y - 1)
    text(M + 127 * mm, y, "%", 8.5)
    y -= 5.6 * mm
y -= 0.8 * mm
notes = [
    "Do not add stage percentages: their starting lengths differ. Calculate total directly from W and F.",
    "Example only: W = 100, D = 94, F = 88 gives 6% drying, about 6.383% firing and 12% total, not 12.383%.",
    "Wet size for a fired target = desired fired size ÷ (1 − total shrinkage ÷ 100). At 12%, 150 mm fired needs about 170.45 mm wet.",
    "Volume: fired capacity = wet capacity × (1 − s ÷ 100)³. At 12% linear shrinkage the volume loss is about 31.85%.",
    "Equal lengths mean 0% shrinkage. A negative result means measured expansion: check units and mark edges, and look for bloating.",
]
for n in notes:
    text(M, y, "•  " + n, 7.6); y -= 4.3 * mm
y -= 2 * mm

section("05  Observations and defects")
text(M, y, "Cracks, warping, bloating, colour, surface, drying conditions, measurement concerns, repeat-test notes", 7.5)
y -= 3 * mm
c.setStrokeColor(HexColor("#bbbbbb"))
for _ in range(3):
    y -= 6 * mm
    c.line(M, y, W - M, y)
y -= 7 * mm

c.setStrokeColor(ACCENT); c.setLineWidth(0.8); c.line(M, y + 4 * mm, W - M, y + 4 * mm)
text(M, y, "Interactive tools and method:", 8, "Helvetica-Bold")
links = [("Clay shrinkage calculator: ", "https://withcalculator.com/clay/shrinkage-calculator/"),
         ("Printable test card (fill online or print): ", "https://withcalculator.com/clay/test-card/"),
         ("How the calculations work: ", "https://withcalculator.com/clay/methodology/")]
yy = y
for lab, url in links:
    yy -= 4.5 * mm
    text(M, yy, lab, 8)
    x = M + c.stringWidth(lab, "Helvetica", 8)
    text(x, yy, url, 8, "Helvetica", ACCENT)
    c.linkURL(url, (x, yy - 1, x + c.stringWidth(url, "Helvetica", 8), yy + 8), relative=0)
text(M, yy - 5.5 * mm, "Free to print and share for studio, classroom and makerspace use. Results are estimates; confirm with your own test pieces.", 7, "Helvetica-Oblique")
c.showPage(); c.save()
print("wrote", OUT, "bottom y =", round(yy / mm, 1), "mm")
