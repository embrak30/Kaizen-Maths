"""50-page graphs and coordinate geometry workbook with exact symbolic checks and matching teacher pages.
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
OUT=ROOT/'output/pdf/graphs-coordinate-geometry-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/graphs-coordinate-geometry-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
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

# Exact arithmetic for worked solutions; graph data use named points and explicit scales.
xvar=S.Symbol('x')
def pair(x,y):return r'\left('+L(x)+','+L(y)+r'\right)'
def linear(m,c):return S.expand(S.sympify(m)*xvar+S.sympify(c))
def grid(window=(-6,6,-6,6),**kwargs):
 if tuple(window)==(-5,5,-10,10):kwargs=dict(unequal=True,ystep=2,**kwargs)
 return dict(window=list(window),**kwargs)
def problem(title,prompt,steps,answer,visual=None,formula=None,table=None):
 return task(title,prompt,formula,steps,answer,visual or grid())|dict(table=table)
def P(name,x,y):return [name,float(x),float(y)]
def line_spec(expr,name=''):return dict(expr=str(expr),name=name)
def chk_point(expr,pt):eq(S.sympify(expr).subs(xvar,pt[0]),pt[1])
def table_for(expr,xs):return dict(xs=xs,ys=[str(S.simplify(expr.subs(xvar,n))) for n in xs])

def coordinates(i):
 j=i%8;k=i//8
 if j==0:
  a=(-4+k,3);b=(2,-2-k);c=(0,4+k)
  return problem('Read ordered pairs','Write the coordinates of A, B and C. State which point lies on an axis.',[st('Read the horizontal coordinate before the vertical coordinate.',r'A='+pair(*a)+r',\quad B='+pair(*b)),st('A point on the vertical axis has x = 0.',r'C='+pair(*c))],r'A='+pair(*a)+r',\ B='+pair(*b)+r',\ C='+pair(*c)+r';\ C\ \mathrm{on\ y\!\ axis}',grid(points=[P('A',*a),P('B',*b),P('C',*c)]))
 if j==1:
  a=(-3,2+k);b=(4,-1-k);c=(-2,-4)
  return problem('Plot in different quadrants',f'Plot A(-3, {2+k}), B(4, {-1-k}) and C(-2, -4). Name the quadrant of each point.',[st('Move horizontally first, then vertically.'),st('Use the signs of x and y.',r'A:\mathrm{II},\quad B:\mathrm{IV},\quad C:\mathrm{III}')],r'A:\mathrm{II};\ B:\mathrm{IV};\ C:\mathrm{III}',grid(answerpoints=[P('A',*a),P('B',*b),P('C',*c)]))
 if j==2:
  a=(-3,2+k);wrong=(2+k,-3)
  return problem('Spot a swapped coordinate',f'A pupil plots A(-3, {2+k}) at P({2+k}, -3). Explain the mistake and plot A correctly.',[st('The pupil has reversed the coordinate order.'),st('Go 3 units left, then the positive y-distance up.',r'A='+pair(*a))],r'A='+pair(*a),grid(points=[P('P',*wrong)],answerpoints=[P('A',*a)]))
 if j==3:
  a=(-4,1+k);b=(2,1+k);c=(2,-3);d=(-4,-3)
  return problem('Complete an axis-aligned rectangle',f'A(-4, {1+k}), B(2, {1+k}) and C(2, -3) are consecutive rectangle vertices. Plot the missing vertex D and give its coordinates.',[st('D has the same x-coordinate as A and y-coordinate as C.',r'D='+pair(*d)),st('Check that opposite sides are horizontal or vertical.')],r'D='+pair(*d),grid(points=[P('A',*a),P('B',*b),P('C',*c)],segments=[[a,b],[b,c]],answerpoints=[P('D',*d)],answersegments=[[c,d],[d,a]]))
 if j==4:
  yy=-2-k
  return problem('All points on a horizontal line',f'Plot A(-4, {yy}) and B(3, {yy}). Draw the complete line through them and write its equation.',[st('Both points have the same y-coordinate.'),st('The x-coordinate can vary, but y stays fixed.',rf'y={yy}')],rf'y={yy}',grid(answerpoints=[P('A',-4,yy),P('B',3,yy)],answerlines=[line_spec(yy)]))
 if j==5:
  xx=2+k
  return problem('All points on a vertical line',f'Plot A({xx}, -3) and B({xx}, 4). Draw their line and write its equation.',[st('Both points have the same x-coordinate.'),st('A vertical line has equation x = constant.',rf'x={xx}')],rf'x={xx}',grid(answerpoints=[P('A',xx,-3),P('B',xx,4)],answerlines=[line_spec(f'x={xx}')]))
 if j==6:
  a=(-4,2+k);b=(3,2+k);c=(3,-3);d=(-4,-3)
  return problem('Coordinates and a boundary',f'A(-4, {2+k}), B(3, {2+k}), C(3, -3), D(-4, -3) form a rectangle. Find its perimeter in grid units.',[st('Find the horizontal and vertical lengths.',rf'w=3-(-4)=7,\quad h={2+k}-(-3)={5+k}'),st('Add all four sides.',rf'P=2(7+{5+k})={24+2*k}')],rf'{24+2*k}\ \mathrm{{units}}',grid(points=[P('A',*a),P('B',*b),P('C',*c),P('D',*d)],segments=[[a,b],[b,c],[c,d],[d,a]]))
 a=(-3,-2);b=(3,-2);c=(1+k,3)
 return problem('Coordinates and triangle area','Find the area of triangle ABC in square grid units. Use its horizontal base and perpendicular height.',[st('Read the base length and the vertical distance to C.',r'b=3-(-3)=6,\quad h=3-(-2)=5'),st('Use half base times height.',r'A=\frac12(6)(5)=15')],r'15\ \mathrm{square\ units}',grid(points=[P('A',*a),P('B',*b),P('C',*c)],segments=[[a,b],[b,c],[c,a]]))

def plotting(i):
 j=i%8;k=i//8
 specs=[(1,1),(2,-1),(-1,2),(R(1,2),-2),(0,3),(-2,1),(3,-2),(1,-3)]
 m,c=specs[j];c+=k;expr=linear(m,c);xs=[-2,-1,0,1,2] if m!=R(1,2) else [-4,-2,0,2,4]
 pts=[P(chr(65+n),v,expr.subs(xvar,v)) for n,v in enumerate(xs)];vs=grid((-6,6,-8,8),answerpoints=pts,answerlines=[line_spec(expr)])
 if j==4:
  return problem('A constant output',f'Complete the table for y = {c}, then plot the points and draw the line. Explain why the line is horizontal.',[st('Changing x does not change y.',rf'y={c}'),st('All five points have the same height.'),st('Join the points with a straight horizontal line.')],rf'y={c}\ \mathrm{{for\ all\ five\ inputs}}',vs,rf'y={L(expr)}',table_for(expr,xs))
 if j==5:
  return problem('Find the incorrect table entry',f'For the rule below, a pupil records ({xs[-1]}, {int(expr.subs(xvar,xs[-1]))+1}). Correct that entry, then complete the table and draw the graph.',[st('Substitute the input into the rule.',rf'y={m}({xs[-1]})+{c}={L(expr.subs(xvar,xs[-1]))}'),st('Correct the ordered pair.',pair(xs[-1],expr.subs(xvar,xs[-1]))),st('Plot the complete table and draw a straight line.')],pair(xs[-1],expr.subs(xvar,xs[-1])),vs,rf'y={L(expr)}',table_for(expr,xs))
 if j==6:
  chk_point(expr,(1,1+k))
  prompt='Complete the table and draw the line. Then decide whether the point shown below lies on it.'
  return problem('Test a point against a graph',prompt,[st('Complete the table by substitution.'),st('Substitute the point x-coordinate.',rf'y=3(1){"+"+str(c) if c>=0 else str(c)}={1+k}'),st('This matches its y-coordinate, so it lies on the line.')],r'\mathrm{Yes};\ '+pair(1,1+k),vs,rf'y={L(expr)},\quad P={pair(1,1+k)}',table_for(expr,xs))
 return problem('From a rule to a graph','Complete the table. Plot the five points, then draw the straight line through them.',[st('Substitute the first input; repeat for the other columns.',rf'y=({L(m)})({xs[0]})+({c})={L(expr.subs(xvar,xs[0]))}'),st('Plot each ordered pair using the same scale.'),st('Use a ruler to draw a straight line through the points.')],r'y:\ '+r',\ '.join(L(expr.subs(xvar,v)) for v in xs),vs,rf'y={L(expr)}',table_for(expr,xs))

def gradients(i):
 j=i%8;k=i//8
 cases=[((-3,-2),(1,4)),((-4,4),(2,-2)),((-3,2),(3,2)),((2,-4),(2,4)),((-4,-2),(4,2)),((-2,4),(2,-4)),((-3,-4),(1,4)),((-4,3),(2,0))]
 a,b=cases[j];a=(a[0],a[1]+k);b=(b[0],b[1]+k);dx=b[0]-a[0];dy=b[1]-a[1];expr=None if dx==0 else linear(R(dy,dx),a[1]-R(dy,dx)*a[0]);v=grid(points=[P('A',*a),P('B',*b)],segments=[[a,b]],answersegments=[[a,(b[0],a[1])],[(b[0],a[1]),b]])
 if dx==0:return problem('A vertical line has no finite gradient','Find the gradient of AB. Explain why it is not zero.',[st('The horizontal change is zero.',rf'\Delta x={b[0]}-{a[0]}=0'),st('The rise is non-zero; division by zero is undefined.'),st('Zero gradient belongs to a horizontal line, not a vertical line.')],r'\mathrm{undefined}',v)
 m=R(dy,dx);chk_point(expr,a);chk_point(expr,b)
 if j==6:
  prompt='A pupil uses horizontal change divided by vertical change for the gradient of AB. Explain the error and give the correct gradient.'
 else:prompt='Find the gradient of AB. Show the vertical change divided by the horizontal change.'
 steps=[st('Use the same point order for both differences.',rf'\Delta y={b[1]}-({a[1]})={dy},\quad\Delta x={b[0]}-({a[0]})={dx}'),st('Gradient is rise divided by run.',rf'm=\frac{{{dy}}}{{{dx}}}={L(m)}')]
 if j==2:steps.append(st('The vertical change is zero, so the line is horizontal.'))
 if j==7:steps.append(st('A negative gradient means y falls as x increases.'))
 return problem('Gradient as a rate of change',prompt,steps,r'm='+L(m),v)

def equations(i):
 j=i%8;k=i//8
 specs=[(2,1),(-1,3),(R(1,2),-2),(3,-1),(-2,2),(1,-3),(R(-1,2),2),(0,-2)]
 m,c=specs[j];c+=k;expr=linear(m,c);a=(-2,expr.subs(xvar,-2));b=(2,expr.subs(xvar,2));chk_point(expr,a);chk_point(expr,b)
 window=(-6,6,-8,8);v=grid(window,points=[P('A',*a),P('B',*b)],lines=[line_spec(expr,'l')]);ans='y='+L(expr)
 if j in [0,1]:
  return problem('Read a line equation','Use the graph to find the gradient and y-intercept. Write the equation of line l.',[st('Read the y-intercept.',rf'c={c}'),st('Use two points to find the gradient.',rf'm=\frac{{{L(b[1]-a[1])}}}{{4}}={L(m)}'),st('Substitute in y = mx + c.',ans)],ans,v)
 if j==2:
  return problem('A gradient and one point',f'A line has gradient one half and passes through A(-2, {L(a[1])}). Find its equation, then draw it.',[st('Start with the stated gradient.',r'y=\frac12 x+c'),st('Substitute the known point.',rf'{L(a[1])}=\frac12(-2)+c\quad\Rightarrow\quad c={c}'),st('Write the equation.',ans)],ans,grid(window,points=[P('A',*a)],answerlines=[line_spec(expr)]))
 if j==3:
  return problem('Two points define a line',f'Find the equation of the line through A(-2, {a[1]}) and B(2, {b[1]}). Draw it to check.',[st('Find the gradient.',rf'm=\frac{{{L(b[1]-a[1])}}}4={L(m)}'),st('Use either point to find c.',rf'{L(a[1])}=3(-2)+c\quad\Rightarrow\quad c={c}'),st('State the equation.',ans)],ans,grid(window,points=[P('A',*a),P('B',*b)],answerlines=[line_spec(expr)]))
 if j==4:
  return problem('Rearrange to reveal the gradient','Rearrange the equation into y = mx + c form. State its gradient and y-intercept, then draw the graph.',[st('Make y the subject.',ans),st('Read the coefficient of x and the constant.',rf'm=-2,\quad c={c}')],ans+r';\ m=-2,\ c='+str(c),grid(window,answerlines=[line_spec(expr)]),rf'2x+y={c}')
 if j==5:
  return problem('Do not swap m and c',f'A pupil says y = x {"+" if c>=0 else "-"} {abs(c)} has gradient {c} and y-intercept 1. Correct the statement and sketch the line.',[st('The coefficient of x is the gradient.',r'm=1'),st('The constant is the y-intercept.',rf'c={c}')],rf'm=1,\quad c={c}',grid(window,answerlines=[line_spec(expr)]),ans)
 if j==6:
  intercept=2*c
  return problem('Both intercepts','Find the x-intercept and y-intercept of the line. Plot them and draw the graph.',[st('At the x-intercept, set y = 0.',rf'0=-\frac12 x+{c}\quad\Rightarrow\quad x={intercept}'),st('At the y-intercept, set x = 0.',rf'y={c}')],pair(intercept,0)+r',\ '+pair(0,c),grid((-8,8,-8,8),answerpoints=[P('A',intercept,0),P('B',0,c)],answerlines=[line_spec(expr)]),ans)
 return problem('Horizontal line equation',f'Write the equation of the horizontal line through A(-2, {c}), and give its gradient.',[st('Every point has the same y-coordinate.',rf'y={c}'),st('There is no vertical change.',r'm=0')],rf'y={c},\quad m=0',grid(points=[P('A',*a)],answerlines=[line_spec(expr)]))

def parallels(i):
 j=i%8;k=i//8;c=1+k
 if j in [0,1,6]:
  m=2 if j==0 else R(-1,2) if j==1 else R(-3,2);pc=(-2 if j!=6 else 3)+k;expr=linear(m,c);target=linear(m,pc);pt=(2,target.subs(xvar,2));chk_point(target,pt)
  return problem('Parallel through a point',f'Line l has the equation below. Find the parallel line through P(2, {L(pt[1])}), and draw it.',[st('Parallel lines share their gradient.',r'm='+L(m)),st('Use P to find the new constant.',rf'{L(pt[1])}=({L(m)})(2)+b\quad\Rightarrow\quad b={pc}'),st('State the parallel line.',r'y='+L(target))],r'y='+L(target),grid((-6,6,-8,8),lines=[line_spec(expr,'l')],points=[P('P',*pt)],answerlines=[line_spec(target)]),r'l:\ y='+L(expr))
 if j in [2,3,7]:
  m=2 if j==2 else R(-1,2) if j==3 else -1;mp=-R(1)/m;pc=2-k;target=linear(mp,pc);pt=(2,target.subs(xvar,2));eq(m*mp,-1);chk_point(target,pt)
  return problem('Perpendicular through a point',f'Find the line perpendicular to l through P(2, {L(pt[1])}). Draw it to check.',[st('For two non-vertical perpendicular lines, gradients multiply to -1.',r'm_{new}='+L(mp)),st('Use P to find the constant.',rf'{L(pt[1])}=({L(mp)})(2)+b\quad\Rightarrow\quad b={pc}'),st('State the equation.',r'y='+L(target))],r'y='+L(target),grid((-6,6,-8,8),points=[P('P',*pt)],lines=[line_spec(linear(m,c),'l')],answerlines=[line_spec(target)]),r'l:\ y='+L(linear(m,c)))
 if j==4:
  return problem('Compare two gradients','Are these lines parallel, perpendicular or neither? Rearrange the second equation before deciding.',[st('Rearrange the second line.',rf'y=-\frac12 x+{c+1}'),st('Compare gradients.',r'2\times(-\frac12)=-1'),st('The lines are perpendicular.')],r'\mathrm{perpendicular}',grid((-6,6,-8,8),lines=[line_spec(linear(2,c),'l'),line_spec(linear(R(-1,2),c+1),'n')]),rf'l:\ y=2x+{c},\quad n:\ x+2y={2*(c+1)}')
 return problem('Horizontal and vertical lines',f'Find the equation of the line perpendicular to y = {c} through P(-3, 2). Draw it.',[st('A line perpendicular to a horizontal line is vertical.'),st('Every point on the new line has x = -3.',r'x=-3')],r'x=-3',grid(lines=[line_spec(c,'l')],points=[P('P',-3,2)],answerlines=[line_spec('x=-3')]))

def midpoint_distance(i):
 j=i%8;k=i//8;a=(-4, -2+k);b=(2, 2+k);mx=R(a[0]+b[0],2);my=R(a[1]+b[1],2);dist=S.sqrt((b[0]-a[0])**2+(b[1]-a[1])**2);eq((2*mx-a[0]),b[0]);eq((2*my-a[1]),b[1]);v=grid(points=[P('A',*a),P('B',*b)],segments=[[a,b]])
 if j==0:return problem('Midpoint of a segment','Find the midpoint M of AB. Plot M on the segment.',[st('Average the x-coordinates.',rf'x_M=\frac{{-4+2}}2=-1'),st('Average the y-coordinates.',rf'y_M=\frac{{{a[1]}+{b[1]}}}2={L(my)}')],r'M='+pair(mx,my),v|dict(answerpoints=[P('M',mx,my)]))
 if j==1:
  aa=(-3,1+k);bb=(4,4+k);mid=(R(1,2),R(5+2*k,2))
  return problem('A midpoint need not be a grid intersection',f'Find the midpoint of A(-3, {1+k}) and B(4, {4+k}). Give exact coordinates and plot it.',[st('Average each coordinate separately.',rf'M={pair(R(-3+4,2),R(5+2*k,2))}'),st('Half-grid coordinates are valid; do not round them.')],pair(*mid),grid(points=[P('A',*aa),P('B',*bb)],segments=[[aa,bb]],answerpoints=[P('M',*mid)]))
 if j==2:return problem('Recover a missing endpoint',f'A is (-4, {a[1]}) and the midpoint M is (-1, {L(my)}). Find B, then plot it.',[st('Twice the midpoint equals the endpoint sum.',r'B=2M-A'),st('Work coordinate by coordinate.',rf'x_B=2(-1)-(-4)=2,\quad y_B=2({L(my)})-({a[1]})={b[1]}')],r'B='+pair(*b),grid(points=[P('A',*a),P('M',mx,my)],answerpoints=[P('B',*b)],answersegments=[[a,b]]))
 if j in [3,4]:
  if j==4:a=(-3,-3+k);b=(3,5+k);dist=10
  v=grid((-7,7,-7,7),points=[P('A',*a),P('B',*b)],segments=[[a,b]],answersegments=[[a,(b[0],a[1])],[(b[0],a[1]),b]])
  return problem('Distance from a right triangle','Find the exact length AB. Use horizontal and vertical changes; do not subtract coordinate sums.',[st('Find the two perpendicular changes.',rf'\Delta x={b[0]-a[0]},\quad\Delta y={b[1]-a[1]}'),st('Apply Pythagoras.',rf'AB=\sqrt{{{(b[0]-a[0])**2}+{(b[1]-a[1])**2}}}={L(dist)}')],L(dist)+r'\ \mathrm{units}',v)
 if j==5:
  O=(-1,k);r=3;A=(-4,k);B=(2,k);eq((B[0]-A[0])/2,r)
  return problem('A circle from a diameter',f'A(-4, {k}) and B(2, {k}) are ends of a circle diameter. Find its centre and radius. Draw the circle.',[st('The centre is the midpoint of the diameter.',r'O='+pair(*O)),st('The radius is half AB.',r'r=\frac{6}{2}=3')],r'O='+pair(*O)+r',\quad r=3',grid(points=[P('A',*A),P('B',*B)],segments=[[A,B]],answerpoints=[P('O',*O)],answercircles=[[-1,k,3]]))
 if j==6:
  A=(-3,1+k);B=(3,5+k);C=(3,1+k);area=12
  return problem('Area and side length','Triangle ABC is shown. Find its area and the exact length AB.',[st('Read the perpendicular legs.',r'AC=6,\quad BC=4'),st('Find the area.',r'A=\frac12(6)(4)=12'),st('Find the sloping length.',r'AB=\sqrt{6^2+4^2}=2\sqrt{13}')],r'12\ \mathrm{square\ units};\quad AB=2\sqrt{13}',grid(points=[P('A',*A),P('B',*B),P('C',*C)],segments=[[A,B],[B,C],[C,A]]))
 return problem('Check a claimed midpoint',f'A pupil claims N(1, {L(my)}) is the midpoint of AB. Explain the error and give the correct midpoint.',[st('Average the x-coordinates, keeping the negative sign.',r'\frac{-4+2}{2}=-1'),st('Average the y-coordinates.',r'M='+pair(mx,my))],r'M='+pair(mx,my),v|dict(points=v['points']+[P('N',1,my)],answerpoints=[P('M',mx,my)]))

def intersections(i):
 j=i%8;k=i//8
 if j in [0,1,2,6]:
  m1,m2,ix,iy=[(1,-1,2,1),(2,-1,1,3),(R(1,2),-1,2,2),(2,R(1,2),2,3)][[0,1,2,6].index(j)];iy+=k;c1=iy-m1*ix;c2=iy-m2*ix;f=linear(m1,c1);g=linear(m2,c2);chk_point(f,(ix,iy));chk_point(g,(ix,iy))
  return problem('Where two lines meet','Estimate the intersection from the graph, then solve the equations exactly. Give one ordered pair.',[st('At the intersection, both y-values are equal.',L(f)+'='+L(g)),st('Collect x-terms and solve.',L(m1-m2)+'x='+L(c2-c1)+r'\quad\Rightarrow\quad x='+L(ix)),st('Substitute into either line.',r'y='+L(iy))],pair(ix,iy),grid((-6,6,-8,8),lines=[line_spec(f,'l'),line_spec(g,'n')],answerpoints=[P('I',ix,iy)]),r'l:\ y='+L(f)+r',\quad n:\ y='+L(g))
 if j==3:
  f=linear(1,1+k);g=linear(1,-2+k)
  return problem('No intersection','Explain why these two lines have no point of intersection. Confirm this algebraically.',[st('The gradients are equal and intercepts differ.'),st('Equating the expressions gives a false statement.',rf'x+{1+k}=x{str(-2+k) if -2+k<0 else "+"+str(-2+k)}\quad\Rightarrow\quad {1+k}={-2+k}'),st('The lines are distinct and parallel.')],r'\mathrm{no\ solution}',grid(lines=[line_spec(f,'l'),line_spec(g,'n')]),r'y='+L(f)+r',\quad y='+L(g))
 if j==4:
  f=linear(1,2+k)
  return problem('The same line twice','These equations describe two lines. How many common points do they have? Explain.',[st('Divide the second equation by 2.',r'y='+L(f)),st('Both equations are identical, so every point on the line is shared.')],r'\mathrm{infinitely\ many}',grid(lines=[line_spec(f,'l = n')]),r'y='+L(f)+rf',\quad2y=2x+{4+2*k}')
 if j==5:
  iy=1+k;f=linear(2,-3+k)
  return problem('A horizontal line meets a sloping line','Find the intersection exactly, then mark it on the graph.',[st('Use the horizontal line value for y.',rf'{iy}=2x{str(-3+k) if -3+k<0 else "+"+str(-3+k)}'),st('Solve for x.',r'x=2'),st('Pair x with the shared y-value.',pair(2,iy))],pair(2,iy),grid(lines=[line_spec(iy,'l'),line_spec(f,'n')],answerpoints=[P('I',2,iy)]),rf'y={iy},\quad y='+L(f))
 f=linear(-1,1+k);yy=3+k
 return problem('A vertical line meets a sloping line','Find the intersection of the two lines, then mark it on the graph.',[st('The vertical line fixes the x-coordinate.',r'x=-2'),st('Substitute into the other equation.',rf'y=-(-2)+{1+k}={yy}')],pair(-2,yy),grid(lines=[line_spec('x=-2','l'),line_spec(f,'n')],answerpoints=[P('I',-2,yy)]),r'x=-2,\quad y='+L(f))

def quadratics(i):
 j=i%8;k=i//8
 roots=[(-2,2),(-1,3),(-3,1),(-2,4),(-1,1),(-3,3),(-2,2),(-1,3)];a,b=roots[j];f=S.expand((xvar-a)*(xvar-b)+k);vertex_x=R(a+b,2);vertex_y=f.subs(xvar,vertex_x);window=(-5,5,-10,10);xs=list(range(a-1,b+2));tab=table_for(f,xs);v=grid(window,answerlines=[line_spec(f)],answerpoints=[P('V',vertex_x,vertex_y)])
 if j in [0,1,2]:
  return problem('Plot a quadratic curve','Complete the table and plot the points. Join them with a smooth curve, not straight chords. State the turning point.',[st('Substitute the first input; repeat for the other columns.',r'y='+L(f).replace('x','('+str(xs[0])+')')+'='+L(f.subs(xvar,xs[0]))),st('The turning point lies on the symmetry line.',r'V='+pair(vertex_x,vertex_y)),st('Draw a smooth U-shaped curve through the points.')],r'V='+pair(vertex_x,vertex_y),v,r'y='+L(f),tab)
 if j==3:
  actual_roots=S.solve(f,xvar);v=grid(window,lines=[line_spec(f,'f')],answerpoints=[P('A',float(actual_roots[0]),0),P('B',float(actual_roots[1]),0)])
  return problem('Read the roots','Use the graph to estimate the two solutions of y = 0. Then solve exactly by algebra.',[st('The roots are the x-values where the curve meets the horizontal axis.'),st('Factorise the quadratic.',r'0='+L(S.factor(f))),st('Set each factor equal to zero.',r'x='+r',\ '.join(L(z) for z in actual_roots))],r'x='+r',\ '.join(L(z) for z in actual_roots),v,r'y='+L(f))
 if j==4:return problem('The axis of symmetry','Read the turning point and write the equation of the axis of symmetry.',[st('Read the lowest point.',r'V='+pair(vertex_x,vertex_y)),st('The symmetry line is vertical through that point.',r'x='+L(vertex_x))],r'V='+pair(vertex_x,vertex_y)+r';\ x='+L(vertex_x),grid(window,lines=[line_spec(f,'f')],answerlines=[line_spec(f'x={vertex_x}')],answerpoints=[P('V',vertex_x,vertex_y)]))
 if j==5:
  g=f+3
  return problem('Move a curve vertically','The graph of f is shown. Sketch g(x) = f(x) + 3 on the same axes, and give its turning point.',[st('Add 3 to every y-coordinate.'),st('The x-coordinate of the turning point does not change.',r'V_g='+pair(vertex_x,vertex_y+3)),st('The curve keeps its shape.')],pair(vertex_x,vertex_y+3),grid(window,lines=[line_spec(f,'f')],answerlines=[line_spec(g)],answerpoints=[P('V',vertex_x,vertex_y+3)]),r'f(x)='+L(f))
 if j==6:
  # This case stays integer-factorable for the core sequence.
  A=(0,int(f.subs(xvar,0)));B=(3,int(f.subs(xvar,3)))
  return problem('Check plotted quadratic points',f'A pupil plots A(0, {A[1]+1}) and B(3, {B[1]}). Which point is incorrect? Correct it and sketch the curve.',[st('Substitute x = 0.',r'y='+L(f.subs(xvar,0))),st('Substitute x = 3.',r'y='+L(f.subs(xvar,3))),st('A is incorrect; B is correct.',r'A='+pair(*A))],r'A='+pair(*A),grid(window,points=[P('A?',0,A[1]+1),P('B',*B)],answerpoints=[P('A',*A)],answerlines=[line_spec(f)]),r'y='+L(f))
 g=S.expand(-f);maxy=g.subs(xvar,vertex_x)
 return problem('A downward-opening curve','Use the graph to state the maximum y-value and the x-coordinate where it occurs. Find the y-intercept.',[st('Read the highest point.',r'V='+pair(vertex_x,maxy)),st('Set x = 0 for the y-intercept.',r'y='+L(g.subs(xvar,0)))],r'\mathrm{maximum}\ '+L(maxy)+r'\ \mathrm{at}\ x='+L(vertex_x)+r';\ (0,'+L(g.subs(xvar,0))+')',grid(window,lines=[line_spec(g,'g')],answerpoints=[P('V',vertex_x,maxy)]))

def real_graphs(i):
 j=i%8;k=i//8
 if j==0:
  points=[[0,0],[2,60],[4,60],[6,0]]
  return problem('Distance from the start','A walker distance-from-start graph is shown. Find the outward speed, length of the stop and total distance travelled. Time is in minutes and distance in metres.',[st('Use rise divided by time for the outward leg.',r'v=60\div2=30\ \mathrm{m/min}'),st('The horizontal segment represents a stop.',r'4-2=2\ \mathrm{min}'),st('The return is another 60 metres, not a negative distance.',r'd=60+60=120\ \mathrm{m}')],r'30\ \mathrm{m/min};\ 2\ \mathrm{min};\ 120\ \mathrm{m}',grid((0,7,0,80),paths=[points],xstep=1,ystep=20,xlabel='Time (min)',ylabel='Distance from start (m)'))
 if j==1:
  f=linear(3,6+k)
  return problem('A fixed fee and a rate','A delivery charge C dollars is shown against distance d kilometres. Find the fixed fee, charge per km and charge for 5 km. The model is valid for the distances shown.',[st('Read the vertical intercept.',rf'\mathrm{{fee}}={6+k}'),st('Use the increase per kilometre.',r'\mathrm{rate}=3\ \mathrm{dollars/km}'),st('Add the fixed fee to the variable cost.',rf'C=3(5)+{6+k}={21+k}')],rf'\${6+k};\ \$3/\mathrm{{km}};\ \${21+k}',grid((0,7,0,30),lines=[line_spec(f)],answerpoints=[P('P',5,21+k)],xstep=1,ystep=5,xlabel='Distance (km)',ylabel='Charge ($)'))
 if j==2:
  initial=100+20*k;rate=20;end=initial/20
  return problem('A draining tank',f'A tank starts with {initial} litres and drains at 20 litres per minute. Draw volume V against time t until it is empty. State the emptying time.',[st('The volume decreases at a constant rate.',rf'V={initial}-20t'),st('Set the volume to zero.',rf'0={initial}-20t\quad\Rightarrow\quad t={int(end)}'),st('Stop the model at zero volume; negative volume is not physical.')],rf'V={initial}-20t,\quad0\leq t\leq{int(end)}',grid((0,8,0,160),answerpaths=[[[0,initial],[end,0]]],xstep=1,ystep=20,xlabel='Time (min)',ylabel='Volume (litres)'))
 if j==3:
  return problem('Compare two tariffs','Two taxi tariffs are A = 4 + 2d and B = 10 + d dollars for d kilometres. Find the break-even distance and the cheaper tariff for a 4 km journey.',[st('Set the charges equal.',r'4+2d=10+d\quad\Rightarrow\quad d=6'),st('Substitute d = 4 into both.',r'A=12,\quad B=14'),st('Tariff A is cheaper at 4 km.')],r'6\ \mathrm{km};\ \mathrm{A\ at\ 4\ km}',grid((0,9,0,25),lines=[line_spec('4+2*x','A'),line_spec('10+x','B')],answerpoints=[P('I',6,16)],xstep=1,ystep=5,xlabel='Distance (km)',ylabel='Charge ($)'))
 if j==4:
  return problem('Conversion graph and a reverse reading','A conversion graph uses 1 mile = 1.6 km. Draw it using 0 to 5 miles. Then convert 8 km to miles.',[st('Kilometres are 1.6 times miles.',r'k=1.6m'),st('For a reverse conversion, divide.',r'm=8\div1.6=5')],r'5\ \mathrm{miles}',grid((0,6,0,10),answerpaths=[[[0,0],[5,8]]],answerpoints=[P('P',5,8)],xstep=1,ystep=2,xlabel='Miles',ylabel='Kilometres'))
 if j==5:
  return problem('Temperature is not proportional to time','The graph shows temperature during a heating experiment. Find the temperature increase in the first 2 minutes and the mean rate of increase over the whole 6 minutes.',[st('Read the start and 2-minute values.',r'45-15=30\ \mathrm{degrees\ C}'),st('Use overall change divided by total time.',r'\frac{75-15}{6}=10\ \mathrm{degrees\ C/min}'),st('The non-zero initial temperature means temperature is not directly proportional to time.')],r'30\ \mathrm{degrees\ C};\ 10\ \mathrm{degrees\ C/min}',grid((0,7,0,90),paths=[[[0,15],[2,45],[4,60],[6,75]]],xstep=1,ystep=15,xlabel='Time (min)',ylabel='Temperature (degrees C)'))
 if j==6:
  return problem('Speed-time area','A vehicle travels at 6 m/s for 4 seconds, then slows uniformly to rest over the next 2 seconds. Use the graph to find its total distance.',[st('The first area is a rectangle.',r'd_1=6\times4=24\ \mathrm{m}'),st('The second area is a triangle.',r'd_2=\frac12(2)(6)=6\ \mathrm{m}'),st('Add both areas.',r'd=24+6=30\ \mathrm{m}')],r'30\ \mathrm{m}',grid((0,7,0,8),paths=[[[0,6],[4,6],[6,0]]],xstep=1,ystep=2,xlabel='Time (s)',ylabel='Speed (m/s)'))
 return problem('A graph is not a picture of a hill','The graph shows distance from home against time for a cyclist. On which interval is the cyclist stationary? When are they returning home? Explain why a downward segment does not mean travelling downhill.',[st('A horizontal segment has no change in distance.',r'2\leq t\leq3'),st('A falling distance from home means returning.',r'3<t\leq5'),st('The axes show distance and time, not terrain height.')],r'\mathrm{stopped}:2\!\!\leq t\leq3;\quad\mathrm{return}:3<t\leq5',grid((0,6,0,60),paths=[[[0,0],[2,40],[3,40],[5,0]]],xstep=1,ystep=10,xlabel='Time (min)',ylabel='Distance from home (m)'))

DIAG=[coordinates(8),plotting(8),gradients(9),midpoint_distance(8)]
MIXED=[equations(10),parallels(10),intersections(8),quadratics(12)]
FINALQ=[coordinates(15),gradients(15),equations(11),midpoint_distance(11),intersections(9),quadratics(15)]

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Graphs & Coordinate Geometry','From ordered pairs to connected graphs.',kind='cover')
add('YOUR ROUTE','A manageable path','Read, plot, calculate and explain.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Use the axis scales, label your points and check results in the original equations.',kind='how')
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Read the grid carefully','Try independently. Use your working to choose a starting section.',[entry('diagnostic',p) for p in DIAG[j*2:j*2+2]])
sections=[('01 · COORDINATES','Coordinates, axes and shapes',coordinates),('02 · PLOTTING LINES','Tables and straight-line graphs',plotting),('03 · GRADIENT','Gradient and changes',gradients),('04 · LINE EQUATIONS','Equations and intercepts',equations),('05 · LINE RELATIONSHIPS','Parallel and perpendicular lines',parallels),('06 · COORDINATE GEOMETRY','Midpoint, distance and shapes',midpoint_distance),('07 · INTERSECTIONS','Intersections and simultaneous equations',intersections),('08 · QUADRATIC GRAPHS','Quadratic curves and key features',quadratics),('09 · REAL-LIFE GRAPHS','Rates, journeys and graphical models',real_graphs)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Connect the graph with one clear calculation at a time.',[entry('worked',fn(0)),entry('guided',fn(1))])
 for k,tt in [(2,'Practise and explain'),(4,'Choose the next step')]:add(sec,tt,'Read the scales. Label the points or lines you use.',[entry('independent',fn(k)),entry('independent',fn(k+1))])
 pg=add(sec,'Section checkout','Complete both questions independently before checking.',[entry('checkout',fn(6)),entry('checkout',fn(7))],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose a method and check that the result agrees with the graph.',[entry('review',p) for p in MIXED[j*2:j*2+2]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Keep coordinates exact and include units when needed.',[entry('review',p) for p in FINALQ[j*2:j*2+2]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition to compare methods.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Check the graph, the calculation and the interpretation.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next action.',kind='reflection')
assert len(PLAN)==50 and qn==77 and en==9,(len(PLAN),qn,en)

# High-resolution mathematical notation; prose remains embedded Georgia/Arial.
def mathdraw(c,formula,xp,yp,size=12,width=240):
 formula=re.sub(r'\\frac([0-9])([0-9A-Za-z])',r'\\frac{\1}{\2}',formula)
 formula=re.sub(r'\\frac([0-9])(?=\{)',r'\\frac{\1}',formula)
 formula=re.sub(r'\\sqrt([0-9])',r'\\sqrt{\1}',formula)
 formula=re.sub(r'\\frac(\{[^{}]*\})([0-9])',r'\\frac\1{\2}',formula)
 key=hashlib.sha256((formula+str(size)).encode()).hexdigest()[:20];file=TMP/'formulae'/f'{key}.png'
 if not file.exists():mathtext.math_to_image('$'+formula+'$',str(file),dpi=450,format='png',color='#1c2939',prop=FontProperties(size=size))
 im=Image.open(file).convert('RGB');mask=ImageOps.invert(im.getchannel('R')).point(lambda z:min(255,round(z*255/227)));rgba=Image.new('RGBA',im.size,(28,41,57));rgba.putalpha(mask);im=rgba;w,h=im.size;dw=w*.16;dh=h*.16
 if dw>width:dh*=width/dw;dw=width
 c.drawImage(ImageReader(im),xp,yp-dh,dw,dh,mask='auto');return yp-dh-7

def line(c,xp,yp,width):M.C.seg(c,(xp,yp),(xp+width,yp),.5,PALE)
def footer(c,page,teacher):
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'GRAPHS & COORDINATES'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 spec_cover=importlib.util.spec_from_file_location('kaizen_workbook_covers',ROOT/'scripts/workbooks/workbook_covers.py')
 shared=importlib.util.module_from_spec(spec_cover);spec_cover.loader.exec_module(shared)
 shared.draw_cover(c,'graphs-coordinate-geometry',teacher)

def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from ordered pairs to connected graphs and coordinate methods. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include negative-reciprocal gradients, exact distances, quadratic curves and speed-time area. The worked examples show the required methods. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','Read an ordered pair horizontally first, then vertically. For a gradient, divide vertical change by horizontal change, keeping the point order consistent.'),('3  Check before choosing a status','Complete both checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Grids used for geometric lengths have equal unit lengths on both axes. A horizontal line has zero gradient; a vertical line has undefined gradient. Real-life graphs can use different units on each axis.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'Grid scales are printed on every graph; quadratic and real-life graphs may use different axis scales. Coordinates can be fractions. Leave distances as exact square roots when requested. Join line plots with a ruler and quadratic plots with a smooth curve. Teacher graphs add solution constructions in purple.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

def solution(c,p,xp,yp,width,size):
 for j,s in enumerate(p['steps'],1):
  yp=wrap(c,f'{j}. '+s['text'],xp,yp,width,size,size*1.3,serif=True)-2
  if s['math']:yp=mathdraw(c,s['math'],xp+8,yp,size+1.8,width-8)
  yp-=4
 return yp

def graph(c,v,box,teacher):
 bx,by,bw,bh=box;xmin,xmax,ymin,ymax=v['window'];xs=v.get('xstep',1);ys=v.get('ystep',1)
 assert xmin<xmax and ymin<ymax
 # Coordinate geometry uses the same physical length for one unit on both axes.
 world='xlabel' in v
 usable_w=bw-42;usable_h=bh-36
 if world or v.get('unequal'):gw,gh=usable_w,usable_h
 else:
  unit=min(usable_w/(xmax-xmin),usable_h/(ymax-ymin));gw=unit*(xmax-xmin);gh=unit*(ymax-ymin)
 assert min(gw,gh)>=90,('grid too small',v['window'],box)
 left=bx+27+(usable_w-gw)/2;bottom=by+20+(usable_h-gh)/2;right=left+gw;top=bottom+gh
 def loc(px,py):return left+(float(px)-xmin)*gw/(xmax-xmin),bottom+(float(py)-ymin)*gh/(ymax-ymin)
 def ranges(a,b,step):return [a+n*step for n in range(int(round((b-a)/step))+1)]
 def label(s,px,py,size=7.3,anchor='middle',color=INK):
  w=M.pdfmetrics.stringWidth(str(s),'Body',size);tx=px-w/2 if anchor=='middle' else px-w if anchor=='end' else px
  text(c,tx,py,str(s),size,color=color)
 c.saveState();c.setStrokeColor(HexColor('#CED8E0'));c.setLineWidth(.35)
 for xx in ranges(xmin,xmax,xs):a=loc(xx,ymin);b=loc(xx,ymax);c.line(*a,*b)
 for yy in ranges(ymin,ymax,ys):a=loc(xmin,yy);b=loc(xmax,yy);c.line(*a,*b)
 c.setStrokeColor(HexColor('#8C9DA9'));c.setLineWidth(.6);c.rect(left,bottom,gw,gh,fill=0,stroke=1)
 c.setStrokeColor(INK);c.setLineWidth(.85)
 if ymin<=0<=ymax:c.line(*loc(xmin,0),*loc(xmax,0))
 if xmin<=0<=xmax:c.line(*loc(0,ymin),*loc(0,ymax))
 # Tick values sit just outside the plot, so point labels cannot cover them.
 for xx in ranges(xmin,xmax,xs):label(int(xx) if float(xx).is_integer() else xx,loc(xx,ymin)[0],bottom-11)
 for yy in ranges(ymin,ymax,ys):label(int(yy) if float(yy).is_integer() else yy,left-5,loc(xmin,yy)[1]-2.5,anchor='end')
 if world:
  label(v['xlabel'],(left+right)/2,by+1,8);label(v['ylabel'],left,top+7,7.5,'start')
 else:label('x',right+8,loc(xmax,0)[1]-2,8);label('y',loc(0,ymax)[0],top+7,8)
 clip=c.beginPath();clip.rect(left,bottom,gw,gh);c.clipPath(clip,stroke=0,fill=0)
 def path(points,color,width=1.4,dash=False):
  if len(points)<2:return
  c.setStrokeColor(color);c.setLineWidth(width);c.setDash(3,2) if dash else c.setDash();p=c.beginPath();p.moveTo(*loc(*points[0]))
  for q in points[1:]:p.lineTo(*loc(*q))
  c.drawPath(p,stroke=1,fill=0);c.setDash()
 curve_labels=[]
 def curve(spec,color):
  expr=spec['expr']
  if expr.startswith('x='):
   xx=float(S.sympify(expr[2:]));pts=[[xx,ymin],[xx,ymax]]
  else:
   func=S.lambdify(xvar,S.sympify(expr),'math');pts=[[xmin+(xmax-xmin)*n/240,func(xmin+(xmax-xmin)*n/240)] for n in range(241)]
  path(pts,color)
  if spec.get('name'):
   visible=[q for q in pts if xmin+.7*xs<q[0]<xmax-.7*xs and ymin+.8*ys<q[1]<ymax-.8*ys]
   if visible:curve_labels.append((spec['name'],visible[int(len(visible)*.75)],color))
 for n,spec in enumerate(v.get('lines',[])):curve(spec,TEAL if n%2==0 else PURPLE)
 for pts in v.get('paths',[]):path(pts,TEAL)
 for pts in v.get('segments',[]):path(pts,TEAL)
 if teacher:
  for spec in v.get('answerlines',[]):curve(spec,PURPLE)
  for pts in v.get('answerpaths',[]):path(pts,PURPLE)
  for pts in v.get('answersegments',[]):path(pts,GREY,.9,True)
  for xx,yy,r in v.get('answercircles',[]):path([[xx+r*math.cos(t*math.pi/90),yy+r*math.sin(t*math.pi/90)] for t in range(181)],PURPLE)
 c.restoreState()
 # Labels are outside clipping but bounded inside the plotted grid.
 occupied=[];allpts=v.get('points',[])+(v.get('answerpoints',[]) if teacher else []);dedup={tuple(p):p for p in allpts};allpts=list(dedup.values())
 for name,xx,yy in allpts:
  assert xmin<=xx<=xmax and ymin<=yy<=ymax,('point outside grid',name,xx,yy,v['window'])
  px,py=loc(xx,yy);c.setFillColor(PURPLE if teacher and [name,xx,yy] in v.get('answerpoints',[]) else TEAL);c.circle(px,py,2.4,fill=1,stroke=0)
 def named(name,point,color):
  px,py=loc(*point);size=8.2;tw=M.pdfmetrics.stringWidth(name,'Bold',size)
  for ox,oy in [(6,6),(6,-14),(-tw-6,6),(-tw-6,-14),(10,-4),(-tw-10,-4),(3,13),(-tw-3,-20)]:
   box=(px+ox-1,py+oy-2,px+ox+tw+1,py+oy+8)
   if box[0]<left+1 or box[2]>right-1 or box[1]<bottom+1 or box[3]>top-1:continue
   if any(not(box[2]<q[0] or box[0]>q[2] or box[3]<q[1] or box[1]>q[3]) for q in occupied):continue
   if any(box[0]-2<=loc(p[1],p[2])[0]<=box[2]+2 and box[1]-2<=loc(p[1],p[2])[1]<=box[3]+2 for p in allpts):continue
   occupied.append(box);c.setFillColor(white);c.rect(box[0],box[1],box[2]-box[0],box[3]-box[1],fill=1,stroke=0);text(c,px+ox,py+oy,name,size,True,color);return
  raise AssertionError(('No clear point label position',name,point,v))
 for name,xx,yy in allpts:named(name,(xx,yy),INK)
 for name,point,color in curve_labels:named(name,point,color)

def tabledraw(c,tab,x,y,width,teacher):
 cols=len(tab['xs'])+1;cw=width/cols;rh=17
 for row in range(2):
  for col in range(cols):
   c.setStrokeColor(PALE);c.setFillColor(HexColor('#F1F6F6') if col==0 else white);c.setLineWidth(.6);c.rect(x+col*cw,y-(row+1)*rh,cw,rh,fill=1,stroke=1)
   value=('x' if row==0 else 'y') if col==0 else str(tab['xs'][col-1]) if row==0 else tab['ys'][col-1] if teacher else ''
   w=M.pdfmetrics.stringWidth(value,'Body',8.2);text(c,x+col*cw+(cw-w)/2,y-(row+1)*rh+5,value,8.2)
 return y-2*rh-13

def slot(c,it,top,bottom,teacher):
 p=it['p'];mode=it['mode'];show=teacher or mode=='worked';ac=PURPLE if mode=='worked' else TEAL
 text(c,32,top,it['id']+'  '+p['title'],10,True,ac)
 c.setFont('Bold',7.7);c.setFillColor(ac);c.drawRightString(W-32,top,{'worked':'WORKED EXAMPLE','guided':'HAVE A GO','independent':'INDEPENDENT','diagnostic':'STARTING CHECK','checkout':'CHECKOUT','review':'MIXED REVIEW'}[mode])
 yy=wrap(c,p['prompt'],32,top-21,W-64,10.6,14,serif=True)
 if p['formula']:yy=mathdraw(c,p['formula'],35,yy-1,12,W-70)
 yy-=4;gh=yy-bottom-18;assert gh>=153,(it['id'],'grid area too small',gh)
 graph(c,p['visual'],(32,bottom+10,235,gh),show)
 xp=290;rw=W-xp-32;yp=yy-6
 if p.get('table'):yp=tabledraw(c,p['table'],xp,yp,rw,show)
 if show:
  for size in [10.1,9.8,9.5]:
   dummy=canvas.Canvas(io.BytesIO());low=solution(dummy,p,xp,yp,rw,size)
   if low>bottom+13:break
  assert low>bottom+13,(it['id'],'solution overflow',low,bottom)
  solution(c,p,xp,yp,rw,size)
 else:
  if mode=='guided':yp=wrap(c,'Mark known points first. Show how the graph and your calculation agree.',xp,yp,rw,9.8,13,color=TEAL)-12
  else:text(c,xp,yp,'Working and reasoning:',9.3,True,TEAL);yp-=22
  for j in range(max(2,min(7,int((yp-bottom-42)/24)))):line(c,xp,yp-j*24,rw)
  text(c,xp,bottom+18,'Answer:',9.7,True)

def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=161 if pg['kind']=='checkout' else 60;half=(top-low)/2
 for j,it in enumerate(pg['items']):slot(c,it,top-j*half-9*j,top-(j+1)*half+9,teacher)
 line(c,32,top-half,W-64)
 if pg['kind']=='checkout':
  line(c,32,142,W-64);text(c,32,124,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
  for xx,label in [(32,'Independent'),(197,'Needed a reminder'),(398,'Need help')]:c.setStrokeColor(PALE);c.rect(xx,102,9,9);text(c,xx+15,104,label,9)
  text(c,32,82,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.2);text(c,32,62,'Correction / next action:',9,True);line(c,156,60,W-188)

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
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which graphs can you now read, plot or use independently? Give a question number as evidence.'),('Explain one distinction','Choose one: horizontal and vertical lines; gradient and intercept; midpoint and distance; a quadratic root and a turning point; distance-time and speed-time graphs.'),('Correct one step','Record the first incorrect coordinate, scale, gradient or calculation in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def verify_graph_data():
 checked=0
 for pg in PLAN:
  for item in pg['items']:
   p=item['p'];v=p['visual'];curves=v.get('lines',[])+v.get('answerlines',[])
   if p.get('table'):
    candidates=[S.sympify(q['expr']) for q in curves if not q['expr'].startswith('x=')]
    assert candidates,('table has no rule',item['id'])
    for xx,yy in zip(p['table']['xs'],p['table']['ys']):
     assert any(S.simplify(f.subs(xvar,xx)-S.sympify(yy))==0 for f in candidates),(item['id'],'table mismatch',xx,yy)
     checked+=1
   for name,xx,yy in v.get('answerpoints',[]):
    if curves:
     matches=[]
     for q in curves:
      if q['expr'].startswith('x='):matches.append(abs(xx-float(S.sympify(q['expr'][2:])))<1e-9)
      else:matches.append(abs(float(S.sympify(q['expr']).subs(xvar,xx))-yy)<1e-9)
     assert any(matches),(item['id'],'solution point not on a curve',name,xx,yy)
     checked+=1
   if not v.get('unequal') and 'xlabel' not in v:
    assert v.get('xstep',1)==v.get('ystep',1)
 # Independent checks for context questions and exact coordinate geometry.
 eq(sum(abs(b[1]-a[1]) for a,b in zip([[0,0],[2,60],[4,60]],[[2,60],[4,60],[6,0]])),120)
 eq(R(6+6,2)*4+R(6+0,2)*2,30)
 eq((75-15)/6,10)
 eq((S.Symbol('d')+10).subs('d',6),(2*S.Symbol('d')+4).subs('d',6))
 return checked

def build():
 graph_checks=verify_graph_data();files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-graphs-coordinate-geometry-teacher-solutions.pdf' if teacher else 'kaizen-graphs-coordinate-geometry-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Graphs and Coordinate Geometry - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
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
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=9,symbolic_checks=checks,graph_data_checks=graph_checks,existing_workbooks_unchanged=True,graphed_tasks=sum(bool(it['p']['visual']) for pg in PLAN for it in pg['items']),all_grids_scaled_and_labelled=True,label_bounds_and_collisions_checked=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-graphs-coordinate-geometry-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
