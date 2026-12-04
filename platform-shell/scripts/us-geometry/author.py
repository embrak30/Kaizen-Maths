"""Kaizen U.S. Geometry topic one-pagers; original/adapted Kaizen questions."""
from pathlib import Path
import json,copy,re,math
ROOT=Path(__file__).resolve().parents[2];D=ROOT/'data/us-geometry';D.mkdir(exist_ok=True)
g={p['id']:p for p in json.loads((ROOT/'data/gcse-maths/library.json').read_text())['packs']}
pre={p['id']:p for p in json.loads((ROOT/'data/precalculus/library.json').read_text())['packs']}
packs=[]
areas=['Foundations & Reasoning','Congruence & Transformations','Triangles & Quadrilaterals','Similarity & Right Triangles','Circles & Coordinates','Measurement & Modeling','Optional Extensions']
def q(prompt,answer,steps,points=2):
 return dict(question=prompt,questionText=prompt,answer=answer,steps=steps,marks=points,criteria=['M1: Correct reasoning or setup [1].']+(['M1: Correct intermediate working [1].']*(points-2))+['A1: Correct conclusion and required units [1].'],origin='kaizen-us-geometry')
def add(area,title,questions=None,tool=None,source=None,selection=None,refs='',extension=False):
 id='GEO-'+str(len(packs)+1).zfill(2);p=dict(id=id,area=areas[area],title=title,tools=[tool] if tool else [],sourceTool=tool or 'limits-first-principles',questions=questions or [],stimulus='',instructions='Work on separate paper. Show your reasoning. Diagrams are not to scale. Give exact answers unless rounding is requested.',standards=refs,extension=extension,provenance={'kind':'original-kaizen'})
 if source:
  bank,key=source;old=(g if bank=='gcse' else pre)[key];p['questions']=copy.deepcopy(old['questions']);p['stimulus']=old.get('stimulus','');p['sourceTool']=old['sourceTool'];p['provenance']={'kind':'adapted-kaizen','library':bank,'id':key}
 if selection:p['selection']=selection;p['provenance']={'kind':'kaizen-generator','tool':tool}
 packs.append(p);return p
def gen(area,title,tool,activities,refs):return add(area,title,tool=tool,selection=activities,refs=refs)
def reuse(area,title,key,tool=None,bank='gcse',refs='',extension=False):return add(area,title,tool=tool,source=(bank,key),refs=refs,extension=extension)
# Foundation topics mix definitions, direct work, reverse tasks and error analysis.
add(0,'Segments, Midpoints and Angle Bisectors',[
 q('B lies between A and C. AB = 7 and BC = 12. Find AC.','19.',['Segment addition: AC = AB + BC.','7 + 12 = 19.']),
 q('B lies between A and C. AB = 3x + 2, BC = x + 4 and AC = 26. Find x.','x = 5.',['3x + 2 + x + 4 = 26.','4x = 20, so x = 5.']),
 q('M is the midpoint of AB. AM = 2x + 1 and MB = 13. Find x and AB.','x = 6; AB = 26.',['Midpoint means AM = MB.','2x + 1 = 13, giving x = 6; AB = 13 + 13.'],3),
 q('Ray BD bisects angle ABC. Angle ABD is 37°. Find angle ABC.','74°.',['The bisector makes two equal angles.','37° + 37° = 74°.']),
 q('A ray bisects a 118° angle. Find each smaller angle.','59°.',['Divide the full angle into two equal parts.','118° ÷ 2 = 59°.']),
 q('Find the midpoint of A(−4, 2) and B(6, 8).','(1, 5).',['Average each coordinate.','((−4 + 6)/2, (2 + 8)/2) = (1, 5).']),
 q('An angle bisector makes angles 4x + 3 and 7x − 18 degrees. Find x.','x = 7.',['Set the two angles equal: 4x + 3 = 7x − 18.','21 = 3x, so x = 7.']),
 q('A student says that two equal-length segments must have the same midpoint. Give a counterexample.','Segments from (0,0) to (2,0), and (4,0) to (6,0).',['Both have length 2.','Their midpoints are (1,0) and (5,0), so the claim is false.'])],tool='midpoint-length-lines',refs='HSG.CO.A.1')
gen(0,'Angle Facts and Missing Angles','missing-angles',[[1,'straight_line'],[1,'triangle_angles'],[1,'quadrilateral_angles'],[1,'angles_at_point']],'HSG.CO.A.1; HSG.CO.C.9')
gen(0,'Parallel Lines and Transversals','parallel-lines-angles',[[1,'corresponding'],[1,'alternate_interior'],[1,'co_interior'],[2,'alternate_exterior']],'HSG.CO.C.9')
add(0,'Conditional Statements and Counterexamples',[
 q('Write “All squares are rectangles” as an if–then statement.','If a figure is a square, then it is a rectangle.',['Identify square as the hypothesis.','Rectangle is the conclusion.']),
 q('Write the converse of: If a figure is a square, then it is a rectangle.','If a figure is a rectangle, then it is a square.',['Interchange hypothesis and conclusion.','The converse is not automatically true.']),
 q('Give a counterexample to that converse.','A 2 by 5 rectangle.',['It has four right angles, so it is a rectangle.','Its sides are not all equal, so it is not a square.']),
 q('Write the contrapositive of: If two angles are vertical angles, then they are congruent.','If two angles are not congruent, then they are not vertical angles.',['Reverse the order and negate both parts.','A statement and its contrapositive are logically equivalent.']),
 q('Is “If a triangle has two equal sides, it has two equal opposite angles” a definition or a theorem?','A theorem: the isosceles triangle theorem.',['It states a property that must be justified.','It is not simply the definition of an isosceles triangle.']),
 q('Disprove: If two angles are supplementary, they are adjacent.','Two separate angles of 70° and 110°.',['They sum to 180°, so they are supplementary.','They need not share a vertex or a side.']),
 q('A figure is a square. All squares are rhombi. State the valid conclusion.','The figure is a rhombus.',['The hypothesis matches the stated fact.','Apply the implication directly.']),
 q('State a true biconditional defining perpendicular lines.','Two intersecting lines are perpendicular if and only if they form a right angle.',['Both directions are true.','The right-angle condition characterizes perpendicularity.'])],tool='formal-geometric-proof',refs='HSG.CO.C.9–11')
gen(0,'Geometric Reasons and Short Proofs','formal-geometric-proof',[[1,'reason_parallel'],[1,'reason_isosceles'],[1,'reason_cyclic'],[1,'reason_tangent']],'HSG.CO.C.9–11')
gen(0,'Compass and Straightedge Constructions','loci-constructions',[[1,'perpendicular_bisector'],[1,'angle_bisector'],[1,'perpendicular_at_point'],[1,'triangle_sss']],'HSG.CO.D.12')
gen(1,'Translations and Reflections','transformations',[[1,'translation_vectors'],[1,'reflection_axis_lines'],[1,'reflection_diagonal_lines'],[3,'describe_reflection']],'HSG.CO.A.2–5')
gen(1,'Rotations and Symmetry','transformations',[[2,'rotation_origin'],[2,'rotation_centre'],[3,'describe_rotation'],[4,'combined_transformations']],'HSG.CO.A.3–5')
add(1,'Rigid Motions and Congruence',[
 q('Which preserves both length and angle: a reflection or a dilation of scale factor 2?','A reflection.',['A reflection is a rigid motion.','The dilation doubles lengths.']),
 q('Triangle ABC has AB = 4, BC = 5 and CA = 6. A rigid motion maps it to DEF. Find DE, EF and FD if A maps to D, B to E and C to F.','DE = 4, EF = 5, FD = 6.',['Match endpoints under the mapping.','A rigid motion preserves corresponding lengths.']),
 q('A translation maps (−2, 5) to (4, 1). Find the translation rule.','(x, y) maps to (x + 6, y − 4).',['Horizontal change: 4 − (−2) = 6.','Vertical change: 1 − 5 = −4.']),
 q('Reflect A(3, −4) over the y-axis.','A′ = (−3, −4).',['Reflection over the y-axis reverses x.','The y-coordinate is unchanged.']),
 q('Rotate (2, 5) by 90° counterclockwise about the origin.','(−5, 2).',['Use (x, y) maps to (−y, x).','Substitute x = 2 and y = 5.']),
 q('Can a triangle with sides 3, 4, 5 be congruent to one with sides 6, 8, 10? Explain.','No; the second is a dilation with scale factor 2.',['Corresponding lengths differ.','Congruence requires equal corresponding lengths.']),
 q('A reflection followed by a translation maps a figure to its image. Must the figures be congruent?','Yes.',['Each operation preserves distances and angles.','Their composition is a rigid motion.']),
 q('Two triangles have equal corresponding angles. Does that prove congruence?','No; it establishes similarity, not necessarily congruence.',['AAA allows different sizes.','Equal corresponding side lengths are also needed for congruence.'])],tool='transformations',refs='HSG.CO.B.6–8')
reuse(1,'Triangle Congruence: SSS, SAS, ASA and AAS','G05','formal-geometric-proof',refs='HSG.CO.B.8')
add(1,'Corresponding Parts and Congruence Proofs',[
 q('Triangle ABC is congruent to triangle DEF in that order. Name the side corresponding to AC.','DF.',['A corresponds to D and C to F.','Therefore AC corresponds to DF.']),
 q('Using that congruence, angle B = 68°. Find angle E.','68°.',['B corresponds to E.','Corresponding angles of congruent triangles are congruent.']),
 q('Using that congruence, AB = 3x + 1 and DE = 16. Find x.','x = 5.',['AB = DE by corresponding parts.','3x + 1 = 16, so x = 5.']),
 q('AB = DE, BC = EF and angle B = angle E. State a congruence criterion.','SAS.',['B and E are the included angles.','Two sides and the included angle match.']),
 q('Why can “corresponding parts are congruent” not establish the initial triangle congruence?','It requires triangle congruence to have been established first.',['First apply a valid congruence criterion.','Then use corresponding parts to reach the new conclusion.']),
 q('In isosceles triangle ABC, AB = AC. M is the midpoint of BC. Explain why triangles ABM and ACM are congruent.','SSS.',['AB = AC; BM = CM by the midpoint definition.','AM is common to both triangles.']),
 q('Using the preceding result, explain why AM is perpendicular to BC.','The equal adjacent angles AMB and AMC each equal 90°.',['Corresponding angles at M are equal.','They form a straight angle, so each is half of 180°.'],3),
 q('Two right triangles share hypotenuse AC and have one other corresponding leg equal. Which criterion proves congruence?','HL (hypotenuse–leg).',['Both are right triangles.','Their hypotenuses and one pair of legs are congruent.'])],tool='formal-geometric-proof',refs='HSG.CO.C.10')
gen(2,'Triangle Angles and Isosceles Triangles','missing-angles',[[1,'triangle_angles'],[1,'triangle_angles'],[3,'algebra_triangle'],[3,'algebra_triangle']],'HSG.CO.C.10')
add(2,'Triangle Midsegments, Medians and Centers',[
 q('D and E are midpoints of AB and AC in triangle ABC. BC = 18. Find DE.','9.',['The segment joining midpoints is parallel to the third side.','Its length is half of BC: 18 ÷ 2 = 9.']),
 q('In that configuration, DE = 3x + 1 and BC = 26. Find x.','x = 4.',['DE = 26/2 = 13.','3x + 1 = 13, so x = 4.']),
 q('A median AM is 15 units long. G is the centroid. Find AG and GM.','AG = 10; GM = 5.',['The centroid divides a median in the ratio 2:1 from the vertex.','One third is 5; two thirds is 10.']),
 q('G is the centroid and AG = 12 on median AM. Find AM.','18.',['AG is two thirds of AM.','AM = 12 × 3/2 = 18.']),
 q('Which triangle center is equidistant from the three vertices?','The circumcenter.',['It lies on the perpendicular bisectors of the sides.','Points on each perpendicular bisector are equidistant from its endpoints.']),
 q('Which triangle center is equidistant from the three sides?','The incenter.',['It is the intersection of the internal angle bisectors.','Its perpendicular distances to the sides are equal.']),
 q('Locate the circumcenter of a right triangle.','At the midpoint of the hypotenuse.',['A right triangle is inscribed in a circle with its hypotenuse as diameter.','The circle center is the diameter midpoint.']),
 q('A student says every median is an angle bisector. Give a counterexample or explain the error.','False for a general scalene triangle.',['A median is defined by the opposite side’s midpoint.','That condition does not force the vertex angle to be bisected.'])],tool='formal-geometric-proof',refs='HSG.CO.C.10; HSG.C.A.3')
add(2,'Triangle Inequalities and Side–Angle Relationships',[
 q('Can lengths 4, 7 and 12 form a triangle? Explain.','No.',['The sum of the two shorter sides is 11.','Since 11 < 12, the triangle inequality fails.']),
 q('Can lengths 5, 7 and 11 form a triangle?','Yes.',['5 + 7 = 12 > 11.','The other two pairwise sums also exceed the third side.']),
 q('Two sides are 6 and 10. Give the possible range of the third side x.','4 < x < 16.',['The third side exceeds the difference and is less than the sum.','|10 − 6| < x < 10 + 6.']),
 q('How many integer lengths can that third side have?','11.',['Allowed integers are 5 through 15.','15 − 5 + 1 = 11.']),
 q('In triangle ABC, angle A = 38°, B = 67° and C = 75°. Name the longest side.','AB.',['The longest side lies opposite the largest angle.','Angle C is largest, and AB is opposite C.']),
 q('In triangle ABC, AB = 8, BC = 5 and CA = 7. Name the smallest angle.','Angle A.',['The smallest angle lies opposite the shortest side.','BC = 5 is shortest and is opposite A.']),
 q('Can a nondegenerate triangle have side lengths 3, 4 and 7?','No.',['3 + 4 = 7 gives a straight segment.','A genuine triangle requires a strict inequality.']),
 q('Two triangles have pairs of sides 5 and 8. Their included angles are 40° and 70°. Which has the longer third side?','The triangle with included angle 70°.',['With the two sides fixed, a larger included angle gives a longer opposite side.','Apply the hinge theorem.'])],tool='formal-geometric-proof',refs='HSG.CO.C.10; extension triangle reasoning')
reuse(2,'Quadrilateral Properties and Symmetry','G04','polygons-angles',refs='HSG.CO.A.3; HSG.CO.C.11')
add(2,'Coordinate Proofs for Quadrilaterals',[
 q('A(0,0), B(6,0), C(8,4), D(2,4). Prove ABCD is a parallelogram.','Both pairs of opposite sides are parallel.',['AB and CD are horizontal.','BC and AD both have slope 4/2 = 2.'],3),
 q('For that quadrilateral, show that the diagonals bisect each other.','Both diagonal midpoints are (4,2).',['Midpoint of AC is ((0+8)/2,(0+4)/2).','Midpoint of BD is ((6+2)/2,(0+4)/2).']),
 q('A(0,0), B(4,0), C(4,3), D(0,3). Show ABCD is a rectangle.','Opposite sides are parallel and adjacent sides are perpendicular.',['AB and CD are horizontal; BC and AD are vertical.','Horizontal and vertical lines meet at right angles.']),
 q('For that rectangle, compare the diagonal lengths.','AC = BD = 5.',['Each diagonal has horizontal change 4 and vertical change 3.','Use √(4² + 3²) = 5.']),
 q('A(0,2), B(2,0), C(0,−2), D(−2,0). Show all sides have the same length.','Every side is √8 = 2√2.',['Each side has coordinate changes of magnitude 2 and 2.','Distance = √(2² + 2²).']),
 q('For that quadrilateral, show that adjacent sides are perpendicular.','The adjacent slopes are −1 and 1.',['Slope AB = −1 and slope BC = 1.','Their product is −1, so the lines are perpendicular.']),
 q('What does the preceding pair of results establish about ABCD?','It is a square.',['All four sides have equal length.','It also has a right angle, so it is a square.']),
 q('A student proves that the diagonals of a quadrilateral are equal and concludes it is a rectangle. Explain why this is insufficient.','Other quadrilaterals, including an isosceles trapezoid, can have equal diagonals.',['Equal diagonals alone do not establish a parallelogram.','Additional properties must be proved.'])],tool='midpoint-length-lines',refs='HSG.GPE.B.4–5')
gen(3,'Dilations and Scale Factors','transformations',[[2,'enlargement_positive'],[2,'enlargement_fractional'],[4,'negative_enlargement'],[3,'describe_enlargement']],'HSG.SRT.A.1–2')
add(3,'Triangle Similarity: AA, SAS and SSS',[
 q('Triangles have angles (48°,67°,65°) and (67°,65°,48°). Are they similar? State why.','Yes, by AA similarity.',['Two corresponding angles are equal.','The third angles are consequently equal as well.']),
 q('Triangles have corresponding side lengths (3,4,5) and (9,12,15). Give a similarity criterion and scale factor.','SSS similarity; scale factor 3.',['9/3 = 12/4 = 15/5 = 3.','All corresponding sides are proportional.']),
 q('Two sides of one triangle are 4 and 6, with included angle 50°. Corresponding sides of another are 10 and 15 with included angle 50°. Are they similar?','Yes, by SAS similarity.',['10/4 = 15/6 = 2.5.','The included angles are equal.']),
 q('Sides are (4,6,8) and (6,9,13). Are these triangles similar?','No.',['6/4 = 9/6 = 1.5.','But 13/8 is not 1.5.']),
 q('Triangle ABC is similar to DEF in that order. AB = 5, DE = 15 and BC = 7. Find EF.','21.',['Scale factor from ABC to DEF is 15/5 = 3.','EF corresponds to BC, so EF = 7 × 3.']),
 q('Why does one equal angle alone not prove triangle similarity?','Many triangles share one angle but have different remaining angles.',['AA requires two corresponding angle equalities.','One angle does not determine the triangle’s shape.']),
 q('A line DE parallel to BC joins AB to AC. Explain why triangle ADE is similar to ABC.','AA similarity.',['The angle at A is common.','A second pair is equal by corresponding angles on parallel lines.']),
 q('For that configuration, AD = 4, AB = 10 and AE = 6. Find AC.','15.',['AD/AB = AE/AC.','4/10 = 6/AC, so AC = 6 × 10/4.'])],tool='scale-drawing-similar-shapes',refs='HSG.SRT.A.3; HSG.SRT.B.4–5')
reuse(3,'Similar Figures: Length, Area and Volume','G29','scale-drawing-similar-shapes',refs='HSG.SRT.B.5; HSG.GMD.A.3')
gen(3,'Pythagorean Theorem and Its Converse','pythagoras-theorem',[[1,'hypotenuse_basic'],[1,'short_side_basic'],[2,'exact_surd_hypotenuse'],[2,'decimal_units']],'HSG.SRT.B.4; HSG.GPE.B.7')
add(3,'Special Right Triangles',[
 q('A 45°–45°–90° triangle has leg 6. Find its hypotenuse.','6√2.',['The legs are equal.','Pythagoras gives c² = 6² + 6² = 72.']),
 q('A 45°–45°–90° triangle has hypotenuse 10√2. Find each leg.','10.',['The hypotenuse is a leg multiplied by √2.','Divide 10√2 by √2.']),
 q('A 30°–60°–90° triangle has shorter leg 5. Find its other two sides.','Longer leg 5√3; hypotenuse 10.',['The side ratio is 1:√3:2.','Multiply each ratio by 5.']),
 q('In a 30°–60°–90° triangle, the hypotenuse is 18. Find both legs.','Shorter leg 9; longer leg 9√3.',['The shorter leg is half the hypotenuse.','Multiply the shorter leg by √3 for the longer leg.']),
 q('An equilateral triangle has side 12. Find its altitude.','6√3.',['The altitude bisects the base into two lengths of 6.','Use a 30°–60°–90° triangle with hypotenuse 12.']),
 q('Find the area of that equilateral triangle.','36√3 square units.',['Area = (1/2) × base × height.','(1/2) × 12 × 6√3 = 36√3.']),
 q('A square has diagonal 14. Find its side length exactly.','7√2.',['The diagonal is side × √2.','14/√2 = 7√2.']),
 q('A student says the side opposite 60° is half the hypotenuse. Correct the statement.','The side opposite 30° is half the hypotenuse.',['The longer leg is opposite 60°.','It is √3/2 times the hypotenuse.'])],tool='trigonometric-ratios',refs='HSG.SRT.C.6–8')
gen(3,'Right-Triangle Trigonometry','trigonometric-ratios',[[2,'sine_cosine_sides'],[2,'tangent_sides'],[3,'inverse_sin_cos'],[3,'inverse_tan']],'HSG.SRT.C.6–8')
gen(4,'Circle Angles and Tangents','circle-theorems',[[1,'centre_circumference'],[1,'semicircle_angle'],[1,'cyclic_quadrilateral'],[1,'tangent_radius']],'HSG.C.A.2–3')
add(4,'Chords, Secants and Tangent Segments',[
 q('Two chords intersect inside a circle. Their segment lengths are 3 and 8 on one chord, and 4 and x on the other. Find x.','6.',['Products of intersecting-chord segments are equal.','3 × 8 = 4x, so x = 6.']),
 q('Two secants share an external point. One has external segment 4 and whole length 15. The other has external segment 5 and whole length x. Find x.','12.',['External × whole is equal for both secants.','4 × 15 = 5x, so x = 12.']),
 q('A tangent of length t and a secant share an external point. The secant has external segment 4 and whole length 16. Find t.','8.',['Tangent² = external × whole.','t² = 4 × 16 = 64, so t = 8.']),
 q('Two tangents from P touch a circle at A and B. PA = 3x + 2 and PB = 20. Find x.','6.',['Tangent segments from the same external point are equal.','3x + 2 = 20, so x = 6.']),
 q('A chord is 16 units long and its distance from the center is 6. Find the circle’s radius.','10.',['A perpendicular from the center bisects the chord.','r² = 8² + 6² = 100.']),
 q('Two equal chords lie in the same circle. Compare their distances from the center.','Their distances are equal.',['Equal chords subtend congruent central triangles.','The perpendicular distances from the center are equal.']),
 q('Why is a whole secant length not the same as its inside segment?','Whole length includes the external segment and the segment inside the circle.',['Add the two segments before applying the external × whole theorem.','Do not multiply the external segment by the inside segment alone.']),
 q('A tangent has length 12. A secant from the same external point has external length 8. Find the whole and inside secant lengths.','Whole 18; inside 10.',['12² = 8 × whole, so whole = 18.','Inside = 18 − 8 = 10.'],3)],tool='circle-theorems',refs='HSG.C.A.2; chord/secant extension')
reuse(4,'Arc Length and Sector Area','G12','sectors-arc-length',refs='HSG.C.B.5')
reuse(4,'Equations of Circles','G01','equation-of-a-circle',bank='pre',refs='HSG.GPE.A.1')
reuse(4,'Distance, Midpoints and Partitioning Segments','A12','midpoint-length-lines',refs='HSG.GPE.B.6–7')
reuse(5,'Area of Triangles and Quadrilaterals','G09','area-triangles',refs='HSG.GPE.B.7')
gen(5,'Compound Area and Perimeter','area-rectangles',[[2,'compound_area'],[2,'compound_missing'],[2,'compound_context'],[3,'algebra_compound']],'HSG.MG.A.1–3')
gen(5,'Surface Area of Prisms','volume-surface-area-prisms',[[2,'cuboid_surface_area'],[2,'tri_prism_surface_area'],[3,'reverse_surface_area'],[2,'cuboid_surface_area']],'HSG.MG.A.1; HSG.GMD.B.4')
gen(5,'Volume of Prisms','volume-surface-area-prisms',[[1,'cuboid_volume'],[1,'tri_prism_volume'],[3,'reverse_volume'],[1,'tri_prism_volume']],'HSG.GMD.A.3')
reuse(5,'Cylinders, Cones, Pyramids and Spheres','G16','pyramids-spheres-volume-surface-area',refs='HSG.GMD.A.1–3')
reuse(5,'Cross Sections, Nets and Spatial Reasoning','G17','volume-surface-area-prisms',refs='HSG.GMD.B.4')
add(5,'Geometry in Design and Density',[
 q('A rectangular park measures 80 m by 50 m. There are 120 trees. Find the average trees per 1000 m².','30 trees per 1000 m².',['Area = 80 × 50 = 4000 m².','120 ÷ 4 = 30 for each 1000 m².']),
 q('A metal block has mass 540 g and volume 200 cm³. Find its density.','2.7 g/cm³.',['Density = mass ÷ volume.','540 ÷ 200 = 2.7.']),
 q('A material has density 1.2 g/cm³. Find the mass of a 5 by 4 by 3 cm block.','72 g.',['Volume = 5 × 4 × 3 = 60 cm³.','Mass = density × volume = 1.2 × 60.']),
 q('A cylindrical tank has radius 2 m and height 3 m. Find capacity in cubic meters, in terms of π.','12π m³.',['Volume = πr²h.','π × 2² × 3 = 12π.']),
 q('A 4 m by 3 m floor is tiled with 0.5 m square tiles. Find the number of tiles, ignoring waste.','48.',['Floor area = 12 m²; each tile covers 0.25 m².','12 ÷ 0.25 = 48.']),
 q('A fence encloses a rectangle with perimeter 40 m. Compare areas when the length is 12 m and when it is 10 m.','96 m² and 100 m² respectively.',['The corresponding widths are 8 m and 10 m.','12 × 8 = 96; 10 × 10 = 100.'],3),
 q('A map uses 1 cm for 20 m. A rectangular plot measures 3 cm by 2 cm on the map. Find its actual area.','2400 m².',['Actual lengths are 60 m and 40 m.','Area = 60 × 40 = 2400 m².']),
 q('A scale model has length factor 1/10. A student says its volume is 1/10 of the full-size volume. Correct the claim.','Its volume is 1/1000 of the full-size volume.',['Volume scales by the cube of the length factor.','(1/10)³ = 1/1000.'])],tool='scale-drawing-similar-shapes',refs='HSG.MG.A.1–3')
reuse(6,'Non-Right Triangles: Sine and Cosine Laws','G25','sine-cosine-rule',refs='HSG.SRT.D.9–11 (+)',extension=True)
reuse(6,'Parabolas: Focus and Directrix','G02','conic-sections-explorer',bank='pre',refs='HSG.GPE.A.2; course-dependent placement',extension=True)
add(6,'Inscribed and Circumscribed Circles',[
 q('Which construction finds the center of a circle through a triangle’s three vertices?','Intersect two perpendicular bisectors of its sides.',['Each perpendicular bisector gives points equidistant from two vertices.','Their intersection is equidistant from all three.']),
 q('After locating that center O, how do you draw the circumcircle?','Use the distance from O to any vertex as radius.',['The three vertex distances are equal.','Draw the circle centered at O through one vertex.']),
 q('Which construction finds the center of a triangle’s inscribed circle?','Intersect two internal angle bisectors.',['Points on an angle bisector are equidistant from its two sides.','The intersection is the incenter.']),
 q('How do you find the incircle’s radius once its center is known?','Construct a perpendicular from the incenter to a side.',['The radius meets the tangent side at 90°.','Use that perpendicular distance as radius.']),
 q('A right triangle has legs 6 and 8. Find its circumradius.','5.',['The hypotenuse is √(36 + 64) = 10.','The circumradius is half the hypotenuse.']),
 q('The same triangle has area 24 and semiperimeter 12. Use area = radius × semiperimeter to find its inradius.','2.',['24 = 12r.','Divide by 12.']),
 q('How many equal sectors are needed to construct a regular hexagon in a circle?','Six 60° sectors.',['A full turn is 360°.','360° ÷ 6 = 60°.']),
 q('Explain why a quadrilateral inscribed in a circle has supplementary opposite angles.','The intercepted arcs of opposite angles sum to 360°, so the angles sum to 180°.',['Each inscribed angle equals half its intercepted arc.','Half of 360° is 180°.'],3)],tool='loci-constructions',refs='HSG.C.A.3; HSG.CO.D.13',extension=True)
# Optional probability topics often accompany Geometry, but are not claimed as HSG standards.
p=add(6,'Conditional Probability and Independence',[
 q('Use the table. Find the probability that a randomly selected student is in the club.','9/20.',['There are 18 club members among 40 students.','18/40 simplifies to 9/20.']),
 q('Find the probability that a student travels by bus.','1/2.',['The bus row total is 20.','20/40 = 1/2.']),
 q('Find P(club member | bus).','3/5.',['Restrict the sample space to the 20 bus travelers.','12 of these are club members, so 12/20 = 3/5.']),
 q('Find P(bus | club member).','2/3.',['Restrict the sample space to the 18 club members.','12 travel by bus, so 12/18 = 2/3.']),
 q('Are bus travel and club membership independent? Explain.','No.',['P(club | bus) = 3/5.','This is not equal to P(club) = 9/20.']),
 q('Find P(bus and club member).','3/10.',['The intersection contains 12 students.','12/40 = 3/10.']),
 q('Two students are selected independently with replacement. Find the probability both travel by bus.','1/4.',['Each bus probability is 1/2.','Multiply: (1/2)(1/2) = 1/4.']),
 q('Two different students are selected without replacement. Find the probability both belong to the club.','51/260.',['The first probability is 18/40.','The second, given the first is a club member, is 17/39.','Their product is 306/1560 = 51/260.'],3)],tool='tree-diagrams-conditional-probability',refs='HSS.CP; optional course unit',extension=True)
p['stimulus']='<p>Forty students: travel method and club membership.</p><table><tr><td></td><td>Club</td><td>Not club</td><td>Total</td></tr><tr><td>Bus</td><td>12</td><td>8</td><td>20</td></tr><tr><td>Walk</td><td>6</td><td>14</td><td>20</td></tr><tr><td>Total</td><td>18</td><td>22</td><td>40</td></tr></table>'
reuse(6,'Sample Spaces and Compound Probability','P03','tree-diagrams-conditional-probability',refs='HSS.CP; optional course unit',extension=True)
reuse(6,'Counting, Permutations and Combinations','Q05','',bank='pre',refs='HSS.CP.B.9 (+); optional course unit',extension=True)

def american(s):
 return s.replace('trapezia','trapezoids').replace('trapezium','trapezoid').replace('centre','center').replace('Centre','Center').replace('anticlockwise','counterclockwise').replace('enlargement','dilation').replace('Enlargement','Dilation').replace('maths','math').replace('metres','meters')
def map_text(v):
 if isinstance(v,str):return american(v)
 if isinstance(v,list):return [map_text(x) for x in v]
 if isinstance(v,dict):return {k:(v if k in ['sourceTool','tools','selection','provenance'] else map_text(v)) for k,v in v.items()}
 return v
for p in packs:
 # Preserve source slugs; localize only prose.
 for key in ['title','instructions','stimulus','questions']:p[key]=map_text(p[key])
 for i,v in enumerate(p['questions'],1):v['number']=i
sources=[{'title':'Common Core high-school Geometry: scope reference','url':'https://www.thecorestandards.org/Math/Content/HSG/','use':'Topic scope only. Questions and diagrams are original Kaizen content; no official endorsement or full state-by-state alignment is claimed.'}]
sources.append({'title':'Common Core conditional probability: optional course topics','url':'https://www.thecorestandards.org/Math/Content/HSS/CP/','use':'Optional probability scope only; not part of every Geometry course.'})
assert len(packs)==40,len(packs)
(D/'library.json').write_text(json.dumps({'qualification':'U.S. High-School Geometry','sources':sources,'packs':packs},indent=2,ensure_ascii=False)+'\n')
print('Authored',len(packs),'topic plans; generator sheets are filled by export.cjs.')
