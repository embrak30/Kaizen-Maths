"""Build the cover-ready, self-contained GCSE angle revision edition."""
import importlib.util
from pathlib import Path
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("angles", Path(__file__).with_name("build-angle-workbook-expanded.py"))
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
W, H = base.W, base.H
text, wrap, line = base.text, base.wrap, base.line
TEAL, GREY = base.TEAL, base.GREY
OUT = ROOT / "output/pdf/angle-revision"
PDF = OUT / "kaizen-gcse-angle-workout.pdf"

FACTS = [
    ("Core angle facts", [
        ("Right angle", "A quarter turn is 90°. A small square marks a right angle.", "If one part is 37°, the other is 90° − 37° = 53°."),
        ("Straight line", "Adjacent angles that together form a straight line total 180°.", "If one part is 126°, the other is 54°."),
        ("Angles around a point", "The angles in one full turn around a point total 360°.", "With angles 90°, 120° and 70°, the gap is 80°."),
        ("Vertically opposite angles", "When two straight lines cross, opposite angles are equal.", "The angle opposite 68° is 68°. Its adjacent angle is 112°."),
    ]),
    ("Triangles and quadrilaterals", [
        ("Triangle sum", "The three interior angles total 180°.", "With angles 42° and 76°, the third is 62°."),
        ("Isosceles and equilateral triangles", "Equal sides lie opposite equal angles. An equilateral triangle has three angles of 60°.", "An isosceles triangle with a 40° apex has two base angles of 70°."),
        ("Exterior angle of a triangle", "An exterior angle equals the sum of the two non-adjacent interior angles.", "If those angles are 38° and 65°, the exterior angle is 103°."),
        ("Quadrilateral sum", "A diagonal splits a quadrilateral into two triangles, giving an interior total of 360°.", "In a parallelogram, opposite angles are equal and adjacent angles total 180°."),
    ]),
    ("Parallel lines", [
        ("Check the markings", "Matching arrows identify parallel lines. A transversal crosses the parallel lines.", "State that the lines are parallel when you justify an angle relationship."),
        ("Corresponding angles", "Angles in matching positions at the two crossings are equal.", "If one is 64°, its corresponding angle is 64°."),
        ("Alternate interior angles", "Angles inside the parallel lines and on opposite sides of the transversal are equal.", "If one is 116°, its alternate interior angle is 116°."),
        ("Co-interior angles", "Angles inside the parallel lines on the same side of the transversal total 180°.", "If one is 116°, the other is 64°."),
    ]),
    ("Polygons", [
        ("Interior angle sum", "An n-sided polygon has an interior angle sum of (n − 2) × 180°.", "A hexagon has a total of 720°, whether or not it is regular."),
        ("Exterior angle sum", "One exterior turn at each vertex, taken in the same direction around a convex polygon, totals 360°.", "A regular octagon has an exterior angle of 360° ÷ 8 = 45°."),
        ("Regular polygons", "Equal interior angles share the interior total equally. An interior angle and its adjacent exterior angle add to 180°.", "Each interior angle of a regular octagon is 135°."),
        ("Find the number of sides", "Divide 360° by one exterior angle of a regular polygon.", "An exterior angle of 30° gives 12 sides."),
    ]),
    ("Algebraic angles", [
        ("Choose the fact first", "Decide which angles are equal or which total is fixed. Then write an equation.", "On a straight line, angles x° and 3x° give x + 3x = 180."),
        ("Solve, then substitute", "Find the value of the variable. Substitute it into any angle expressions the question asks for.", "4x = 180 gives x = 45. The angle marked 3x° is 135°."),
        ("Check in the diagram", "Recalculate the angles and check they satisfy the original relationship.", "Here 45° + 135° = 180°."),
    ]),
    ("Connected angle challenges", [
        ("Find a starting angle", "Look for an angle you can determine immediately from a marked fact.", "Use a straight-line total to turn a 125° exterior angle into a 55° interior angle."),
        ("Name each new angle", "Use three-letter angle notation with the vertex in the middle. Record the calculation and reason as you go.", "Angle ABC has vertex B. It is a different angle from ACB."),
        ("Look for a bridge", "An angle found in one triangle can become a known angle in another. A bisector divides a whole angle into two equal parts.", "Find the whole angle first. If it is 76°, its bisector makes two 38° angles."),
    ]),
    ("Circle theorems · Higher", [
        ("Centre and circumference", "The angle at the centre is twice the angle at the circumference standing on the same arc.", "A 124° angle at the centre on that arc gives 62° at the circumference."),
        ("Semicircle", "The angle subtended by a diameter at the circumference is 90°.", "Use the diameter as the hypotenuse of the right triangle."),
        ("Same segment", "Angles subtended by the same chord at points in the same segment are equal.", "Identify the two chord endpoints before transferring the angle."),
        ("Cyclic quadrilateral", "Opposite interior angles total 180° when all four vertices are on the circle.", "An opposite angle to 104° is 76°."),
        ("Radius and tangent", "A radius is perpendicular to the tangent at the point of contact. Tangents from the same external point have equal lengths.", "Draw the radius to the contact point to reveal a right angle."),
        ("Alternate segment", "The angle between a tangent and a chord equals the angle subtended by that chord in the alternate segment.", "Match the chord endpoints before using the tangent angle."),
        ("Radii and chords", "Radii of one circle are equal. Equal chords subtend equal angles at the centre.", "Two radii can form the equal sides of an isosceles triangle."),
    ]),
]

def build():
    pages = []
    def add(title, goal, kind, **data):
        page = dict(title=title, goal=goal, kind=kind, page=len(pages)+1, **data)
        pages.append(page)
        return page

    add("GCSE Angle Workout", "Read a fact, study an example, practise, then check your reasoning.", "route")
    add("Angle facts at a glance", "Use this page during practice. Close it for the starting and final checks.", "reference")
    for old in base.PLAN[3:5]:
        add(old["title"], old["goal"], "practice", items=old["items"], section="STARTING CHECK")

    chapters = []
    for i, (title, facts) in enumerate(FACTS):
        label = f"{i+1:02d}  /  {title.upper()}"
        start = add(title, "Read the facts, then try the worked example and practice on the following pages.",
                    "facts", section=label, facts=facts)
        source = ([p for p in base.PLAN if p["section"] == base.SECTIONS[i][0]]
                  if i < 6 else base.PLAN[42:46])
        start["example"] = next(it["p"] for old in source for it in old["items"] if it["mode"] == "worked")
        for j, old in enumerate(source):
            checkout = old["kind"] == "checkout" or (i == 6 and j == len(source)-1)
            add("Section self-check" if checkout else old["title"],
                "Work independently. Then check the calculation and each reason." if checkout else old["goal"],
                "checkout" if checkout else "practice", items=old["items"], section=label, revisit=start["page"])
        chapters.append((title, start["page"], len(pages)))

    mixed_start = len(pages)+1
    for old in base.PLAN[35:39]:
        add(old["title"], old["goal"], "practice", items=old["items"], section="MIXED PRACTICE")
    final_start = len(pages)+1
    for old in base.PLAN[39:42]:
        add(old["title"], "Work without notes. Show the angle fact behind each calculation.",
            "practice", items=old["items"], section="FINAL CHECK")
    final_items = [it for p in pages[final_start-1:] for it in p["items"]]
    review = add("Review your progress", "Compare your starting check and final check after marking both.", "review")
    answers_start = len(pages)+1
    tasks = [(p["page"], it) for p in pages for it in p.get("items", []) if it["mode"] != "worked"]
    assert len(tasks) == len({it["id"] for _, it in tasks}) == 101
    assert len(final_items) == 9

    def solution_height(it):
        return 44 + sum(15 * len(simpleSplit(step, "Body", 10.5, W-72)) + 4 for step in it["p"].steps)

    lookup = {}
    batch, occupied = [], 0
    def flush():
        if batch:
            p = add("Worked answers", "Compare each reason and calculation with your own working.", "answers", items=batch[:])
            lookup.update({it["id"]: p["page"] for _, it in batch})
    for source_page, it in tasks:
        height = solution_height(it)
        if occupied + height > H-189:
            flush()
            batch, occupied = [], 0
        batch.append((source_page, it))
        occupied += height
    flush()

    OUT.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(PDF), pagesize=base.M.A4)
    c.setTitle("GCSE Angle Workout")
    c.setAuthor("Kaizen Mathematics")
    for p in pages:
        kind, num = p["kind"], p["page"]
        c.bookmarkPage(f"page-{num}")
        if kind in ("route", "reference", "facts", "review") or num in (3, mixed_start, final_start, answers_start):
            c.addOutlineEntry(p["title"], f"page-{num}")
        base.heading(c, {"section": "GCSE ANGLE WORKOUT", **p}, False)
        y = H-126
        if kind == "route":
            text(c, 32, y, "Name _________________________    Date ____________", 11)
            y -= 38
            ranges = [("Angle facts at a glance",2,2),("Starting check",3,4)] + chapters
            ranges += [("Mixed practice",mixed_start,final_start-1),("Final check",final_start,review["page"]-1),
                       ("Progress review",review["page"],review["page"]),("Worked answers",answers_start,len(pages))]
            for title, first, last in ranges:
                text(c,32,y,title,11)
                c.setFont("Bold",10)
                c.setFillColor(TEAL)
                c.drawRightString(W-32,y,str(first) if first==last else f"{first}-{last}")
                c.linkRect("",f"page-{first}",(32,y-6,W-32,y+13),relative=0,thickness=0)
                line(c,32,y-8)
                y -= 27
            y = wrap(c,"Start with pages 3-4. In each section, read the facts and follow the example before you practise. Check your answers with the worked solutions at the back. Correct one error and try the question again without looking.",32,y-7,W-64,11,16)-12
            y = wrap(c,"Use the markings and given values. The diagrams are not drawn to scale. The Higher circle section is optional. This book focuses on angle facts and reasoning. Use separate revision for bearings, constructions and trigonometry.",32,y,W-64,10.5,15)-10
            wrap(c,"Permission for educational use granted by Kaizen Mathematics.",32,y,W-64,9,14,color=GREY)
        elif kind in ("facts", "reference"):
            facts = p.get("facts") or [
                ("90°, 180°, 360°", "Right angle, straight line, full turn.", "At a crossing, vertically opposite angles are equal."),
                ("Triangles", "Interior angles total 180°. Equal sides face equal angles.", "A triangle exterior angle equals the sum of the two other interior angles."),
                ("Quadrilaterals", "Interior angles total 360°.", "In a parallelogram, opposite angles are equal."),
                ("Parallel lines", "Corresponding and alternate angles are equal. Co-interior angles total 180°.", "Look for matching parallel arrows before using these facts."),
                ("Polygons", "Interior total = (n − 2) × 180°. Exterior turn total = 360°.", "For a regular polygon, one exterior angle = 360° ÷ n."),
                ("Read the markings", "A square marks 90°. Matching ticks mean equal lengths. A bisector splits an angle in half.", "Name an angle with its vertex in the middle, such as ABC at B."),
            ]
            for title, fact, example in facts:
                text(c,32,y,title,12,True,TEAL)
                y = wrap(c,fact,32,y-20,W-64,10.8,15)
                y = wrap(c,example,32,y-2,W-64,10.3,14,color=GREY)-13
            if kind == "facts" and y > 185:
                diagram_height = min(205, y-88)
                line(c,32,y-4)
                text(c,32,y-24,"Diagram from the worked example",10,True,TEAL)
                base.C.render_diagram(c,p["example"],(32,y-43-diagram_height,W-64,diagram_height),teacher=False)
                text(c,32,y-59-diagram_height,"Follow the calculation on the next page.",9,color=GREY)
            assert y > 48, (p["title"],y)
        elif kind == "review":
            for title, start, end in chapters:
                text(c,32,y,title,11,True,TEAL)
                text(c,32,y-20,f"Revisit pp. {start}-{end}   |   Secure / Practise again / Ask for help",9.5)
                text(c,32,y-41,"Question I corrected and the fact I used",9)
                line(c,250,y-43,W-282)
                y -= 73
            wrap(c,"Final check: record how many of the nine problems you solved with a valid reason. Choose one topic to revisit and redo one question without notes.",32,y,W-64,10.5,15)
        elif kind == "answers":
            for source_page,it in p["items"]:
                question=it["p"]
                text(c,32,y,f"{it['id']}  ·  Practice p. {source_page}",10,True,TEAL)
                y=wrap(c,base.answer(question),32,y-17,W-64,10.5,15,bold=True)
                for step in question.steps:
                    y=wrap(c,step,36,y,W-72,10.5,15)-4
                line(c,32,y)
                y-=12
            assert y>45,(num,y)
        else:
            items = p["items"]
            checkout = kind == "checkout"
            bottom = 122 if checkout else 60
            if len(items)==3:
                height=(y-bottom)/3
                for j,it in enumerate(items):
                    base.compact(c,it,y-j*height,y-(j+1)*height+5,False)
                    if j<2: line(c,32,y-(j+1)*height)
            else:
                middle=(y+bottom)/2
                base.M.slot(c,items[0],y,middle+9)
                line(c,32,middle)
                base.M.slot(c,items[1],middle-20,bottom)
            if checkout:
                key=lookup[items[0]["id"]]
                refs=" · ".join(f"{it['id']} p. {lookup[it['id']]}" for it in items)
                text(c,32,98,"SELF-CHECK   "+refs,9,True,TEAL)
                c.linkRect("",f"page-{key}",(32,92,W-32,109),relative=0,thickness=0)
                text(c,32,78,"Check the answer and reason. Circle Secure / Practise again / Ask for help.",9.4)
                text(c,32,59,f"Revisit p. {p['revisit']}. First correction:",9.4)
                line(c,207,57,W-239)
        c.showPage()
    c.save()
    reader = PdfReader(PDF)
    assert len(reader.pages)==len(pages)
    for p,pdf_page in zip(pages,reader.pages):
        seen=pdf_page.extract_text()
        assert "\ufffd" not in seen
        for it in p.get("items",[]):
            assert (it[1] if p["kind"]=="answers" else it)["id"] in seen
    print(f"{PDF}\n{len(pages)} pages, {len(tasks)} tasks with worked answers, answers begin on p. {answers_start}")

if __name__=="__main__":
    build()
