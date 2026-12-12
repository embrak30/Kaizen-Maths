"""Thirty original, multi-step angle chases. No random number substitution.
Run with reportlab, pillow and pypdf. Geometry and all displayed angle values
are checked against exact constructions before PDF creation.
"""
from pathlib import Path
import math,json,hashlib,zipfile
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor,white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader
OUT=Path(__file__).resolve().parents[2]/"output/pdf/angle-challenge-cards"
(OUT/"source").mkdir(parents=True,exist_ok=True)
F=Path('/System/Library/Fonts/Supplemental')
for name,file in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,str(F/file)))
INK=HexColor('#1c2939');ACC=HexColor('#7350aa');TEAL=HexColor('#246d73');GREY=HexColor('#596475');PALE=HexColor('#dfe5eb')
P=[]
def vec(a,b):return(b[0]-a[0],b[1]-a[1])
def length(v):return math.hypot(*v)
def plus(a,b):return(a[0]+b[0],a[1]+b[1])
def mul(v,k):return(v[0]*k,v[1]*k)
def polar(deg,r=100,o=(0,0)):return plus(o,(r*math.cos(math.radians(deg)),r*math.sin(math.radians(deg))))
def intersect(a,b,c,d):
 u=vec(a,b);v=vec(c,d);q=vec(a,c);det=u[0]*v[1]-u[1]*v[0];assert abs(det)>1e-9
 t=(q[0]*v[1]-q[1]*v[0])/det;return plus(a,mul(u,t))
def tri(A,B,L=200):
 a=(0,0);b=(L,0);c=intersect(a,polar(A,1,a),b,polar(180-B,1,b));return dict(A=a,B=b,C=c)
def angle(a,o,b):
 u=vec(o,a);v=vec(o,b);return math.degrees(math.acos(max(-1,min(1,(u[0]*v[0]+u[1]*v[1])/(length(u)*length(v))))))
def bisector(a,o,b):
 u=vec(o,a);v=vec(o,b);return plus(o,plus(mul(u,1/length(u)),mul(v,1/length(v))))
def on_line(p,a,b):return abs(vec(a,b)[0]*vec(a,p)[1]-vec(a,b)[1]*vec(a,p)[0])<1e-7
class Problem:
 def __init__(self,title,points,edges,prompt,answer,steps,marks=4,rotate=0):
  self.id=len(P)+1;self.title=title;self.points=points;self.edges=[tuple(e) for e in edges.split()];self.prompt=prompt;self.answer=answer;self.steps=steps;self.marks=marks;self.rotate=rotate;self.arcs=[];self.ticks=[];self.parallels=[];self.circles=[];self.collinear=[];self.offsets={};P.append(self)
 def arc(self,a,o,b,label,value=None,reflex=False):
  measured=angle(self.points[a],self.points[o],self.points[b]);measured=360-measured if reflex else measured
  if value is not None:assert abs(measured-value)<1e-6,(self.id,a+o+b,measured,value)
  self.arcs.append(dict(a=a,o=o,b=b,label=label,value=round(measured,8),reflex=reflex));return self
 def tick(self,*edges):
  vals=[length(vec(self.points[e[0]],self.points[e[1]])) for e in edges];assert max(vals)-min(vals)<1e-6,(self.id,edges,vals)
  self.ticks.append(edges);return self
 def parallel(self,*edges):
  vs=[vec(self.points[e[0]],self.points[e[1]]) for e in edges];assert all(abs(vs[0][0]*v[1]-vs[0][1]*v[0])<1e-6 for v in vs)
  self.parallels.append(edges);return self
 def circle(self,centre,*names):
  rs=[length(vec(self.points[centre],self.points[n])) for n in names];assert max(rs)-min(rs)<1e-6
  self.circles.append((centre,rs[0]));return self
 def straight(self,*names):
  assert all(on_line(self.points[n],self.points[names[0]],self.points[names[1]]) for n in names[2:]);self.collinear.append(names);return self
# 01: two linked isosceles triangles, not one isolated missing angle.
p=Problem('Two isosceles triangles',dict(A=(-150,0),O=(0,0),B=(150,0),C=polar(134,150)),'AO OB AC OC BC','A, O and B lie on a straight line. OA = OB = OC. Find angle OCB, marked x. Give reasons.',{'x':23},['OA = OC, so angle ACO = angle CAO = 67° (isosceles triangle).','Angle AOC = 180 - 67 - 67 = 46° (triangle sum).','Angle COB = 180 - 46 = 134° (straight line AOB).','OC = OB, so x = (180 - 134) ÷ 2 = 23°.'])
p.arc('C','A','O','67°',67).arc('O','C','B','x°',23).tick('OA','OB','OC').straight('A','O','B')
# 02: an exterior angle, equal base angles, then an apex split.
v=tri(60,60);v['E']=(-65,0);v['D']=intersect(v['C'],polar(264,1,v['C']),v['A'],v['B'])
p=Problem('An exterior angle and a split',v,'EA AB AC BC CD','E, A and B are collinear; D lies on AB. AC = BC and angle ACD = 24°. Find angle DCB, marked x.',{'x':36},['Angle CAB = 180 - 120 = 60° (straight line EAB).','AC = BC, so angle ABC = 60° (equal base angles).','Angle ACB = 180 - 60 - 60 = 60° (triangle sum).','x = 60 - 24 = 36° (the apex angle is split by CD).'])
p.arc('E','A','C','120°',120).arc('D','C','B','x°',36).tick('AC','BC').straight('E','A','B').straight('A','D','B')
# 03: two different sets of equal sides share a cevian.
v=dict(A=(0,0),B=(200,0),C=polar(100,200,(200,0)));v['D']=polar(50,200/(2*math.cos(math.radians(50))))
p=Problem('Nested equal-side triangles',v,'AB BC CA BD','D lies on AC. AB = BC and AD = BD. Find angle DBC, marked x.',{'x':30},['AB = BC, so angle BCA = angle BAC = 50°.','Angle ABC = 180 - 50 - 50 = 80° (triangle sum).','AD = BD, so angle ABD = angle BAD = 50°.','x = 80 - 50 = 30° (angle ABC is split by BD).'],rotate=-9)
p.arc('B','A','C','50°',50).arc('D','B','C','x°',30).tick('AB','BC').tick('AD','BD').straight('A','D','C')
# 04: independent altitude and angle-bisector information.
v=tri(64,42);u=vec(v['B'],v['C']);v['H']=plus(v['B'],mul(u,-sum(a*b for a,b in zip(v['B'],u))/sum(a*a for a in u)));v['D']=intersect(v['A'],polar(32),v['B'],v['C'])
p=Problem('An altitude meets a bisector',v,'AB BC CA AH AD','H and D lie on BC. AH is perpendicular to BC. AD bisects angle BAC. Find angle HAD, marked x.',{'x':16},['Angle BAH = 180 - 90 - 42 = 48° (right triangle ABH).','AD bisects the 64° angle BAC, so angle BAD = 32°.','x = angle BAH - angle BAD = 48 - 32 = 16°.'],marks=4)
p.arc('H','A','D','x°',16).arc('B','A','C','64°',64).arc('A','B','C','42°',42).arc('A','H','B',None,90).straight('B','H','C').straight('B','D','C')
# A short leader keeps the narrow 16° target clear of the two rays.
# 05: an incenter chase does not require finding B and C separately.
v=tri(54,66);a=length(vec(v['B'],v['C']));b=length(vec(v['A'],v['C']));c=length(vec(v['A'],v['B']));v['I']=mul(plus(plus(mul(v['A'],a),mul(v['B'],b)),mul(v['C'],c)),1/(a+b+c))
p=Problem('Two internal angle bisectors',v,'AB BC CA BI CI','BI and CI bisect angles ABC and ACB. Find angle BIC, marked x. Do not measure the diagram.',{'x':117},['Angles ABC + ACB = 180 - 54 = 126°.','Bisecting both gives angle IBC + ICB = 126 ÷ 2 = 63°.','In triangle BIC, x = 180 - 63 = 117°.'],marks=4)
p.arc('B','A','C','54°',54).arc('B','I','C','x°',117)
# 06: exterior bisectors, with the exterior lines explicitly drawn.
v=tri(46,62);a=length(vec(v['B'],v['C']));b=length(vec(v['A'],v['C']));c=200;v['J']=mul(plus(plus(mul(v['A'],-a),mul(v['B'],b)),mul(v['C'],c)),1/(-a+b+c));v['E']=plus(v['B'],(60,0));v['F']=plus(v['C'],mul(vec(v['A'],v['C']),.35))
p=Problem('Two exterior angle bisectors',v,'AB BC CA BE CF BJ CJ','AB is extended to E and AC to F. BJ bisects angle CBE; CJ bisects angle BCF. Find angle BJC, marked x.',{'x':67},['Angles ABC + ACB = 180 - 46 = 134°.','Their adjacent exterior angles sum to 360 - 134 = 226°.','BJ and CJ halve those exterior angles, so angles JBC + BCJ = 113°.','In triangle BJC, x = 180 - 113 = 67°.'],marks=5)
p.arc('B','A','C','46°',46).arc('B','J','C','x°',67).straight('A','B','E').straight('A','C','F')
# 07: linked triangles across an intersection.
v=dict(O=(0,0),A=polar(151,150),B=polar(209,150*math.sin(math.radians(47))/math.sin(math.radians(75))),C=polar(29,160),D=polar(331,160*math.sin(math.radians(63))/math.sin(math.radians(59))))
p=Problem('The crossing-triangle chase',v,'AD BC AB CD','A, O, D are collinear, as are B, O, C. Find angle CDO, marked x. State the fact used at O.',{'x':59},['In triangle AOB, angle AOB = 180 - 47 - 75 = 58°.','Angle COD = 58° because vertically opposite angles are equal.','In triangle COD, x = 180 - 58 - 63 = 59°.'],marks=4)
p.arc('O','A','B','47°',47).arc('A','B','O','75°',75).arc('O','C','D','63°',63).arc('C','D','O','x°',59).straight('A','O','D').straight('B','O','C')
# 08: rectangle properties plus a triangle angle sum.
h=200*math.tan(math.radians(28));v=dict(A=(0,0),B=(200,0),C=(200,h),D=(0,h),O=(100,h/2))
p=Problem('Diagonals inside a rectangle',v,'AB BC CD DA AC BD','ABCD is a rectangle. Its diagonals meet at O. Find angle AOB, marked x. Justify any equal lengths used.',{'x':124},['A rectangle has equal diagonals, and they bisect each other.','Therefore OA = OB, so triangle AOB is isosceles.','Angle OBA = angle OAB = 28°.','x = 180 - 28 - 28 = 124° (triangle sum).'])
p.arc('O','A','B','28°',28).arc('A','O','B','x°',124).arc('A','D','C',None,90)
# 09: diagonals bisect rhombus angles, then adjacent-angle supplementary relation.
v=dict(A=(0,0),B=(160,0),D=polar(70,160));v['C']=plus(v['B'],v['D']);v['O']=mul(v['C'],.5)
p=Problem('A rhombus with both diagonals',v,'AB BC CD DA AC BD','ABCD is a rhombus. Find angle ABD, marked x. Explain how the diagonal properties are used.',{'x':55},['AC bisects angle DAB in a rhombus.','Angle DAB = 2 × 35 = 70°.','Angle ABC = 180 - 70 = 110° (adjacent parallelogram angles).','BD bisects angle ABC, so x = 110 ÷ 2 = 55°.'])
p.arc('B','A','C','35°',35).arc('A','B','D','x°',55)
# 10: two distinct isosceles triangles in a kite.
v=dict(A=(0,100/math.tan(math.radians(38))),B=(-100,0),C=(0,-100/math.tan(math.radians(56))),D=(100,0))
p=Problem('Two halves of a kite',v,'AB BC CD DA BD','AB = AD and CB = CD. Find the whole angle ABC, marked x. The diagonal BD divides the kite.',{'x':86},['In isosceles triangle ABD, angle ABD = (180 - 76) ÷ 2 = 52°.','In isosceles triangle CBD, angle DBC = (180 - 112) ÷ 2 = 34°.','The whole angle ABC is the sum: x = 52 + 34 = 86°.'])
p.arc('A','B','C','x°',86).arc('B','A','D','76°',76).arc('B','C','D','112°',112).tick('AB','AD').tick('CB','CD')
# 11: a trapezium's parallel sides connect to equal sides in a smaller triangle.
v=dict(A=(0,0),B=(280,0),D=polar(72,150));v['C']=plus(v['D'],(150,0))
p=Problem('A diagonal inside a trapezium',v,'AB BC CD DA AC','AB is parallel to DC and AD = DC. Find angle BAC, marked x. Give a reason at each stage.',{'x':36},['Angle ADC = 180 - 72 = 108° (co-interior angles on AD).','AD = DC, so triangle ADC has equal base angles at A and C.','Angle DAC = (180 - 108) ÷ 2 = 36°.','x = angle DAB - angle DAC = 72 - 36 = 36°.'])
p.arc('B','A','C','x°',36).arc('D','A','B','72°',72).tick('AD','DC').parallel('AB','DC')
# 12: a parallelogram, a split corner and a separate bisector.
v=dict(A=(0,0),D=polar(70,100));v['C']=(v['D'][1]/math.tan(math.radians(20)),v['D'][1]);v['B']=vec(v['D'],v['C']);v['E']=intersect(v['B'],polar(125,1,v['B']),v['D'],v['C'])
p=Problem('A bisector in a parallelogram',v,'AB BC CD DA AC BE','ABCD is a parallelogram. BE bisects angle ABC and E lies on DC. Find angle DEB, marked x.',{'x':125},['Angle DAB = 50 + 20 = 70°.','Angle ABC = 180 - 70 = 110° (co-interior angles).','BE bisects ABC, so angle ABE = 110 ÷ 2 = 55°.','DE is parallel to AB. The co-interior angles DEB and ABE sum to 180°.','x = 180 - 55 = 125°.'],marks=5)
p.arc('D','A','C','50°',50).arc('C','A','B','20°',20).arc('D','E','B','x°',125).parallel('AB','DC').parallel('AD','BC').straight('D','E','C')
# 13: a construction line is needed for the cleanest proof.
v=dict(M=(0,0),A=polar(145,160));yy=v['A'][1];v['B']=(-yy,-yy);v['P']=plus(v['A'],(250,0));v['Q']=plus(v['B'],(250,0))
p=Problem('A zigzag between parallel lines',v,'AP BQ AM MB','AP is parallel to BQ. Find angle AMB, marked x. You may add a useful construction line.',{'x':80},['Draw a line through M parallel to AP and BQ.','The upper part of angle AMB equals 35° (alternate interior angles).','The lower part equals 45° (alternate interior angles).','x = 35 + 45 = 80°.'])
p.arc('P','A','M','35°',35).arc('M','B','Q','45°',45).arc('A','M','B','x°',80).parallel('AP','BQ')
# 14: exterior-to-interior, corresponding, vertically opposite or triangle sum.
v=dict(A=(-100/math.tan(math.radians(37)),100),B=(100/math.tan(math.radians(58)),100),O=(0,0));v['D']=mul(v['A'],-1);v['E']=mul(v['B'],-1);v['P']=plus(v['A'],(-55,0));v['Q']=plus(v['E'],(260,0))
p=Problem('Two transversals between parallels',v,'PB EQ AD BE','PB is parallel to EQ. A, O, D and B, O, E are straight lines. Find angle AOB, marked x.',{'x':85},['Angle OAB = 180 - 143 = 37° (straight line PAB).','Angle ABO = 58° (alternate interior angles between PB and EQ).','In triangle AOB, x = 180 - 37 - 58 = 85°.'],marks=4)
p.arc('P','A','O','143°',143).arc('O','E','Q','58°',58).arc('A','O','B','x°',85).parallel('PB','EQ').straight('A','O','D').straight('B','O','E')
# 15: a scaled inner triangle and a bisector, with no equal-side shortcut.
v=tri(52,68);v['D']=plus(v['C'],mul(vec(v['C'],v['A']),.55));v['E']=plus(v['C'],mul(vec(v['C'],v['B']),.55));v['F']=intersect(v['C'],bisector(v['A'],v['C'],v['B']),v['D'],v['E'])
p=Problem('A triangle cut by a parallel',v,'AB BC CA DE CF','D lies on AC and E on BC, with DE parallel to AB. CF bisects angle ACB and meets DE at F. Find angle CFE, marked x.',{'x':82},['Angle ACB = 180 - 52 - 68 = 60°.','CF bisects ACB, so angle FCE = 30°.','Angle CEF = angle CBA = 68° (corresponding angles, DE parallel AB).','In triangle CEF, angle CFE = 180 - 30 - 68 = 82°.'])
p.arc('C','F','E','x°',82).arc('C','A','B','52°',52).arc('A','B','C','68°',68).parallel('AB','DE').straight('A','D','C').straight('B','E','C')
# Helpers for regular polygons and circle chords.
def regular(n,start=90):return {chr(65+i):polar(start+i*360/n) for i in range(n)}
def ring(names):return ' '.join(names[i]+names[(i+1)%len(names)] for i in range(len(names)))
# 16: the requested angle is explicitly reflex.
v=regular(5);a=v['A'];b=v['B'];u=vec(a,b);mid=mul(plus(a,b),.5);v['T']=plus(mid,mul((u[1],-u[0]),math.sqrt(3)/2))
p=Problem('A polygon and an attached triangle',v,ring('ABCDE')+' AT BT','ABCDE is a regular pentagon. ABT is equilateral and lies outside it. Find the reflex angle CBT, marked x.',{'x':192},['Each pentagon interior angle = (5 - 2) × 180 ÷ 5 = 108°.','Angle ABT = 60° because ABT is equilateral.','The remaining reflex angle at B completes a full turn.','x = 360 - 108 - 60 = 192°.'])
p.arc('C','B','T','x°',192,reflex=True)
# 17: a polygon angle, an isosceles subtriangle and the remaining sector.
v=regular(6,30)
p=Problem('A diagonal in a regular hexagon',v,ring('ABCDEF')+' AC','ABCDEF is a regular hexagon. Find angle CAF, marked x. Justify the angles in triangle ABC.',{'x':90},['Each hexagon interior angle = (6 - 2) × 180 ÷ 6 = 120°.','AB = BC, so triangle ABC is isosceles.','Angle BAC = (180 - 120) ÷ 2 = 30°.','x = angle BAF - angle BAC = 120 - 30 = 90°.'])
p.arc('C','A','F','x°',90)
# 18: fractional-degree result is exact, not rounded.
v=regular(8,22.5)
p=Problem('An octagon corner split by a diagonal',v,ring('ABCDEFGH')+' AC','ABCDEFGH is a regular octagon. Find angle CAH, marked x. Give your answer exactly.',{'x':112.5},['Each octagon interior angle = (8 - 2) × 180 ÷ 8 = 135°.','AB = BC, so angle BAC = (180 - 135) ÷ 2 = 22.5°.','x = angle BAH - angle BAC = 135 - 22.5 = 112.5°.'],marks=4)
p.arc('C','A','H','x°',112.5)
# 19: two different isosceles triangles in a pentagon star.
v=regular(5);v['P']=intersect(v['A'],v['C'],v['B'],v['D'])
p=Problem('Crossing diagonals in a pentagon',v,ring('ABCDE')+' AC BD','ABCDE is a regular pentagon. AC and BD meet at P. Find angle APB, marked x.',{'x':72},['Each pentagon interior angle is 108°.','AB = BC, so angle BAP = angle BAC = (180 - 108) ÷ 2 = 36°.','BC = CD, so angle CBD = (180 - 108) ÷ 2 = 36°.','Angle ABP = angle ABC - angle CBD = 108 - 36 = 72°.','In triangle ABP, x = 180 - 36 - 72 = 72°.'],marks=5)
p.arc('A','P','B','x°',72)
# 20: central angles and two different equal-radius triangles.
v=regular(10,10);v['O']=(0,0)
p=Problem('Radii and a decagon diagonal',v,ring('ABCDEFGHIJ')+' OA OB OC AC','ABCDEFGHIJ is a regular decagon with centre O. Find angle BAC, marked x, without using a protractor.',{'x':18},['Angle AOB = 360 ÷ 10 = 36°. OA = OB (radii).','In triangle AOB, angle BAO = (180 - 36) ÷ 2 = 72°.','Angle AOC = 2 × 36 = 72°. OA = OC (radii).','In triangle AOC, angle CAO = (180 - 72) ÷ 2 = 54°.','x = angle BAO - angle CAO = 72 - 54 = 18°.'],marks=5)
p.arc('B','A','C','x°',18)
# 21: opposite cyclic angles feed an isosceles triangle.
v={n:polar(d) for n,d in dict(A=154,B=270,C=26,D=90).items()};v['O']=(0,0)
p=Problem('Equal chords in a cyclic quadrilateral',v,'AB BC CD DA AC','A, B, C and D lie on a circle, and AB = BC. Find angle BAC, marked x.',{'x':58},['Opposite angles of a cyclic quadrilateral total 180°.','Angle ABC = 180 - 116 = 64°.','AB = BC, so triangle ABC has equal angles at A and C.','x = (180 - 64) ÷ 2 = 58°.'])
p.arc('A','D','C','116°',116).arc('B','A','C','x°',58).tick('AB','BC').circle('O','A','B','C','D')
# 22: tangent/chord theorem, followed by equal base angles.
v={n:polar(d) for n,d in dict(A=270,B=346,C=194).items()};v.update(O=(0,0),P=(-155,-100),Q=(155,-100))
p=Problem('A tangent and equal chords',v,'PQ AB BC CA','PQ is tangent to the circle at A and AB = AC. Find angle BAC, marked x.',{'x':104},['Angle ACB = 38° (alternate segment theorem, tangent AQ and chord AB).','AB = AC, so angle ABC = angle ACB = 38°.','In triangle ABC, x = 180 - 38 - 38 = 104°.'])
p.arc('Q','A','B','38°',38).arc('B','A','C','x°',104).tick('AB','AC').circle('O','A','B','C').straight('P','A','Q')
# 23: angle in a semicircle, triangle sum and exterior supplement.
v={n:polar(d) for n,d in dict(A=180,B=0,C=70).items()};v['O']=(0,0);v['E']=plus(v['B'],mul(vec(v['C'],v['B']),.42))
p=Problem('A semicircle with an extended chord',v,'AB BC CA BE','AB is a diameter. CB is extended through B to E. Find angle ABE, marked x.',{'x':125},['Angle ACB = 90° (angle in a semicircle).','Angle ABC = 180 - 90 - 35 = 55° (triangle sum).','BC and BE form a straight line, so x = 180 - 55 = 125°.'])
p.arc('C','A','B','35°',35).arc('A','B','E','x°',125).circle('O','A','B','C').straight('C','B','E')
# 24: two same-segment deductions before the final triangle sum.
v={n:polar(d) for n,d in dict(A=150,D=230,C=290,B=352).items()};v['O']=(0,0);v['P']=intersect(v['A'],v['C'],v['B'],v['D'])
p=Problem('Two chords crossing inside a circle',v,'AB BC CD DA AC BD','A, B, C and D lie on a circle. AC and BD meet at P. Find angle APB, marked x.',{'x':109},['Angle ABP = angle ABD = angle ACD = 40° (same segment, chord AD).','Angle BAP = angle BAC = angle BDC = 31° (same segment, chord BC).','In triangle ABP, x = 180 - 40 - 31 = 109°.'],marks=5)
p.arc('A','C','D','40°',40).arc('B','D','C','31°',31).arc('A','P','B','x°',109).circle('O','A','B','C','D')
# 25: a cyclic quadrilateral, an internal bisector and an inner triangle.
v={n:polar(d) for n,d in dict(A=140,D=292,C=348,B=40).items()};v['O']=(0,0);v['E']=intersect(v['D'],bisector(v['A'],v['D'],v['C']),v['A'],v['C'])
p=Problem('A bisector in a cyclic quadrilateral',v,'AB BC CD DA AC DE','A, B, C, D lie on a circle. DE bisects angle ADC and E lies on AC. Find angle DEC, marked x.',{'x':66},['Angle ADC = 180 - 104 = 76° (opposite cyclic angles).','Angle EDC = 76 ÷ 2 = 38° (DE is a bisector).','In triangle ADC, angle DCA = 180 - 76 - 28 = 76°.','E lies on AC, so angle DCE = 76°.','In triangle DEC, x = 180 - 38 - 76 = 66°.'],marks=5)
p.arc('A','B','C','104°',104).arc('D','A','C','28°',28).arc('D','E','C','x°',66).circle('O','A','B','C','D').straight('A','E','C')
# 26: radii -> centre angle -> circumference -> a second isosceles triangle.
v={n:polar(d) for n,d in dict(A=0,B=124,C=280).items()};v['O']=(0,0);v['D']=plus(v['C'],mul(vec(v['C'],v['B']),length(vec(v['C'],v['A']))/length(vec(v['C'],v['B']))))
p=Problem('A radius chase into equal sides',v,'AB BC CA OA OB AD','O is the centre and angle OAB = 28°. D lies on CB and CD = CA. Find angle CAD, marked x.',{'x':59},['OA = OB (radii), so angle OBA = angle OAB = 28°.','Angle AOB = 180 - 28 - 28 = 124°.','Angle ACB = 124 ÷ 2 = 62° (centre angle is twice the circumference angle).','D lies on CB, so angle ACD = 62°.','CA = CD, so x = (180 - 62) ÷ 2 = 59°.'],marks=5)
p.arc('C','A','D','x°',59).arc('O','A','B','28°',28).tick('CA','CD').circle('O','A','B','C').straight('C','D','B')
# 27: equation is only available after transferring an angle across parallels.
v=tri(50,65);v['Q']=plus(v['C'],(100,0));v['P']=plus(v['C'],(-170,0))
p=Problem('An equation across parallel lines',v,'AB BC CA PQ','PQ is parallel to AB. Angle CAB = (2x + 10)°, angle BCQ = (3x + 5)°, and angle ACB = y°. Given y = 4x - 15, find x and y.',{'x':20,'y':65},['Angle ABC = angle BCQ = (3x + 5)° (alternate interior angles).','Triangle ABC: (2x + 10) + (3x + 5) + (4x - 15) = 180.','9x = 180, so x = 20.','y = 4(20) - 15 = 65°.'],marks=5)
p.arc('A','C','B','y°',65).parallel('AB','PQ')
# 28: algebra, cyclic angles, a bisector and a smaller triangle.
v={n:polar(d) for n,d in dict(A=140,D=234,C=296,B=30).items()};v['O']=(0,0);v['E']=intersect(v['D'],bisector(v['A'],v['D'],v['C']),v['A'],v['C'])
p=Problem('Cyclic angles with algebra',v,'AB BC CD DA AC DE','ABCD is cyclic. Angle ABC = (3x + 12)° and angle ADC = (5x - 8)°. DE bisects ADC; E lies on AC. Find x and angle DEC, marked y.',{'x':22,'y':82},['Opposite cyclic angles: (3x + 12) + (5x - 8) = 180.','8x + 4 = 180, so x = 22.','Angle ADC = 5(22) - 8 = 102°; angle EDC = 51°.','In triangle ADC, angle DCA = 180 - 102 - 31 = 47°.','In triangle DEC, y = 180 - 51 - 47 = 82°.'],marks=6)
p.arc('D','A','C','31°',31).arc('D','E','C','y°',82).circle('O','A','B','C','D').straight('A','E','C')
# 29: equal base angles force equality of algebraic exterior angles.
v=tri(55,55);v.update(E=(-70,0),F=(270,0));v['D']=intersect(v['C'],bisector(v['A'],v['C'],v['B']),v['A'],v['B'])
p=Problem('Exterior angles and a bisector',v,'EF AC BC CD','AC = BC. E, A, B, F are collinear. Angle EAC = (3x + 80)° and angle CBF = (5x + 50)°. CD bisects ACB. Find x and angle BCD, marked y.',{'x':15,'y':35},['AC = BC, so the base angles CAB and ABC are equal. Their exterior supplements are equal too.','3x + 80 = 5x + 50, so 2x = 30 and x = 15.','Each exterior angle is 125°, so each base angle is 180 - 125 = 55°.','Angle ACB = 180 - 55 - 55 = 70°.','CD bisects ACB, so y = 70 ÷ 2 = 35°.'],marks=6)
p.arc('B','C','D','y°',35).tick('AC','BC').straight('E','A','B','F').straight('A','D','B')
# 30: the final chase deliberately joins four families of angle facts.
v={n:polar(d) for n,d in dict(A=270,B=334,C=90).items()};v.update(O=(0,0),P=(-160,-100),Q=(160,-100));v['D']=intersect(v['A'],bisector(v['B'],v['A'],v['C']),v['B'],v['C'])
p=Problem('Tangent, diameter and bisector',v,'PQ AB BC CA AD','PQ is tangent at A and AC is a diameter. AD bisects angle BAC and D lies on BC. Find angle ADB, marked x.',{'x':61},['Angle ACB = 32° (alternate segment theorem for tangent AQ and chord AB).','Angle ABC = 90° (angle in a semicircle, diameter AC).','Angle BAC = 180 - 32 - 90 = 58°.','AD bisects BAC, so angle BAD = 29°.','In triangle ABD, x = 180 - 90 - 29 = 61°.'],marks=6)
p.arc('Q','A','B','32°',32).arc('A','D','B','x°',61).circle('O','A','B','C').straight('P','A','Q').straight('B','D','C')
assert len(P)==30
# Numerically verify target angles even where the cramped wedge is identified only in the prompt.
TARGETS={4:('H','A','D',16),10:('A','B','C',86),11:('B','A','C',36),15:('C','F','E',82),26:('C','A','D',59)}
for i,(a,o,b,v) in TARGETS.items():q=P[i-1];assert abs(angle(q.points[a],q.points[o],q.points[b])-v)<1e-6,(i,'target')
# Verify all angle-bisector claims using the constructed coordinates.
BISECTORS={4:[('B','A','D','C')],5:[('A','B','I','C'),('A','C','I','B')],6:[('C','B','J','E'),('B','C','J','F')],12:[('A','B','E','C')],15:[('A','C','F','B')],25:[('A','D','E','C')],28:[('A','D','E','C')],29:[('A','C','D','B')],30:[('B','A','D','C')]}
for i,claims in BISECTORS.items():
 q=P[i-1]
 for a,o,m,b in claims:assert abs(angle(q.points[a],q.points[o],q.points[m])-angle(q.points[m],q.points[o],q.points[b]))<1e-6,(i,'bisector')
# The diameters have their midpoint at the specified circle centre.
for i,ab in [(23,'AB'),(30,'AC')]:
 q=P[i-1];assert length(vec(mul(plus(q.points[ab[0]],q.points[ab[1]]),.5),q.points['O']))<1e-6
# Tangents are perpendicular to their radii at the contact point.
for i in [22,30]:
 q=P[i-1];assert abs(angle(q.points['O'],q.points['A'],q.points['Q'])-90)<1e-6
# Algebra labels agree with the actual underlying angles.
assert 2*20+10==50 and 3*20+5==65 and 4*20-15==65
assert 3*22+12==78 and 5*22-8==102
assert 3*15+80==125 and 5*15+50==125
# Check that points described as lying on a segment are between its endpoints.
SEGMENTS={2:[('D','A','B')],3:[('D','A','C')],4:[('H','B','C'),('D','B','C')],12:[('E','D','C')],15:[('D','A','C'),('E','B','C'),('F','D','E')],25:[('E','A','C')],26:[('D','C','B')],28:[('E','A','C')],29:[('D','A','B')],30:[('D','B','C')]}
for i,cs in SEGMENTS.items():
 q=P[i-1]
 for n,a,b in cs:
  u=vec(q.points[a],q.points[b]);v=vec(q.points[a],q.points[n]);t=sum(x*y for x,y in zip(u,v))/sum(x*x for x in u)
  assert on_line(q.points[n],q.points[a],q.points[b]) and 0<t<1,(i,n,'segment')
for i,triple,val in [(27,'CAB',50),(27,'BCQ',65),(28,'ABC',78),(28,'ADC',102),(29,'EAC',125),(29,'CBF',125)]:
 q=P[i-1];assert abs(angle(*(q.points[n] for n in triple))-val)<1e-6
print('Geometry verified for all 30 authored scenarios.')
# ---- PRINT RENDERER: all diagrams and markings remain vector paths. ----
PAGEW,PAGEH=A4;CARDH=PAGEH/2-30
QA={'angle_checks':sum(len(p.arcs) for p in P),'scenarios':30,'bisector_checks':sum(map(len,BISECTORS.values())),'label_callouts':[], 'label_distances':[], 'named_angle_references':30}
def txt(c,x,y,s,size=11,bold=False,color=INK):c.setFillColor(color);c.setFont('Bold' if bold else 'Body',size);c.drawString(x,y,s)
def wrap(c,s,x,y,width,size=11,leading=15,bold=False):
 words=s.split();sline=''
 for word in words:
  trial=(sline+' '+word).strip()
  if sline and pdfmetrics.stringWidth(trial,'Bold' if bold else 'Body',size)>width:txt(c,x,y,sline,size,bold);y-=leading;sline=word
  else:sline=trial
 if sline:txt(c,x,y,sline,size,bold);y-=leading
 return y
def seg(c,a,b,width=1.35,color=INK):c.setStrokeColor(color);c.setLineWidth(width);c.line(*a,*b)
def rect_overlap(a,b,pad=2):return not(a[2]+pad<b[0] or b[2]+pad<a[0] or a[3]+pad<b[1] or b[3]+pad<a[1])
def line_rect(a,b,r):
 if r[0]<=a[0]<=r[2] and r[1]<=a[1]<=r[3]:return True
 if r[0]<=b[0]<=r[2] and r[1]<=b[1]<=r[3]:return True
 def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 vs=[(r[0],r[1]),(r[2],r[1]),(r[2],r[3]),(r[0],r[3])]
 return any(cross(a,b,vs[i])*cross(a,b,vs[(i+1)%4])<=0 and cross(vs[i],vs[(i+1)%4],a)*cross(vs[i],vs[(i+1)%4],b)<=0 and max(min(a[0],b[0]),min(vs[i][0],vs[(i+1)%4][0]))<=min(max(a[0],b[0]),max(vs[i][0],vs[(i+1)%4][0])) and max(min(a[1],b[1]),min(vs[i][1],vs[(i+1)%4][1]))<=min(max(a[1],b[1]),max(vs[i][1],vs[(i+1)%4][1])) for i in range(4))
def render_diagram(c,p,box,teacher=False):
 bx,by,bw,bh=box;rot=math.radians(p.rotate)
 raw={n:(v[0]*math.cos(rot)-v[1]*math.sin(rot),v[0]*math.sin(rot)+v[1]*math.cos(rot)) for n,v in p.points.items()}
 # O is hidden on circle drawings except when the question uses the centre.
 used=set(''.join(''.join(e) for e in p.edges))
 for a in p.arcs:used.update([a['a'],a['o'],a['b']])
 if p.id in [20,26]:used.add('O')
 coords=[raw[n] for n in used]
 for o,r in p.circles:coords.extend([(raw[o][0]-r,raw[o][1]-r),(raw[o][0]+r,raw[o][1]+r)])
 minx=min(v[0] for v in coords);maxx=max(v[0] for v in coords);miny=min(v[1] for v in coords);maxy=max(v[1] for v in coords)
 scale=min((bw-68)/(maxx-minx),(bh-58)/(maxy-miny));cx=(minx+maxx)/2;cy=(miny+maxy)/2
 t=lambda v:(bx+bw/2+(v[0]-cx)*scale,by+bh/2+(v[1]-cy)*scale)
 pts={n:t(v) for n,v in raw.items()};edges=[(pts[a],pts[b]) for a,b in p.edges];occupied=[]
 for o,r in p.circles:c.setStrokeColor(HexColor('#647889'));c.setLineWidth(1);c.circle(*pts[o],r*scale,fill=0,stroke=1)
 for a,b in edges:seg(c,a,b)
 for groupidx,group in enumerate(p.ticks):
  for a,b in group:
   av,bv=pts[a],pts[b];u=vec(av,bv);L=length(u);un=mul(u,1/L);perp=(-un[1],un[0]);mid=mul(plus(av,bv),.5)
   for j in range(groupidx+1):m=plus(mid,mul(un,(j-groupidx/2)*5));seg(c,plus(m,mul(perp,-4)),plus(m,mul(perp,4)),1)
 for groupidx,group in enumerate(p.parallels):
  for a,b in group:
   av,bv=pts[a],pts[b];u=vec(av,bv);un=mul(u,1/length(u));perp=(-un[1],un[0]);m=plus(av,mul(u,.22))
   for j in range(groupidx+1):q=plus(m,mul(un,j*6));seg(c,plus(plus(q,mul(un,-4)),mul(perp,-3)),q,1,TEAL);seg(c,q,plus(plus(q,mul(un,-4)),mul(perp,3)),1,TEAL)
 font=10 if teacher else 11.5
 vertex_arcs={}
 for arc in p.arcs:
  a,o,b=pts[arc['a']],pts[arc['o']],pts[arc['b']];aa=math.degrees(math.atan2(a[1]-o[1],a[0]-o[0]))%360;bb=math.degrees(math.atan2(b[1]-o[1],b[0]-o[0]))%360;extent=(bb-aa)%360
  if (extent>180) != arc['reflex']:aa,bb=bb,aa;extent=(bb-aa)%360
  # Distinct concentric arcs identify angles that share a vertex, including
  # whole angles crossed by a cevian. No label may drift 60-90pt away.
  index=vertex_arcs.get(arc['o'],0);vertex_arcs[arc['o']]=index+1
  radius=(12 if teacher else 14)+index*6
  if arc['label'] is None and abs(arc['value']-90)<1e-6:
   u=polar(aa,9,o);v=polar(aa+90,9,o);z=plus(u,vec(o,v));seg(c,u,z,.9);seg(c,z,v,.9);continue
  c.setStrokeColor(TEAL);c.setLineWidth(1);c.arc(o[0]-radius,o[1]-radius,o[0]+radius,o[1]+radius,startAng=aa,extent=extent)
  s=arc['label']
  if not s:continue
  tw=pdfmetrics.stringWidth(s,'Body',font);chosen=None;callout=False
  def candidate(r,delta):
   q=polar(aa+extent/2+delta,r,o)
   rr=(q[0]-tw/2-1,q[1]-font*.52,q[0]+tw/2+1,q[1]+font*.52)
   return q,rr
  def clear(rr):
   return rr[0]>=bx+2 and rr[2]<=bx+bw-2 and rr[1]>=by+2 and rr[3]<=by+bh-2 and not any(rect_overlap(rr,z) for z in occupied) and not any(line_rect(av,bv,rr) for av,bv in edges)
  # First fit beside the arc, upright and within its actual angle sector.
  for r in range(max(23,radius+8),41,2):
   for delta in [0,8,-8,15,-15]:
    q,rr=candidate(r,delta)
    corners=[(rr[0],rr[1]),(rr[0],rr[3]),(rr[2],rr[1]),(rr[2],rr[3])]
    if clear(rr) and all(((math.degrees(math.atan2(v[1]-o[1],v[0]-o[0]))-aa)%360)<=extent for v in corners):chosen=(q,rr,r);break
   if chosen:break
  if chosen is None:
   # A short coloured pointer terminates on the exact angle arc. The named
   # angle reference on the card independently identifies both arms.
   callout=True
   for r in [25,30,35,40]:
    for delta in [0,20,-20,40,-40,65,-65,90,-90,120,-120,160,180]:
     q,rr=candidate(r,delta)
     if clear(rr):chosen=(q,rr,r);break
    if chosen:break
   assert chosen,(p.id,'close angle label')
  q,rr,r=chosen
  if callout:
   start=polar(aa+extent/2,radius+1,o);v=vec(q,start)
   k=min((tw/2+2)/max(abs(v[0]),.001),(font*.52+2)/max(abs(v[1]),.001),1)
   end=plus(q,mul(v,k));seg(c,start,end,.8,TEAL)
   c.setFillColor(TEAL);c.circle(*start,1.15,fill=1,stroke=0)
   QA['label_callouts'].append((p.id,s,'teacher' if teacher else 'student'))
  QA['label_distances'].append(dict(card=p.id,label=s,context='teacher' if teacher else 'student',vertex_distance=r,arc_radius=radius,callout=callout))
  occupied.append(rr);txt(c,q[0]-tw/2,q[1]-font*.33,s,font,color=TEAL)
 # Vertex names come last, placed away from edges and existing angle labels.
 mean=mul(tuple(map(sum,zip(*(pts[n] for n in used)))),1/len(used))
 for n in sorted(used):
  o=pts[n];base=math.degrees(math.atan2(o[1]-mean[1],o[0]-mean[0]));sz=9 if teacher else 10
  chosen=None
  for r in [12,17,23,29]:
   for delta in [0,30,-30,60,-60,90,-90,180]:
    q=polar(base+delta,r,o);rr=(q[0]-sz*.35,q[1]-3,q[0]+sz*.55,q[1]+sz)
    if rr[0]<bx or rr[2]>bx+bw or rr[1]<by or rr[3]>by+bh:continue
    if any(rect_overlap(rr,z,1) for z in occupied) or any(line_rect(a,b,rr) for a,b in edges):continue
    chosen=(q,rr);break
   if chosen:break
  assert chosen,(p.id,n,'vertex name')
  q,rr=chosen;txt(c,q[0]-sz*.3,q[1],n,sz,True);occupied.append(rr)
def fmt(v):return str(int(v)) if v==int(v) else str(v)
def answer(p):
 return ', '.join(f'{k} = {fmt(v)}'+('' if k=='x' and p.id in [27,28,29] else '°') for k,v in p.answer.items())
def angle_reference(p):
 refs=[]
 for arc in p.arcs:
  value=arc['label']
  if value is None and abs(arc['value']-90)<1e-6:value='90°'
  if value is None:continue
  name=arc['a']+arc['o']+arc['b']
  refs.append(('reflex ' if arc['reflex'] else '')+'angle '+name+' = '+value)
 return 'Angle labels: '+ '; '.join(refs)+'.'
def card(c,p,bottom,teacher=False):
 x=22;y=bottom;w=PAGEW-44;h=CARDH
 c.setStrokeColor(PALE);c.setLineWidth(.7);c.roundRect(x,y,w,h,7,fill=0,stroke=1)
 c.setFillColor(ACC);c.roundRect(x,y+h-32,62,32,6,fill=1,stroke=0);c.rect(x,y+h-32,62,12,fill=1,stroke=0)
 txt(c,x+12,y+h-22,f'C{p.id:02d}',13,True,white);txt(c,x+75,y+h-21,p.title,12.7,True)
 txt(c,x+14,y+h-48,'KAIZEN ANGLE CHALLENGE CARDS',8,True,ACC)
 c.setFont('Body',8);c.setFillColor(GREY);c.drawRightString(x+w-13,y+h-48,f'{p.marks} suggested marks')
 yy=wrap(c,p.prompt,x+14,y+h-69,w-28,10.8,14)
 yy=wrap(c,angle_reference(p),x+14,yy-3,w-28,9.5,12)
 if teacher:
  render_diagram(c,p,(x+7,y+68,235,yy-y-70),True)
  sy=yy-13;sx=x+258
  for j,s in enumerate(p.steps,1):sy=wrap(c,f'{j}. {s}',sx,sy,w-273,10,13.8)-5
  assert sy>y+42,(p.id,'solution overflow',sy,y)
  txt(c,sx,y+28,answer(p),12,True,ACC)
 else:
  render_diagram(c,p,(x+7,y+70,365,yy-y-73),False)
  sx=x+391;txt(c,sx,yy-18,'MY REASONING',8.5,True,ACC)
  for ly in [yy-42,yy-70,yy-98,yy-126,yy-154]:seg(c,(sx,ly),(x+w-13,ly),.4,PALE)
  txt(c,sx,y+47,'Answer:',10,True);seg(c,(sx+39,y+44),(x+w-13,y+44),.5,GREY)
 txt(c,x+13,y+29,'Not drawn to scale. Justify each step; do not measure angles.',7.2,False,GREY)
 txt(c,x+13,y+14,'© Kaizen Mathematics. Print, laminate and reuse for classroom teaching.',6.7,False,GREY)
 c.setFont('Body',6.7);c.drawRightString(x+w-12,y+14,'www.kaizenmaths.com')
def cut(c,i):
 c.setStrokeColor(GREY);c.setLineWidth(.45);c.setDash(4,4);c.line(14,PAGEH/2,PAGEW-14,PAGEH/2);c.setDash();c.setFont('Body',6.5);c.setFillColor(GREY);c.drawCentredString(PAGEW/2,PAGEH/2+4,f'CUT HERE | Print single-sided at 100% | {i} / 15')
def build():
 paths=[OUT/'kaizen-angle-challenge-cards-30.pdf',OUT/'kaizen-angle-challenge-teacher-solutions.pdf']
 for teacher,path in [(False,paths[0]),(True,paths[1])]:
  c=canvas.Canvas(str(path),pagesize=A4);c.setTitle('Kaizen Angle Challenge Cards - '+('Worked Teacher Solutions' if teacher else '30 Multi-step Exam-style Problems'));c.setAuthor('Kaizen Mathematics')
  if teacher:
   c.setFillColor(ACC);c.rect(0,PAGEH-12,PAGEW,12,fill=1,stroke=0)
   txt(c,32,PAGEH-59,'Angle Challenge Cards',26,True);txt(c,32,PAGEH-90,'Teacher answers & worked solutions',17)
   yy=PAGEH-128
   for s in ['30 original multi-step problems | Two student cards per A4 page','Prerequisites: angle facts, equal-side triangles, parallel lines, regular polygons, bisectors and circle theorems. Circle combinations begin at C21. Suggested marks reward valid reasoning, not just the final answer.','Print the student PDF single-sided at 100% (actual size). Cut along the centre line, then laminate each card separately. Leave a sealed laminate border. Keep this teacher pack separate.','Every card names its labelled angles explicitly; the middle letter is the vertex. Short coloured pointers end on the corresponding arc when a wedge is narrow. Equal-side ticks and parallel arrows show only the relationships stated. Alternate valid methods are welcome. These are original exam-style questions, not official examination papers.']:
    yy=wrap(c,s,32,yy,PAGEW-64,10.7,15)-11
   yy-=7;txt(c,32,yy,'QUICK ANSWER KEY',13,True,ACC);yy-=26
   for i,p in enumerate(P):txt(c,32+(i//15)*277,yy-(i%15)*20,f'C{p.id:02d}   {answer(p)}',10)
   txt(c,32,50,'For C27-C29, x is a numerical parameter; y is an angle in degrees.',9,False,GREY)
   c.showPage()
  for i in range(0,30,2):
   card(c,P[i],PAGEH/2+15,teacher);card(c,P[i+1],15,teacher)
   if teacher:txt(c,PAGEW/2-57,PAGEH/2-2,f'TEACHER SOLUTIONS | {i//2+2} / 16',6.7,False,GREY)
   else:cut(c,i//2+1)
   c.showPage()
  c.save();assert len(PdfReader(path).pages)==(16 if teacher else 15)
 for path in paths:
  for pg in PdfReader(path).pages:assert abs(float(pg.mediabox.width)-PAGEW)<.01 and abs(float(pg.mediabox.height)-PAGEH)<.01
 (OUT/'source/problems.json').write_text(json.dumps([p.__dict__ for p in P],indent=2,ensure_ascii=False))
 assert all(v['vertex_distance']<=40 for v in QA['label_distances'])
 (OUT/'source/verification.json').write_text(json.dumps(QA,indent=2))
 with zipfile.ZipFile(OUT/'kaizen-angle-challenge-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for path in paths:z.write(path,path.name)
 for path in paths:print(path)
if __name__=='__main__':
 import sys
 if '--check-only' not in sys.argv:build()
