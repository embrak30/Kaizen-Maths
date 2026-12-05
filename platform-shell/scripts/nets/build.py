"""Build convex solids, verified non-overlapping hinge nets and vector PDF templates."""
from pathlib import Path
import itertools,math,json,random,colorsys,sys
import numpy as np
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4,A3
ROOT=Path(__file__).resolve().parents[2]
def unit(v):return v/np.linalg.norm(v)
def hull(v):
 planes={}
 for a,b,c in itertools.combinations(range(len(v)),3):
  n=np.cross(v[b]-v[a],v[c]-v[a]);ln=np.linalg.norm(n)
  if ln<1e-8:continue
  n=n/ln;d=np.dot(n,v[a]);ds=v@n-d
  if max(ds)>1e-7 and min(ds)<-1e-7:continue
  if max(ds)>1e-7:n=-n;d=-d
  key=tuple(np.round(np.r_[n,d],6))
  planes[key]=(n,[i for i,p in enumerate(v) if abs(np.dot(n,p)-d)<1e-6])
 faces=[]
 for n,ids in planes.values():
  centre=np.mean(v[ids],axis=0);x=unit(v[ids[0]]-centre);y=np.cross(n,x)
  ids.sort(key=lambda i:math.atan2(np.dot(v[i]-centre,y),np.dot(v[i]-centre,x)))
  faces.append(ids)
 return sorted(faces,key=lambda f:tuple(sorted(f)))
def edges(faces):
 out={}
 for i,f in enumerate(faces):
  for a,b in zip(f,f[1:]+f[:1]):out.setdefault(tuple(sorted((a,b))),[]).append(i)
 return out
def rotation(a,b,theta):
 u=unit(b-a);x,y,z=u;K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);R=np.eye(3)+math.sin(theta)*K+(1-math.cos(theta))*(K@K);M=np.eye(4);M[:3,:3]=R;M[:3,3]=a-R@a;return M
def overlap(a,b):
 # Strict positive-area intersection; a shared boundary is allowed.
 for p in [a,b]:
  for x,y in zip(p,np.roll(p,-1,axis=0)):
   n=np.array([-(y-x)[1],(y-x)[0]]);pa=a@n;pb=b@n
   if min(max(pa),max(pb))-max(min(pa),min(pb))<1e-7:return False
 return True
def area(p):return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(p,np.roll(p,-1,axis=0))))/2

def make_net(v,faces,E,seed):
 rng=random.Random(seed);normals=[unit(np.cross(v[f[1]]-v[f[0]],v[f[2]]-v[f[0]])) for f in faces]
 root=max(range(len(faces)),key=lambda i:len(faces[i]));ex=unit(v[faces[root][1]]-v[faces[root][0]]);ey=np.cross(normals[root],ex);basis=np.array([ex,ey]);centre=np.mean(v[faces[root]],axis=0)
 def project(i,M):return ((M@np.c_[v[faces[i]],np.ones(len(faces[i]))].T).T[:,:3]-centre)@basis.T
 adj={i:[] for i in range(len(faces))}
 for edge,pair in E.items():
  assert len(pair)==2
  a,b=edge;axis=unit(v[b]-v[a])
  for p,c in [pair,pair[::-1]]:
   theta=math.atan2(np.dot(axis,np.cross(normals[c],normals[p])),np.dot(normals[c],normals[p]));adj[p].append((c,edge,theta,rotation(v[a],v[b],theta)))
 for attempt in range(500):
  placed={root:project(root,np.eye(4))};trans={root:np.eye(4)};tree=[]
  while len(placed)<len(faces):
   candidates=[]
   for p in list(placed):
    for c,edge,theta,R in adj[p]:
     if c in placed:continue
     M=trans[p]@R;poly=project(c,M)
     if any(overlap(poly,q) for q in placed.values()):continue
     allp=np.concatenate([*placed.values(),poly]);size=np.ptp(allp,axis=0);score=np.prod(size)*(1+rng.random()*.65)
     candidates.append((score,p,c,edge,theta,M,poly))
   if not candidates:break
   candidates.sort(key=lambda t:t[0]);_,p,c,edge,theta,M,poly=candidates[rng.randrange(min(4,len(candidates)))];placed[c]=poly;trans[c]=M;tree.append({'parent':p,'child':c,'edge':list(edge),'angle':theta})
  if len(placed)!=len(faces):continue
  hinges={tuple(t['edge']) for t in tree};seams=[];tabs=[];okay=True
  for k,(edge,pair) in enumerate((e,p) for e,p in E.items() if e not in hinges):
   a,b=edge;options=[]
   for face in pair:
    f=faces[face];i=f.index(a);j=f.index(b)
    if (i+1)%len(f)!=j:i,j=j,i
    p,q=placed[face][i],placed[face][j];d=q-p;normal=unit(np.array([d[1],-d[0]]))
    for depth in [.17,.13,.095,.07]:
     tab=np.array([p,q,q-d*.25+normal*np.linalg.norm(d)*depth,p+d*.25+normal*np.linalg.norm(d)*depth])
     if not any(overlap(tab,z) for z in placed.values()):options.append((face,tab,depth))
   found=next(((f,t,d) for f,t,d in options if not any(overlap(t,z['polygon']) for z in tabs)),None)
   if not found:okay=False;break
   face,tab,depth=found;tabs.append({'face':face,'edge':list(edge),'polygon':tab,'depth':depth,'seam':k+1});seams.append({'edge':list(edge),'faces':pair,'label':k+1})
  if okay:
   return {'root':root,'tree':tree,'flat':[placed[i].tolist() for i in range(len(faces))],'normals':[n.tolist() for n in normals],'basis':basis.tolist(),'origin':centre.tolist(),'tabs':[{**t,'polygon':t['polygon'].tolist()} for t in tabs],'seams':seams}
 raise RuntimeError('No valid flapped net found')
def prism(n):return np.array([[math.cos(2*math.pi*i/n),math.sin(2*math.pi*i/n),z] for z in [-.8,.8] for i in range(n)])
def pyramid(n):return np.array([[math.cos(2*math.pi*i/n),math.sin(2*math.pi*i/n),-.45] for i in range(n)]+[[0,0,1.15]])
phi=(1+math.sqrt(5))/2
ico=np.array([(0,a,b*phi) for a in [-1,1] for b in [-1,1]]+[(a,b*phi,0) for a in [-1,1] for b in [-1,1]]+[(b*phi,0,a) for a in [-1,1] for b in [-1,1]],float)
tetra=np.array([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],float);octa=np.r_[np.eye(3),-np.eye(3)];cube=np.array(list(itertools.product([-1,1],repeat=3)),float)
def trunc(v):return np.array([v[a]*2/3+v[b]/3 for a,b in edges(hull(v)) for a,b in [(a,b),(b,a)]])
dodeca=np.array([np.mean(ico[f],axis=0) for f in hull(ico)])
cubocta=np.array([(cube[a]+cube[b])/2 for a,b in edges(hull(cube))])
solids=[('cube','Cube',cube),('cuboid','Cuboid',cube*np.array([1.5,1,.7])),('triangular-prism','Triangular prism',prism(3)),('pentagonal-prism','Pentagonal prism',prism(5)),('hexagonal-prism','Hexagonal prism',prism(6)),('square-pyramid','Square-based pyramid',pyramid(4)),('pentagonal-pyramid','Pentagonal pyramid',pyramid(5)),('tetrahedron','Tetrahedron',tetra),('octahedron','Octahedron',octa),('dodecahedron','Dodecahedron',dodeca),('icosahedron','Icosahedron',ico),('cuboctahedron','Cuboctahedron',cubocta),('truncated-tetrahedron','Truncated tetrahedron',trunc(tetra)),('truncated-octahedron','Truncated octahedron',trunc(octa))]
colours=['#EF8A36','#2696BC','#9A70CA','#51A578','#DC6A86','#D5AD38']
def pdf(s,size,flaps,coloured=False):
 name=s['id']+'-'+size.lower()+('-flaps' if flaps else '-plain')+('-colour' if coloured else '')+'.pdf';file=ROOT/'assets/nets'/name;c=canvas.Canvas(str(file),pagesize=A4 if size=='A4' else A3);W,H=c._pagesize;c.setTitle(s['name']+' net — Kaizen Maths');c.setFont('Helvetica-Bold',18);c.drawString(30,H-40,s['name']+' · net');c.setFont('Helvetica',10);c.drawString(30,H-60,'Solid lines: cut    Dashed lines: fold    Match numbered seams.');c.drawString(30,H-76,('Glue flaps included. ' if flaps else 'No glue flaps. ')+f"{len(s['faces'])} faces · {size} · Print at 100% / actual size.")
 allp=np.array([p for f in s['net']['flat'] for p in f]+([p for t in s['net']['tabs'] for p in t['polygon']] if flaps else []));lo=allp.min(axis=0);hi=allp.max(axis=0);scale=min((W-70)/(hi[0]-lo[0]),(H-170)/(hi[1]-lo[1]));offset=np.array([(W-(hi[0]-lo[0])*scale)/2,62+(H-170-(hi[1]-lo[1])*scale)/2])-lo*scale
 def poly(points,fill):
  p=c.beginPath();p.moveTo(*(np.array(points[0])*scale+offset))
  for a in points[1:]:p.lineTo(*(np.array(a)*scale+offset))
  p.close();c.setFillColor(fill);c.drawPath(p,stroke=0,fill=1)
 def segment(a,b,dashed=False):
  c.setStrokeColorRGB(.15,.22,.28);c.setLineWidth(.65);c.setDash([3,2] if dashed else []);c.line(*(np.array(a)*scale+offset),*(np.array(b)*scale+offset));c.setDash([])
 for i,f in enumerate(s['net']['flat']):
  rgb=colorsys.hls_to_rgb(((i*137.508+18)%360)/360,.66,.64);face_colour='#'+''.join(f'{round(x*255):02x}' for x in rgb) if coloured else '#F4F7F9'
  poly(f,face_colour);centre=np.mean(f,axis=0)*scale+offset;c.setFillColorRGB(.2,.3,.35);c.setFont('Helvetica',9);c.drawCentredString(*centre,str(i+1))
 if flaps:
  for t in s['net']['tabs']:
   poly(t['polygon'],'#E5EAF0');p=t['polygon']
   for a,b in zip(p[1:],p[2:]+p[:1]):segment(a,b)
 hinges={tuple(t['edge']) for t in s['net']['tree']};tabmap={tuple(t['edge']):t['face'] for t in s['net']['tabs']};seen=set()
 for i,f in enumerate(s['faces']):
  for j,(a,b) in enumerate(zip(f,f[1:]+f[:1])):
   edge=tuple(sorted((a,b)));p=s['net']['flat'][i][j];q=s['net']['flat'][i][(j+1)%len(f)]
   if edge in hinges:
    if edge not in seen:segment(p,q,True);seen.add(edge)
   else:segment(p,q,flaps and tabmap.get(edge)==i)
 for seam in s['net']['seams']:
  for i in seam['faces']:
   f=s['faces'][i];a,b=seam['edge'];p=np.array(s['net']['flat'][i][f.index(a)]);q=np.array(s['net']['flat'][i][f.index(b)]);centre=np.mean(s['net']['flat'][i],axis=0);mid=(p+q)/2;label=mid+(centre-mid)*.16;pos=label*scale+offset;c.setFont('Helvetica-Bold',7);c.setFillColorRGB(.18,.26,.34);c.drawCentredString(*pos,'S'+str(seam['label']))
 c.setFillColorRGB(.25,.32,.36);c.setFont('Helvetica',9);c.drawString(30,37,f"Shortest solid edge when printed: {s['minEdge']*scale*25.4/72:.1f} mm. Surface area excludes glue flaps.");c.setFont('Helvetica',8);c.drawString(30,23,'Kaizen Maths · Permission granted for educational use. Fold all dashed lines before joining seams.');c.save();return name
if '--colour-only' in sys.argv:
 out=json.loads((ROOT/'tools/nets-explorer/solids.json').read_text())
 for s in out:
  for key,paper,flaps in [('a4flapsColour','A4',True),('a4plainColour','A4',False),('a3flapsColour','A3',True)]:s['pdfs'][key]=pdf(s,paper,flaps,True)
 (ROOT/'tools/nets-explorer/solids.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
 (ROOT/'tools/nets-explorer/solids.js').write_text('window.KaizenNetsData='+json.dumps(out,separators=(',',':'))+';\n')
 print('Added 42 colour PDFs; existing monochrome templates unchanged.');sys.exit()

out=[]
for index,(slug,name,v) in enumerate(solids):
 faces=hull(v);E=edges(faces);minedge=min(np.linalg.norm(v[a]-v[b]) for a,b in E);v=v/minedge
 net=make_net(v,faces,E,9810+index)
 areas=[area(np.array(f)) for f in net['flat']]
 s={'id':slug,'name':name,'vertices':v.tolist(),'faces':faces,'edges':[list(e) for e in E],'minEdge':1,'areas':areas,'area':sum(areas),'net':net}
 s['pdfs']={'a4flaps':pdf(s,'A4',True),'a4plain':pdf(s,'A4',False),'a3flaps':pdf(s,'A3',True),'a4flapsColour':pdf(s,'A4',True,True),'a4plainColour':pdf(s,'A4',False,True),'a3flapsColour':pdf(s,'A3',True,True)};out.append(s);print(slug,len(faces),'faces',len(net['tabs']),'non-overlapping flaps',flush=True)
(ROOT/'tools/nets-explorer/solids.json').write_text(json.dumps(out,separators=(',',':'))+'\n');(ROOT/'tools/nets-explorer/solids.js').write_text('window.KaizenNetsData='+json.dumps(out,separators=(',',':'))+';\n')
print('Built',len(out),'verified nets and',len(out)*6,'vector PDFs')
