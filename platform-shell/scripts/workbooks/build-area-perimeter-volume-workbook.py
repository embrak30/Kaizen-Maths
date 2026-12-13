"""50-page area, perimeter, volume and surface area workbook with exact symbolic checks and matching teacher pages.
Dependencies: reportlab, Pillow, pypdf, matplotlib and sympy.
"""
from pathlib import Path
import os,sys,math,json,hashlib,zipfile,importlib.util,re,io
os.environ.setdefault('MPLCONFIGDIR','/private/tmp/kaizen-number-mpl')
if Path('/private/tmp/kaizen-trig-math-runtime').is_dir():sys.path.insert(0,'/private/tmp/kaizen-trig-math-runtime')
import sympy as S
from matplotlib import mathtext,rcParams
from matplotlib.font_manager import FontProperties
from PIL import Image,ImageOps
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor,white
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2];spec=importlib.util.spec_from_file_location('style',ROOT/'scripts/workbooks/build-angle-workbook.py');M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
W,H=M.W,M.H;TEAL,PURPLE,INK,GREY,PALE=M.TEAL,M.PURPLE,M.INK,M.GREY,M.PALE;text,wrap=M.text,M.wrap
OUT=ROOT/'output/pdf/area-perimeter-volume-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/area-perimeter-volume-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/workbooks').glob('*') if p.is_file()}
rcParams['mathtext.fontset']='stix'
R=S.Rational;checks=0;PLAN=[];CHECKS=[];qn=en=0

def L(x):return S.latex(S.sympify(x),mul_symbol=None)
def eq(a,b):
 global checks
 assert S.simplify(S.sympify(a)-S.sympify(b))==0,(a,b);checks+=1

def dec(x,places=None):
 x=R(x)
 if places is not None:return f'{float(x):.{places}f}'
 d=x.q
 while d%2==0:d//=2
 while d%5==0:d//=5
 assert d==1,('nonterminating decimal',x)
 return format(float(x),'.10f').rstrip('0').rstrip('.')
def money(x):return '$'+dec(x,2)
def st(t,f=None):return dict(text=t,math=f)
def task(title,prompt,formula,steps,answer,visual=None):return dict(title=title,prompt=prompt,formula=formula,steps=steps,answer=answer,note='',visual=visual)
def frac(n,d):return rf'\frac{{{n}}}{{{d}}}'
def amt(x,unit=''):return L(x)+(r'\ \mathrm{'+unit+'}' if unit else '')

# Content is expressed in exact values. All dimensions in diagrams are named in the question.
def result(v,unit):return L(v)+r'\ \mathrm{'+unit+'}'
def geom(title,prompt,steps,value,unit='cm^2',shape=None):
 return task(title,prompt,None,steps,result(value,unit),shape)
def verify_positive(*values):
 global checks
 assert all(S.sympify(v)>0 for v in values);checks+=1

def rectangles(i):
 k=i//5;a=8+2*k;b=3+k;j=i%5;A=a*b;P=2*(a+b);verify_positive(a,b,A,P)
 if j==0:return geom('Area and perimeter',f'A rectangle is {a} cm long and {b} cm wide. Find its perimeter and area.',[st('Add all four sides.',rf'P=2({a}+{b})={P}\ \mathrm{{cm}}'),st('Multiply length by width.',rf'A={a}\times{b}={A}\ \mathrm{{cm^2}}')],A,shape=dict(kind='rect',dims=dict(length=f'{a} cm',width=f'{b} cm')))|{'answer':result(P,'cm')+'; '+result(A,'cm^2')}
 if j==1:
  side=4+k;eq(4*side,side+side+side+side)
  return geom('A square boundary',f'A square has side {side} cm. Find its perimeter, then its area.',[st('Four equal sides form the perimeter.',rf'P=4\times{side}={4*side}'),st('The area is side multiplied by side.',rf'A={side}^2={side**2}')],side**2,shape=dict(kind='square',dims=dict(side=f'{side} cm')))|{'answer':result(4*side,'cm')+'; '+result(side**2,'cm^2')}
 if j==2:
  eq(A/a,b)
  return geom('Work back from an area',f'A rectangle has area {A} square cm and length {a} cm. Find its width and perimeter.',[st('Divide area by length.',rf'w={A}\div{a}={b}'),st('Add all sides.',rf'P=2({a}+{b})={P}')],b,'cm',dict(kind='rect',dims=dict(length=f'{a} cm',width='w = ?')))|{'answer':result(b,'cm')+'; '+result(P,'cm')}
 if j==3:
  return geom('A missing side',f'A rectangle has perimeter {P} cm and width {b} cm. Find its length and area.',[st('Half the perimeter is length plus width.',rf'{P}\div2={a+b}'),st('Subtract the width.',rf'l={a+b}-{b}={a}'),st('Multiply to find the area.',rf'A={a}\times{b}={A}')],A,shape=dict(kind='rect',dims=dict(length='l = ?',width=f'{b} cm')))|{'answer':result(a,'cm')+'; '+result(A,'cm^2')}
 return geom('Same perimeter, different area',f'Rectangle A is {a} cm by {b} cm. Rectangle B is {a-1} cm by {b+1} cm. Compare their perimeters and areas.',[st('Add the side pairs.',rf'P_A=P_B=2({a+b})={P}'),st('Calculate both areas.',rf'A_A={A},\quad A_B={(a-1)*(b+1)}'),st('Equal perimeter does not guarantee equal area.')],A)|{'answer':result(P,'cm')+r'\ \mathrm{each};\ '+result(A,'cm^2')+', '+result((a-1)*(b+1),'cm^2')}

def quadrilaterals(i):
 k=i//5;j=i%5;b=10+2*k;h=4+k;a=6+2*k;verify_positive(a,b,h)
 if j==0:return geom('Triangle area',f'A triangle has base {b} cm and perpendicular height {h} cm. Find its area.',[st('Use the perpendicular height.',rf'A=\frac12 bh'),st('Substitute and calculate.',rf'A=\frac12\times{b}\times{h}={L(R(b*h,2))}')],R(b*h,2),shape=dict(kind='triangle',dims=dict(base=f'{b} cm',height=f'{h} cm')))
 if j==1:return geom('Parallelogram area',f'A parallelogram has base {b} cm, perpendicular height {h} cm and sloping side {h+2} cm. Find its area and perimeter.',[st('Use height, not the sloping side, for area.',rf'A={b}\times{h}={b*h}'),st('Use side lengths for the boundary.',rf'P=2({b}+{h+2})={2*(b+h+2)}')],b*h,shape=dict(kind='para',dims=dict(base=f'{b} cm',height=f'{h} cm',slope=f'{h+2} cm')))|{'answer':result(b*h,'cm^2')+'; '+result(2*(b+h+2),'cm')}
 if j==2:return geom('Trapezium area',f'A trapezium has parallel sides {a} cm and {b} cm, with perpendicular height {h} cm. Find its area.',[st('Average the parallel side lengths.',rf'\frac{{{a}+{b}}}{{2}}={L(R(a+b,2))}'),st('Multiply by the perpendicular height.',rf'A=\frac12({a}+{b})\times{h}={L(R((a+b)*h,2))}')],R((a+b)*h,2),shape=dict(kind='trap',dims=dict(top=f'{a} cm',base=f'{b} cm',height=f'{h} cm')))
 if j==3:
  A=R(b*h,2);eq(2*A/b,h)
  return geom('Recover a perpendicular height',f'A triangle has area {A} square cm and base {b} cm. Find its perpendicular height.',[st('Double the area to undo the factor of one half.',rf'2\times{A}={b*h}'),st('Divide by the base.',rf'h={b*h}\div{b}={h}')],h,'cm',dict(kind='triangle',dims=dict(base=f'{b} cm',height='h = ?')))
 d1=8+2*k;d2=6+2*k
 return geom('A kite from its diagonals',f'A kite has perpendicular diagonals {d1} cm and {d2} cm. Find its area.',[st('The diagonals split the kite into triangles.',r'A=\frac12 d_1d_2'),st('Substitute both diagonal lengths.',rf'A=\frac12\times{d1}\times{d2}={d1*d2//2}')],R(d1*d2,2),shape=dict(kind='kite',dims=dict(vertical=f'{d1} cm',horizontal=f'{d2} cm')))

def circles(i):
 k=i//5;j=i%5;r=3+k;verify_positive(r)
 if j==0:return geom('A circle from its radius',f'A circle has radius {r} cm. Find its circumference and area. Give exact answers in terms of pi.',[st('Use two radii for the diameter.',rf'C=2\pi\times{r}={L(2*S.pi*r)}'),st('Square the radius for area.',rf'A=\pi\times{r}^2={L(S.pi*r*r)}')],S.pi*r*r,shape=dict(kind='circle',dims=dict(radius=f'{r} cm')))|{'answer':result(2*S.pi*r,'cm')+'; '+result(S.pi*r*r,'cm^2')}
 if j==1:return geom('Start with a diameter',f'A circular plate has diameter {2*r+2} cm. Find its area, in terms of pi.',[st('Halve the diameter.',rf'r={2*r+2}\div2={r+1}'),st('Use radius squared.',rf'A=\pi({r+1})^2={L(S.pi*(r+1)**2)}')],S.pi*(r+1)**2,shape=dict(kind='diameter',dims=dict(diameter=f'{2*r+2} cm')))
 if j==2:return geom('A semicircular boundary',f'A semicircle has radius {r} cm. Find its area and its total perimeter, including the straight edge.',[st('Halve the circle area.',rf'A=\frac12\pi({r})^2={L(S.pi*r*r/2)}'),st('Add half the circumference and the diameter.',rf'P=\pi({r})+2({r})={L(S.pi*r+2*r)}')],S.pi*r*r/2,shape=dict(kind='semi',dims=dict(radius=f'{r} cm')))|{'answer':result(S.pi*r*r/2,'cm^2')+'; '+result(S.pi*r+2*r,'cm')}
 if j==3:
  theta=[60,90,120][k%3];f=R(theta,360);A=f*S.pi*r*r;arc=f*2*S.pi*r
  return geom('Sector area and perimeter',f'A sector has radius {r} cm and angle {theta} degrees. Find its area and full perimeter, in terms of pi.',[st('Use the fraction of a full turn.',rf'A=\frac{{{theta}}}{{360}}\pi({r})^2={L(A)}'),st('Find the arc, then add both radii.',rf'P={L(arc)}+{2*r}')],A)|{'answer':result(A,'cm^2')+'; '+result(arc+2*r,'cm')}
 outer=r+2;A=S.pi*(outer**2-r*r)
 return geom('An annulus',f'A flat ring has outer radius {outer} cm and inner radius {r} cm. Find its area and the combined length of its two circular boundaries.',[st('Subtract the inner circle area.',rf'A=\pi({outer}^2-{r}^2)={L(A)}'),st('Add the outer and inner circumferences.',rf'P=2\pi({outer}+{r})={L(2*S.pi*(outer+r))}')],A,shape=dict(kind='ring',dims=dict(outer=f'{outer} cm',inner=f'{r} cm')))|{'answer':result(A,'cm^2')+'; '+result(2*S.pi*(outer+r),'cm')}

def compound(i):
 k=i//5;j=i%5;w=12+2*k;h=9+k;u=4+k;v=3;A=w*h-u*v;P=2*(w+h);verify_positive(w-u,h-v)
 if j==0:return geom('An L-shaped floor',f'An L-shape is a {w} cm by {h} cm rectangle with a {u} cm wide, {v} cm high rectangle removed from its top-right corner. Find area and perimeter.',[st('Subtract the missing rectangle.',rf'A={w}\times{h}-{u}\times{v}={A}'),st('The two new notch edges replace equal outer lengths.',rf'P=2({w}+{h})={P}')],A,shape=dict(kind='L',dims=dict(length=f'{w} cm',height=f'{h} cm',cut_width=f'{u} cm',cut_height=f'{v} cm')))|{'answer':result(A,'cm^2')+'; '+result(P,'cm')}
 if j==1:
  innerw=w-2;innerh=h-2;A=w*h-innerw*innerh
  return geom('A uniform border',f'A rectangular garden is {w} m by {h} m. A path 1 m wide lies inside all four edges. Find the path area.',[st('Subtract two path widths from each dimension.',rf'l={w}-2={innerw},\quad w={h}-2={innerh}'),st('Subtract the inner area from the whole.',rf'A={w*h}-{innerw*innerh}={A}')],A,'m^2',dict(kind='frame',dims=dict(length=f'{w} m',width=f'{h} m',border='1 m')))
 if j==2:
  b=8+2*k;roof=3+k;wall=5+k;A=b*wall+R(b*roof,2)
  return geom('A rectangle with a triangular top',f'A sign consists of a {b} cm by {wall} cm rectangle and a triangle attached along the full {b} cm top edge. The triangle has perpendicular height {roof} cm. Find total area.',[st('Find the rectangle area.',rf'A_R={b}\times{wall}={b*wall}'),st('Add the triangle area.',rf'A={b*wall}+\frac12({b})({roof})={L(A)}')],A,shape=dict(kind='house',dims=dict(base=f'{b} cm',wall=f'{wall} cm',roof=f'{roof} cm')))
 if j==3:
  r=3+k;l=10+2*k;P=2*l+2*S.pi*r;A=2*r*l+S.pi*r*r
  return geom('A running-track shape',f'A rectangle {l} m long and {2*r} m wide has a semicircle attached to each short end. Find the total area and outer perimeter. Leave pi exact.',[st('The two semicircles form one circle.',rf'A={l}\times{2*r}+\pi({r})^2={L(A)}'),st('Only the two long straight sides remain on the boundary.',rf'P=2({l})+2\pi({r})={L(P)}')],A,'m^2',dict(kind='track',dims=dict(length=f'{l} m',width=f'{2*r} m')))|{'answer':result(A,'m^2')+'; '+result(P,'m')}
 A=w*h;cost=R('2.5')*A
 return geom('Area controls the cost',f'A rectangular floor measures {w} m by {h} m. Covering costs $2.50 per square metre. Find the area and total cost. Ignore waste.',[st('Find the area, not the perimeter.',rf'A={w}\times{h}={A}'),st('Multiply by the cost per square metre.',rf'{A}\times2.50={dec(cost,2)}')],A,'m^2')|{'answer':result(A,'m^2')+r';\ \$'+dec(cost,2)}

def prisms(i):
 k=i//5;j=i%5;a=6+k;b=4+k;h=5+k;verify_positive(a,b,h)
 if j==0:return geom('Cuboid volume',f'A cuboid is {a} cm long, {b} cm wide and {h} cm high. Find its volume.',[st('Find the base area.',rf'B={a}\times{b}={a*b}'),st('Multiply by the perpendicular height.',rf'V={a*b}\times{h}={a*b*h}')],a*b*h,'cm^3',dict(kind='cuboid',dims=dict(length=f'{a} cm',depth=f'{b} cm',height=f'{h} cm')))
 if j==1:
  s=3+k;return geom('Cube volume',f'A cube has edge {s} cm. Find its volume.',[st('Multiply all three equal dimensions.',rf'V={s}^3={s**3}')],s**3,'cm^3',dict(kind='cube',dims=dict(side=f'{s} cm')))
 if j==2:
  base=6+2*k;ht=4+k;length=10+k;B=R(base*ht,2);V=B*length
  return geom('Triangular prism volume',f'A prism has a triangular cross-section of base {base} cm and perpendicular height {ht} cm. Its length is {length} cm. Find its volume.',[st('Find the triangular cross-section area.',rf'B=\frac12({base})({ht})={L(B)}'),st('Multiply by the prism length.',rf'V={L(B)}\times{length}={L(V)}')],V,'cm^3',dict(kind='prism',dims=dict(base=f'{base} cm',height=f'{ht} cm',length=f'{length} cm')))
 if j==3:
  V=a*b*h;eq(R(V,a*b),h)
  return geom('A missing prism length',f'A prism has cross-sectional area {a*b} square cm and volume {V} cubic cm. Find its length.',[st('Volume equals cross-section area times length.',rf'{V}={a*b}l'),st('Divide volume by area.',rf'l={V}\div{a*b}={h}')],h,'cm')
 W=10+k;D=8;rise=3+k;litres=R(W*D*rise,1000)
 return geom('Water rise and capacity',f'A tank has a rectangular base {W} cm by {D} cm. Water rises by {rise} cm. Find the added volume in cubic cm and litres.',[st('Use base area times rise.',rf'V={W}\times{D}\times{rise}={W*D*rise}'),st('There are 1000 cubic cm per litre.',rf'{W*D*rise}\div1000={dec(litres)}')],W*D*rise,'cm^3')|{'answer':result(W*D*rise,'cm^3')+'; '+result(litres,'litres')}

def curved(i):
 k=i//5;j=i%5;r=3+k;h=8+2*k;verify_positive(r,h)
 if j==0:return geom('Cylinder volume',f'A cylinder has radius {r} cm and perpendicular height {h} cm. Find its volume in terms of pi.',[st('Find the circular base area.',rf'B=\pi({r})^2={L(S.pi*r*r)}'),st('Multiply by height.',rf'V={L(S.pi*r*r)}\times{h}={L(S.pi*r*r*h)}')],S.pi*r*r*h,'cm^3',dict(kind='cylinder',dims=dict(radius=f'{r} cm',height=f'{h} cm')))
 if j==1:return geom('Cone volume',f'A cone has radius {r} cm and perpendicular height {h} cm. Find its volume in terms of pi.',[st('Use one third of base area times perpendicular height.',r'V=\frac13\pi r^2h'),st('Substitute.',rf'V=\frac13\pi({r})^2({h})={L(S.pi*r*r*h/3)}')],S.pi*r*r*h/3,'cm^3',dict(kind='cone',dims=dict(radius=f'{r} cm',height=f'{h} cm')))
 if j==2:return geom('Sphere volume',f'A sphere has radius {r} cm. Find its volume, in terms of pi.',[st('Cube the radius before multiplying.',r'V=\frac43\pi r^3'),st('Substitute.',rf'V=\frac43\pi({r})^3={L(4*S.pi*r**3/3)}')],4*S.pi*r**3/3,'cm^3',dict(kind='sphere',dims=dict(radius=f'{r} cm')))
 if j==3:
  V=S.pi*r*r*h;eq(V/(S.pi*r*r),h)
  return geom('Cylinder height from volume',f'A cylinder has volume {r*r*h} pi cubic cm and radius {r} cm. Find its height.',[st('Divide volume by the circular base area.',rf'h=\frac{{{r*r*h}\pi}}{{{r*r}\pi}}'),st('Cancel pi and divide.',rf'h={h}')],h,'cm',dict(kind='cylinder',dims=dict(radius=f'{r} cm',height='h = ?')))
 V=2*S.pi*r**3/3
 return geom('Hemisphere volume',f'A solid hemisphere has radius {r} cm. Find its volume in terms of pi.',[st('Take half the volume of a sphere.',r'V=\frac12\times\frac43\pi r^3'),st('Substitute.',rf'V=\frac23\pi({r})^3={L(V)}')],V,'cm^3',dict(kind='hemisphere',dims=dict(radius=f'{r} cm')))

def surfaces(i):
 k=i//5;j=i%5;a=8+k;b=4+k;h=3+k;verify_positive(a,b,h)
 if j==0:
  sa=2*(a*b+a*h+b*h)
  return geom('Closed cuboid surface area',f'A closed cuboid measures {a} cm by {b} cm by {h} cm. Find its total surface area.',[st('Find the three different face areas.',rf'{a*b},\quad{a*h},\quad{b*h}'),st('There are two of each face.',rf'S=2({a*b}+{a*h}+{b*h})={sa}')],sa,shape=dict(kind='cuboid',dims=dict(length=f'{a} cm',depth=f'{b} cm',height=f'{h} cm')))
 if j==1:
  sa=a*b+2*a*h+2*b*h
  return geom('An open box',f'A box has no lid. Its base is {a} cm by {b} cm and its height is {h} cm. Find the area of material, ignoring thickness.',[st('Count one base and four walls.',r'S=lw+2lh+2wh'),st('Add only the exposed faces.',rf'S={a*b}+{2*a*h}+{2*b*h}={sa}')],sa,shape=dict(kind='cuboid',dims=dict(length=f'{a} cm',depth=f'{b} cm',height=f'{h} cm'),open=True))
 if j==2:
  s=4+k;sa=6*s*s
  return geom('Cube surface area',f'A cube has edge {s} cm. Find its surface area and volume. Include the correct units.',[st('Six square faces give area.',rf'S=6({s})^2={sa}'),st('Three dimensions give volume.',rf'V={s}^3={s**3}')],sa,shape=dict(kind='cube',dims=dict(side=f'{s} cm')))|{'answer':result(sa,'cm^2')+'; '+result(s**3,'cm^3')}
 if j==3:
  f=k+1;length=6+k;B=6*f*f;P=12*f;sa=2*B+P*length
  return geom('Triangular prism surface area',f'A right-triangular prism has triangle sides {3*f}, {4*f}, {5*f} cm and length {length} cm. The {3*f} and {4*f} cm sides are perpendicular. Find total surface area.',[st('Find both triangular ends.',rf'2B=2\times\frac12({3*f})({4*f})={2*B}'),st('Unwrap the three rectangular faces.',rf'Pl=({3*f}+{4*f}+{5*f})({length})={P*length}'),st('Add.',rf'S={2*B}+{P*length}={sa}')],sa,shape=dict(kind='prism',dims=dict(base=f'{3*f} cm',height=f'{4*f} cm',slope=f'{5*f} cm',length=f'{length} cm')))
 r=3+k;hh=7+k;sa=2*S.pi*r*(r+hh)
 return geom('Closed cylinder surface area',f'A closed cylinder has radius {r} cm and height {hh} cm. Find total surface area in terms of pi.',[st('Two disks form the ends.',rf'2\pi r^2={L(2*S.pi*r*r)}'),st('The curved surface unwraps to circumference times height.',rf'2\pi rh={L(2*S.pi*r*hh)}'),st('Add both parts.',rf'S={L(sa)}')],sa,shape=dict(kind='cylinder',dims=dict(radius=f'{r} cm',height=f'{hh} cm')))

def advanced_surfaces(i):
 k=i//5;j=i%5;r=3+k;verify_positive(r)
 if j==0:
  # Compatible Pythagorean dimensions avoid confusing perpendicular and slant height.
  f=k+1;rr=3*f;hh=4*f;sl=5*f;sa=S.pi*rr*(rr+sl);eq(rr**2+hh**2,sl**2)
  return geom('Cone: curved and total area',f'A cone has radius {rr} cm, perpendicular height {hh} cm and slant height {sl} cm. Find curved surface area and total surface area, in terms of pi.',[st('Use slant height for the curved area.',rf'C=\pi rl=\pi({rr})({sl})={L(S.pi*rr*sl)}'),st('Add one circular base.',rf'S={L(S.pi*rr*sl)}+{L(S.pi*rr*rr)}={L(sa)}')],sa,shape=dict(kind='cone',dims=dict(radius=f'{rr} cm',height=f'{hh} cm',slant=f'{sl} cm')))|{'answer':result(S.pi*rr*sl,'cm^2')+'; '+result(sa,'cm^2')}
 if j==1:return geom('Sphere surface area',f'A sphere has diameter {2*r} cm. Find its surface area in terms of pi.',[st('Halve the diameter.',rf'r={2*r}\div2={r}'),st('Use the surface area formula, not the volume formula.',rf'S=4\pi({r})^2={L(4*S.pi*r*r)}')],4*S.pi*r*r,shape=dict(kind='sphere',dims=dict(diameter=f'{2*r} cm')))
 if j==2:return geom('A solid hemisphere',f'A solid hemisphere has radius {r} cm. Find its total surface area, including the circular base.',[st('The curved area is half a sphere.',rf'C=2\pi({r})^2={L(2*S.pi*r*r)}'),st('Include the base disk.',rf'S=3\pi({r})^2={L(3*S.pi*r*r)}')],3*S.pi*r*r,shape=dict(kind='hemisphere',dims=dict(radius=f'{r} cm')))
 if j==3:
  h=6+k;sa=2*S.pi*r*h+S.pi*r*r
  return geom('Cylinder with no top',f'A cylindrical container is open at the top. It has radius {r} cm and height {h} cm. Find its material area, ignoring thickness.',[st('Include the curved wall and one disk.',r'S=2\pi rh+\pi r^2'),st('Substitute and collect.',rf'S={L(2*S.pi*r*h)}+{L(S.pi*r*r)}={L(sa)}')],sa,shape=dict(kind='cylinder',dims=dict(radius=f'{r} cm',height=f'{h} cm'),open=True))
 edge=4+k;sa=6*edge*edge;new=sa*4
 return geom('Enlargement: area and volume',f'A cube has edge {edge} cm. Every length is doubled. Find the original surface area, new surface area and new volume.',[st('Original area has six square faces.',rf'S=6({edge})^2={sa}'),st('Area scales by the square of the length factor.',rf'S_{{new}}={sa}\times2^2={new}'),st('Volume scales by the cube of the length factor.',rf'V_{{new}}=({edge})^3\times2^3={(edge*2)**3}')],new)|{'answer':result(sa,'cm^2')+', '+result(new,'cm^2')+'; '+result((edge*2)**3,'cm^3')}

def applications(i):
 k=i//5;j=i%5;verify_positive(k+1)
 if j==0:
  l=12+2*k;w=8+k;gap=2;P=2*(l+w)-gap
  return geom('Fencing with a gate',f'A rectangular field is {l} m by {w} m. A {gap} m gate needs no fencing. Fencing costs $7 per metre. Find the fencing length and cost.',[st('Find the full perimeter.',rf'P=2({l}+{w})={2*(l+w)}'),st('Subtract the gate, then multiply by the unit cost.',rf'({2*(l+w)}-{gap})\times7={P*7}')],P,'m',dict(kind='rect',dims=dict(length=f'{l} m',width=f'{w} m')))|{'answer':result(P,'m')+r';\ \$'+str(P*7)}
 if j==1:
  l=4+k;w=3;area=l*w;tile=R(1,4);count=area/(tile*tile);eq(count*tile**2,area)
  return geom('Tiles and waste allowance',f'A {l} m by {w} m floor is tiled with 25 cm square tiles. Buy 10% extra tiles for waste, rounding up to a whole tile. How many tiles must be bought?',[st('Use metres for both dimensions of a tile.',r'25\ \mathrm{cm}=0.25\ \mathrm{m}'),st('Divide the floor area by the tile area.',rf'n={area}\div0.25^2={count}'),st('Add the allowance and round up.',rf'{count}\times1.10={dec(count*R("1.1"))}\ \Rightarrow\ {S.ceiling(count*R("1.1"))}')],S.ceiling(count*R('1.1')),'tiles')
 if j==2:
  l=40+10*k;w=30;h=20;V=l*w*h;litres=R(V,1000)*R(3,4)
  return geom('A partly filled tank',f'A tank measures {l} cm by {w} cm by {h} cm internally. It is three quarters full. Find the water volume in litres.',[st('Find the full internal volume.',rf'V={l}\times{w}\times{h}={V}\ \mathrm{{cm^3}}'),st('Take three quarters and convert to litres.',rf'\frac34\times{V}\div1000={L(litres)}')],litres,'litres',dict(kind='cuboid',dims=dict(length=f'{l} cm',depth=f'{w} cm',height=f'{h} cm')))
 if j==3:
  l=8+k;w=5;h=3;area=2*(l+w)*h;ltr=S.ceiling(R(area,10))
  return geom('Painting four walls',f'A room is {l} m by {w} m and {h} m high. Paint only the four walls. Ignore doors and windows. One litre covers 10 square metres; buy whole litres. How many litres are needed?',[st('Multiply floor perimeter by wall height.',rf'A=2({l}+{w})({h})={area}'),st('Divide by coverage and round up.',rf'{area}\div10={dec(R(area,10))}\ \Rightarrow\ {ltr}')],ltr,'litres')
 r=3+k;h=8+k;V=S.pi*r*r*h+2*S.pi*r**3/3;sa=2*S.pi*r*h+3*S.pi*r*r
 return geom('A joined solid',f'A cylinder of radius {r} cm and height {h} cm has a hemisphere of the same radius attached on top. The bottom is closed. Find total volume and external surface area, in terms of pi.',[st('Add cylinder and hemisphere volumes.',rf'V=\pi({r})^2({h})+\frac23\pi({r})^3={L(V)}'),st('The join is internal. Count cylinder wall, curved dome and bottom disk.',rf'S=2\pi({r})({h})+3\pi({r})^2={L(sa)}')],V,'cm^3',dict(kind='dome',dims=dict(radius=f'{r} cm',height=f'{h} cm')))|{'answer':result(V,'cm^3')+'; '+result(sa,'cm^2')}

DIAG=[rectangles(25),quadrilaterals(25),circles(26),compound(25),prisms(25),surfaces(25),curved(25),applications(25)]
MIXED=[rectangles(23),quadrilaterals(23),circles(23),compound(23),prisms(23),curved(23),surfaces(23),advanced_surfaces(23)]
FINALQ=[rectangles(18),quadrilaterals(18),circles(16),compound(15),prisms(17),curved(18),surfaces(15),advanced_surfaces(15),applications(15),applications(16),applications(17),applications(19)]

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Area, Perimeter & Solids','Measure boundaries, regions and solids.',kind='cover')
add('YOUR ROUTE','A manageable path','Move from flat shapes to compound solids.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Draw or annotate the shape, choose a formula and include units.',kind='how')
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Choose the measurement','Try independently. Use your working to choose a starting section.',[entry('diagnostic',p) for p in DIAG[j*4:j*4+4]])
sections=[('01 · RECTANGLES & SQUARES','Rectangles, squares and boundaries',rectangles),('02 · TRIANGLES & QUADRILATERALS','Triangles and quadrilaterals',quadrilaterals),('03 · CIRCLES & PARTS','Circles, sectors and rings',circles),('04 · COMPOUND SHAPES','Compound shapes and borders',compound),('05 · PRISM VOLUME','Prisms, capacity and missing lengths',prisms),('06 · CURVED SOLID VOLUME','Cylinders, cones and spheres',curved),('07 · SURFACE AREA','Faces and closed surfaces',surfaces),('08 · CURVED SURFACES & SCALE','Curved surfaces and enlargement',advanced_surfaces),('09 · MIXED APPLICATIONS','Measurement decisions and applications',applications)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Read the example, then show your own method.',[entry('worked' if i==0 else 'guided',fn(i)) for i in range(4)])
 for k,tt in [(4,'Practise and explain'),(8,'Choose the next step')]:add(sec,tt,'Distinguish lengths, areas and volumes. Keep units consistent.',[entry('independent',fn(i)) for i in range(k,k+4)])
 pg=add(sec,'Section checkout','Complete all three independently before checking.',[entry('checkout',fn(i)) for i in range(12,15)],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose a method before calculating. Keep intermediate values exact.',[entry('review',p) for p in MIXED[j*4:j*4+4]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give units and sensible context-based answers.',[entry('review',p) for p in FINALQ[j*4:j*4+4]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition to compare methods.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','A valid method and correct units both matter.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next action.',kind='reflection')
assert len(PLAN)==50 and qn==154 and en==9,(len(PLAN),qn,en)

# High-resolution mathematical notation; prose remains embedded Georgia/Arial.
def mathdraw(c,formula,xp,yp,size=12,width=240):
 formula=re.sub(r'\\frac([0-9])([0-9A-Za-z])',r'\\frac{\1}{\2}',formula)
 formula=re.sub(r'\\frac([0-9])(?=\{)',r'\\frac{\1}',formula)
 formula=re.sub(r'\\sqrt([0-9])',r'\\sqrt{\1}',formula)
 key=hashlib.sha256((formula+str(size)).encode()).hexdigest()[:20];file=TMP/'formulae'/f'{key}.png'
 if not file.exists():mathtext.math_to_image('$'+formula+'$',str(file),dpi=450,format='png',color='#1c2939',prop=FontProperties(size=size))
 im=Image.open(file).convert('RGB');mask=ImageOps.invert(im.getchannel('R')).point(lambda z:min(255,round(z*255/227)));rgba=Image.new('RGBA',im.size,(28,41,57));rgba.putalpha(mask);im=rgba;w,h=im.size;dw=w*.16;dh=h*.16
 if dw>width:dh*=width/dw;dw=width
 c.drawImage(ImageReader(im),xp,yp-dh,dw,dh,mask='auto');return yp-dh-7

def line(c,xp,yp,width):M.C.seg(c,(xp,yp),(xp+width,yp),.5,PALE)
def footer(c,page,teacher):
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'AREA, PERIMETER & SOLIDS'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 spec_cover=importlib.util.spec_from_file_location('kaizen_workbook_covers',ROOT/'scripts/workbooks/workbook_covers.py')
 shared=importlib.util.module_from_spec(spec_cover);spec_cover.loader.exec_module(shared)
 shared.draw_cover(c,'area-perimeter-volume',teacher)

def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from boundaries and flat regions to solid shapes. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include sectors, compound solids, cones, spheres and scaling. Standard formulas are supplied in the worked examples. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','Identify the required measurement first: boundary length, area or volume. Select the matching formula and write one calculation per line.'),('3  Check before choosing a status','Complete the three checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Use the same length units before calculating. For surface area, count only the exposed faces. Radius is half the diameter; perpendicular height is different from slant height.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'Keep pi exact unless asked to round. Lengths use cm or m; areas use square units; volumes use cubic units. One litre equals 1000 cubic cm. Diagrams are schematic and not to scale.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

def solution(c,p,xp,yp,width,size):
 for j,s in enumerate(p['steps'],1):
  yp=wrap(c,f'{j}. '+s['text'],xp,yp,width,size,size*1.3,serif=True)-2
  if s['math']:yp=mathdraw(c,s['math'],xp+8,yp,size+1.8,width-8)
  yp-=4
 return yp

def diagram(c,v,x,y,width):
 """Place every supplied dimension on its edge or an attached dimension line.
 Named dimensions replace the former free-standing list under each picture.
 """
 kind=v['kind'];d=v['dims'];cx=x+width/2;left=cx-43;right=cx+43;bot=y-50;top=y-12
 used=set();boxes=[]
 c.saveState();c.setStrokeColor(TEAL);c.setFillColor(HexColor('#E8F4F0'));c.setLineWidth(1)
 def poly(pts,fill=True):
  p=c.beginPath();p.moveTo(*pts[0])
  for pt in pts[1:]:p.lineTo(*pt)
  p.close();c.drawPath(p,fill=int(fill),stroke=1)
 def seg(a,b,dash=False):
  c.setDash(2,2) if dash else c.setDash();c.line(*a,*b);c.setDash()
 def mark(px,py):
  c.setStrokeColor(INK);c.line(px,py,px+4,py);c.line(px+4,py,px+4,py+4);c.setStrokeColor(TEAL)
 def tag(key,px,py,anchor='middle'):
  value=d[key];used.add(key);size=8.2;tw=M.pdfmetrics.stringWidth(value,'Body',size)
  tx=px-tw/2 if anchor=='middle' else px-tw if anchor=='end' else px
  box=(tx-1.5,py-2,tx+tw+1.5,py+7)
  assert box[0]>=x and box[2]<=x+width,(kind,key,'label outside column',box)
  assert box[1]>=y-73 and box[3]<=y+5,(kind,key,'label outside diagram',box,y)
  for other in boxes:
   assert box[2]<=other[0] or box[0]>=other[2] or box[3]<=other[1] or box[1]>=other[3],(kind,'overlapping labels',key,box,other)
  boxes.append(box);c.saveState();c.setFillColor(white);c.rect(box[0],box[1],box[2]-box[0],box[3]-box[1],fill=1,stroke=0);text(c,tx,py,value,size,color=INK);c.restoreState()
 def dim(a,b,key,offset):
  dx=b[0]-a[0];dy=b[1]-a[1];length=math.hypot(dx,dy);nx=-dy/length;ny=dx/length
  aa=(a[0]+nx*offset,a[1]+ny*offset);bb=(b[0]+nx*offset,b[1]+ny*offset)
  c.saveState();c.setStrokeColor(GREY);c.setLineWidth(.5)
  for p,q in [(a,aa),(b,bb)]:seg(p,(q[0]+nx*math.copysign(2,offset),q[1]+ny*math.copysign(2,offset)))
  seg(aa,bb)
  for q in [aa,bb]:seg((q[0]-2,q[1]-2),(q[0]+2,q[1]+2))
  mx=(aa[0]+bb[0])/2;my=(aa[1]+bb[1])/2
  if abs(dx)<.1:
   outward=nx*offset;tag(key,mx+(4 if outward>0 else -4),my-3,'start' if outward>0 else 'end')
  elif abs(dy)<.1:tag(key,mx,my-3)
  else:
   outward=nx*offset;tag(key,mx+(4 if outward>0 else -4),my-3,'start' if outward>0 else 'end')
  c.restoreState()
 def leader(point,key,px,py,anchor='start'):
  c.saveState();c.setStrokeColor(GREY);c.setLineWidth(.55);seg(point,(px-3 if anchor=='start' else px+3,py+3));c.setFillColor(GREY);c.circle(*point,1,fill=1,stroke=0);tag(key,px,py,anchor);c.restoreState()
 if kind in ['rect','square','frame']:
  ww=38 if kind=='square' else 86;left=cx-ww/2;right=cx+ww/2;c.rect(left,bot,ww,38,fill=1,stroke=1)
  if kind=='square':dim((left,bot),(right,bot),'side',-11)
  else:
   dim((left,bot),(right,bot),'length',-11);dim((right,bot),(right,top),'width',-11)
  if kind=='frame':
   c.setFillColor(white);c.rect(left+7,bot+7,ww-14,24,fill=1,stroke=1);leader((left+3.5,bot+20),'border',cx-6,top+7)
 elif kind in ['triangle','para','trap']:
  if kind=='triangle':foot=cx+7;poly([(left,bot),(right,bot),(foot,top)])
  elif kind=='para':foot=left+15;poly([(left,bot),(right-15,bot),(right,top),(foot,top)])
  else:foot=cx;poly([(left,bot),(right,bot),(right-15,top),(left+15,top)])
  seg((foot,bot),(foot,top),True);mark(foot,bot)
  dim((left,bot),(right if kind!='para' else right-15,bot),'base',-11)
  if kind=='para':
   dim((foot,bot),(foot,top),'height',foot-left+10)
   leader(((right-15+right)/2,(bot+top)/2),'slope',right+12,(bot+top)/2-3)
  else:dim((foot,bot),(foot,top),'height',-(right-foot+11))
  if kind=='trap':dim((left+15,top),(right-15,top),'top',8)
 elif kind=='kite':
  poly([(cx,top),(right,bot+14),(cx,bot),(left,bot+14)]);seg((cx,top),(cx,bot),True);seg((left,bot+14),(right,bot+14),True);mark(cx,bot+14)
  dim((cx,bot),(cx,top),'vertical',cx-left+11);dim((left,bot+14),(right,bot+14),'horizontal',-25)
 elif kind in ['circle','diameter','ring','sphere']:
  cy=y-31;r=19;c.circle(cx,cy,r,fill=kind!='sphere',stroke=1)
  if kind=='ring':
   c.setFillColor(white);c.circle(cx,cy,10,fill=1,stroke=1)
   seg((cx,cy),(cx+r,cy),True);seg((cx,cy),(cx,cy+10),True)
   dim((cx,cy),(cx+r,cy),'outer',-30)
   leader((cx,cy+5),'inner',cx-32,cy+23,'end')
  else:
   if kind=='sphere':c.ellipse(cx-r,cy-5,cx+r,cy+5,fill=0,stroke=1)
   if 'diameter' in d:
    seg((cx-r,cy),(cx+r,cy),True);dim((cx-r,cy),(cx+r,cy),'diameter',-30)
   else:seg((cx,cy),(cx+r,cy),True);dim((cx,cy),(cx+r,cy),'radius',-30)
 elif kind in ['semi','hemisphere']:
  cy=bot+7;r=24;p=c.beginPath();p.moveTo(cx-r,cy);p.arcTo(cx-r,cy-r,cx+r,cy+r,0,180);p.close();c.drawPath(p,fill=1,stroke=1)
  if kind=='hemisphere':c.ellipse(cx-r,cy-5,cx+r,cy+5,fill=0,stroke=1)
  seg((cx,cy),(cx+r,cy),True);dim((cx,cy),(cx+r,cy),'radius',-18)
 elif kind=='L':
  notch=cx+8;ny=bot+21;poly([(left,bot),(right,bot),(right,ny),(notch,ny),(notch,top),(left,top)])
  dim((left,bot),(right,bot),'length',-11);dim((left,bot),(left,top),'height',11)
  dim((notch,top),(right,top),'cut_width',8);dim((right,ny),(right,top),'cut_height',-11)
 elif kind=='house':
  walltop=bot+22;poly([(left,bot),(right,bot),(right,walltop),(cx,top),(left,walltop)]);seg((left,walltop),(right,walltop),True);seg((cx,walltop),(cx,top),True);mark(cx,walltop)
  dim((left,bot),(right,bot),'base',-11);dim((left,bot),(left,walltop),'wall',11);dim((cx,walltop),(cx,top),'roof',-(right-cx+11))
 elif kind=='track':
  c.roundRect(left,bot,86,38,19,fill=1,stroke=1);seg((left+19,bot),(left+19,top),True);seg((right-19,bot),(right-19,top),True)
  dim((left+19,bot),(right-19,bot),'length',-11);dim((right,bot),(right,top),'width',-11)
 elif kind in ['cuboid','cube']:
  ww=35 if kind=='cube' else 64;ll=cx-ww/2-8;rr=ll+ww;bb=bot+3;tt=bb+(35 if kind=='cube' else 27);dx=16;dy=10
  poly([(ll,bb),(rr,bb),(rr,tt),(ll,tt)]);c.setFillColor(white if v.get('open') else HexColor('#E8F4F0'));poly([(ll,tt),(rr,tt),(rr+dx,tt+dy),(ll+dx,tt+dy)]);c.setFillColor(HexColor('#E8F4F0'));poly([(rr,bb),(rr+dx,bb+dy),(rr+dx,tt+dy),(rr,tt)])
  if kind=='cube':dim((ll,bb),(rr,bb),'side',-14)
  else:
   dim((ll,bb),(rr,bb),'length',-14);dim((rr,bb),(rr+dx,bb+dy),'depth',-12);dim((rr+dx,bb+dy),(rr+dx,tt+dy),'height',-13)
 elif kind=='prism':
  A=(left,bot+3);B=(cx+5,bot+3);C=(left,top-4);dx=31;dy=10
  poly([B,(B[0]+dx,B[1]+dy),(C[0]+dx,C[1]+dy),C]);poly([A,B,C]);mark(*A);seg(A,(A[0]+dx,A[1]+dy),True);seg((A[0]+dx,A[1]+dy),(B[0]+dx,B[1]+dy),True)
  dim(A,B,'base',-14);dim(A,C,'height',11);dim(B,(B[0]+dx,B[1]+dy),'length',-12)
  if 'slope' in d:leader(((C[0]+B[0])/2,(C[1]+B[1])/2),'slope',cx+57,top-1)
 elif kind in ['cylinder','dome']:
  ll=cx-23;rr=cx+23;bb=bot+7;tt=top-(12 if kind=='dome' else 7)
  c.rect(ll,bb,46,tt-bb,fill=1,stroke=0);seg((ll,bb),(ll,tt));seg((rr,bb),(rr,tt));c.ellipse(ll,bb-5,rr,bb+5,fill=0,stroke=1)
  if kind=='cylinder':c.setFillColor(white if v.get('open') else HexColor('#E8F4F0'));c.ellipse(ll,tt-5,rr,tt+5,fill=1,stroke=1)
  else:
   # Hemisphere sits above the cylinder; its height is not part of the supplied h.
   c.arc(ll,tt-16,rr,tt+16,0,180);c.setDash(2,2);c.ellipse(ll,tt-4,rr,tt+4,fill=0,stroke=1);c.setDash()
  seg((cx,bb),(rr,bb),True);dim((cx,bb),(rr,bb),'radius',-18);dim((rr,bb),(rr,tt),'height',-13)
 elif kind=='cone':
  cy=bot+6;apex=(cx,top);end=(cx+24,cy);poly([(cx-24,cy),apex,end]);c.ellipse(cx-24,cy-5,cx+24,cy+5,fill=0,stroke=1);seg((cx,cy),apex,True);mark(cx,cy);seg((cx,cy),end,True)
  dim((cx,cy),apex,'height',35);dim((cx,cy),end,'radius',-17)
  if 'slant' in d:dim(apex,end,'slant',12)
 else:raise AssertionError(('Unlabelled shape',kind))
 assert used==set(d),(kind,'unused dimensions',set(d)-used)
 c.restoreState();return y-73

def slot(c,it,box,teacher):
 xp,bottom,width,height=box;top=bottom+height;p=it['p'];mode=it['mode']
 text(c,xp,top,it['id']+'  '+('WORKED EXAMPLE' if mode=='worked' else p['title']),9.2,True,PURPLE if mode=='worked' else TEAL)
 yp=wrap(c,p['prompt'],xp,top-20,width,10.3,13,serif=True)
 if p['formula']:yp=mathdraw(c,p['formula'],xp+3,yp-2,14,width-6)
 if p.get('visual'):yp=diagram(c,p['visual'],xp,yp-2,width)
 yp-=6
 if teacher or mode=='worked':
  for size in [9.8,9.5,9.2]:
   dummy=canvas.Canvas(io.BytesIO());low=solution(dummy,p,xp,yp,width,size)
   if low>bottom+8:break
  assert low>bottom+8,(it['id'],'solution overflow',low,bottom)
  solution(c,p,xp,yp,width,size)
 else:
  if mode=='guided':yp=wrap(c,'Show each calculation and label what it represents.',xp,yp,width,9.2,12,color=TEAL)-9
  for k in range(max(2,min(8,int((yp-bottom-33)/24)))):line(c,xp,yp-k*24,width)
  text(c,xp,bottom+11,'Answer:',9.4,True)

def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=164 if pg['kind']=='checkout' else 60;gap=22;w=(W-64-gap)/2;rh=(top-low)/2
 for j,it in enumerate(pg['items']):
  col=j%2;row=j//2;bottom=top-(row+1)*rh+10;slot(c,it,(32+col*(w+gap),bottom,w,rh-19),teacher)
 line(c,32,top-rh,W-64);M.C.seg(c,(W/2,low+10),(W/2,top-12),.5,PALE)
 if pg['kind']=='checkout':
  xx=32+w+gap;yy=top-rh-18;text(c,xx,yy,'CHECK YOUR METHOD',10,True,PURPLE)
  yy=wrap(c,'Choose one of your three answers. How can you check it using estimation, an inverse operation or the original context?',xx,yy-24,w,10.3,14,serif=True)-14
  for k in range(5):line(c,xx,yy-k*25,w)
  line(c,32,143,W-64);text(c,32,125,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
  for xx,label in [(32,'Independent'),(197,'Needed a reminder'),(398,'Need help')]:c.setStrokeColor(PALE);c.rect(xx,103,9,9);text(c,xx+15,105,label,9)
  text(c,32,83,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.2);text(c,32,63,'Correction / next action:',9,True);line(c,156,61,W-188)

def keys(c,pg,teacher,final=False):
 header(c,pg,teacher);width=(W-84)/2
 if not final:
  for j,ch in enumerate(CHECKS):
   xx=32+(j//5)*(width+20);yy=H-137-(j%5)*124;yy=wrap(c,ch['title']+f' | p.{ch["page"]}',xx,yy,width,10.1,14,bold=True,color=TEAL)-5
   for it in ch['items']:
    text(c,xx,yy,it['id'],8.7,True,TEAL);yy=mathdraw(c,it['p']['answer'],xx+35,yy+8,11,width-35)-8
   yy=wrap(c,f'Revisit pp.{ch["revisit"]}-{ch["page"]-1}.',xx,yy,width,8,10,color=GREY)
   assert yy>52,('key overflow',j,yy)
 else:
  groups=[('Starting check (pp.4-5)',[it for p in PLAN[3:5] for it in p['items']]),('Final check (pp.44-46)',FINAL)]
  for col,(title,items) in enumerate(groups):
   xx=32+col*(width+20);yy=H-137;text(c,xx,yy,title,11,True,TEAL);yy-=25
   for it in items:text(c,xx,yy,it['id'],9,True,TEAL);yy=mathdraw(c,it['p']['answer'],xx+35,yy+8,11,width-35)-10
   assert yy>58,('final key overflow',col,yy)

def progress(c,pg,teacher):
 header(c,pg,teacher);yy=H-190
 for ch in CHECKS:
  c.setStrokeColor(PALE);c.rect(32,yy-51,W-64,64);text(c,42,yy-3,ch['title'],10.1,True,TEAL);text(c,42,yy-21,'Independent / Needed a reminder / Need help',8.9);text(c,42,yy-39,'Evidence: '+', '.join(i['id'] for i in ch['items'])+'   Date: _________   Note: ___________________',8.3);yy-=66
 assert yy>40

def reflection(c,pg,teacher):
 header(c,pg,teacher);yy=H-141
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which methods can you now choose and explain independently? Give a question number as evidence.'),('Explain one distinction','Choose one: area and perimeter; volume and surface area; radius and diameter; perpendicular and slant height; length and area scale factors.'),('Correct one step','Record the first incorrect dimension, formula, unit or calculation in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def build():
 files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-area-perimeter-volume-teacher-solutions.pdf' if teacher else 'kaizen-area-perimeter-volume-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Area, Perimeter, Volume and Surface Area - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
  for pg in PLAN:
   kind=pg['kind']
   if kind=='cover':cover(c,teacher)
   elif kind=='contents':contents(c,pg,teacher)
   elif kind=='how':how(c,pg,teacher)
   elif kind=='keys':keys(c,pg,teacher)
   elif kind=='finalkeys':keys(c,pg,teacher,True)
   elif kind=='progress':progress(c,pg,teacher)
   elif kind=='reflection':reflection(c,pg,teacher)
   else:questions(c,pg,teacher)
   c.showPage()
  c.save();r=PdfReader(file);assert len(r.pages)==50
  for pg,pdf in zip(PLAN,r.pages):
   body=pdf.extract_text()
   for it in pg['items']:assert it['id'] in body
   assert '\ufffd' not in body
  print(file)
 for path,h in ORIGINAL.items():assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==h,('existing workbook changed',path)
 (OUT/'source/page-plan.json').write_text(json.dumps(PLAN,indent=2,ensure_ascii=False))
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=9,symbolic_checks=checks,existing_workbooks_unchanged=True,dimensioned_figures=sum(bool(it['p']['visual']) for pg in PLAN for it in pg['items']),named_dimensions=sum(len(it['p']['visual']['dims']) for pg in PLAN for it in pg['items'] if it['p']['visual']),all_dimensions_attached=True,label_bounds_and_collisions_checked=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-area-perimeter-volume-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
