"""Original Kaizen Maths reusable ident. Real site captures; no voice.
Run: python render.py (requirements: pillow numpy imageio-ffmpeg).
"""
from pathlib import Path
import json, math, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parent.parent
W,H,FPS=1920,1080,30
CFG=json.loads((ROOT/'project/style.json').read_text())
INK='#192235'; PURPLE='#6f4cc3'; TEAL='#13b8b5'; PAPER='#f6f7fb'
FONT='/System/Library/Fonts/Supplemental/Arial.ttf'
BOLD='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
def font(n,b=False): return ImageFont.truetype(BOLD if b else FONT,n)
def ease(t): return 1-(1-max(0,min(1,t)))**3
def text(im,xy,s,n=40,color=INK,b=False):ImageDraw.Draw(im).text(xy,s,font=font(n,b),fill=color,stroke_width=0)
def center(im,y,s,n,color=INK,b=False):
 d=ImageDraw.Draw(im); box=d.textbbox((0,0),s,font=font(n,b));text(im,((W-(box[2]-box[0]))/2,y),s,n,color,b)
def bg(t):
 im=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(im)
 # Restrained structural graphic: one teal track and one purple plane.
 d.polygon([(W-410,0),(W,0),(W,H),(W-110,H)],fill='#eeebf7')
 d.rectangle((0,0,12,H),fill=PURPLE)
 return im
ASSETS={}
CROPS={'nets-solid':(260,255,940,710),'nets-unfolded':(145,250,1025,700),'unit-circle':(23,278,1421,735),'counting-stars':(284,321,1391,662),'fraction-original':(170,302,995,682),'fraction-combined':(170,302,995,682),'pythagoras':(29,249,1108,705),'circle-sectors':(150,320,1000,580),'circle-rearranged':(150,320,1000,580),'worksheet':(467,60,1260,693),'solutions':(466,60,1256,693)}
for name,box in CROPS.items():
 src=Image.open(ROOT/'captures'/f'{name}.jpg').convert('RGB');ASSETS[name]=src.crop(box)
for nm in ['worksheet','solutions']:
 ASSETS[nm]=Image.open(ROOT/'captures'/f'{nm}-full.png').convert('RGB')
def panel(im,name,box,z=1):
 x,y,w,h=map(int,box);src=ASSETS[name]; sw,sh=src.size
 # Preserve aspect ratio. Crop only to focus on the actual tool diagram/page.
 ratio=(min(w/sw,h/sh) if name in ['worksheet','solutions','nets-solid','nets-unfolded','unit-circle','counting-stars'] else max(w/sw,h/sh)*z); rw,rh=round(sw*ratio),round(sh*ratio)
 resized=src.resize((rw,rh),Image.Resampling.LANCZOS)
 crop=Image.new('RGB',(w,h),'white');crop.paste(resized,((w-rw)//2,(h-rh)//2))
 shadow=Image.new('RGBA',(w+80,h+80));ImageDraw.Draw(shadow).rounded_rectangle((40,40,w+40,h+40),radius=10,fill=(20,30,50,42));shadow=shadow.filter(ImageFilter.GaussianBlur(18));im.paste(shadow,(x-40,y-26),shadow)
 im.paste(crop,(x,y));ImageDraw.Draw(im).rectangle((x,y,x+w,y+h),outline='#d9dce6',width=2)
def smallbrand(im):
 text(im,(105,65),'KAIZEN MATHS',27,TEAL,True)
def wordblock(im,lines,y=277):
 for i,s in enumerate(lines):text(im,(105,y+i*94),s,78,INK,True)
def toolscene(t,name,lines,tag):
 im=bg(t);smallbrand(im);wordblock(im,lines)
 text(im,(108,690),tag,25,'#62677a')
 # Large right-hand teaching diagram, framing the same genuine image throughout.
 panel(im,name,(660,242,1160,520),1+0.018*t)
 return im
def logo(im,cx,cy,size=148):
 # Faithful rendering of the application's official favicon geometry and colors.
 a=np.linspace(0,1,size); xx,yy=np.meshgrid(a,a);u=(xx+yy)/2
 c1=np.array([111,76,195]);c2=np.array([19,184,181]);arr=(c1[None,None,:]*(1-u[:,:,None])+c2[None,None,:]*u[:,:,None]).astype('uint8')
 mark=Image.fromarray(arr).convert('RGBA');mask=Image.new('L',(size,size));ImageDraw.Draw(mask).rounded_rectangle((0,0,size-1,size-1),radius=int(size*18/64),fill=255);mark.putalpha(mask)
 d=ImageDraw.Draw(mark);f=font(round(size*.60),True);bbox=d.textbbox((0,0),'K',font=f);d.text(((size-(bbox[2]-bbox[0]))/2,(size-(bbox[3]-bbox[1]))/2-bbox[1]),'K',font=f,fill='white')
 im.paste(mark,(round(cx-size/2),round(cy-size/2)),mark)
def endcard(t,outro=False):
 im=bg(t); p=ease(t/.7); offset=round((1-p)*24)
 logo(im,W/2,333+offset,150)
 center(im,457+offset,'Kaizen Maths',104,INK,True)
 center(im,605+offset,'Explore. Teach. Practise.',41,'#60677b')
 d=ImageDraw.Draw(im);line=int(280*ease((t-.25)/.65));d.line((W/2-line/2,711,W/2+line/2,711),fill=TEAL,width=5)
 center(im,765,'www.kaizenmaths.com',46,PURPLE,True)
 return im
CUTS=[0,2,4,5.5,7,9,10.5,12,14,16]
def frame(t):
 if t<2:return endcard(t)
 if t<4:return toolscene(t-2,'fraction-original' if t<2.95 else 'fraction-combined',['Make the','maths','visible.'],'FRACTION SNAP')
 if t<5.5:return toolscene(t-4,'pythagoras',['Show why','it works.'],'VISUAL PROOFS')
 if t<7:return toolscene(t-5.5,'circle-sectors' if t<6.2 else 'circle-rearranged',['Explore','the idea.'],'AREA BY REARRANGEMENT')
 if t<9:return toolscene(t-7,'nets-solid' if t<8 else 'nets-unfolded',['Unfold','a new','perspective.'],'SOLID TO NET')
 if t<10.5:return toolscene(t-9,'counting-stars',['Build','number','sense.'],'BUILD, ADD & TAKE AWAY')
 if t<12:return toolscene(t-10.5,'unit-circle',['Connect','the ideas.'],'THE UNIT CIRCLE')
 if t<14:
  im=bg(t);smallbrand(im);wordblock(im,['Ready for','your next','lesson.'],240)
  p=ease((t-12)/.4);panel(im,'worksheet',(760+int(50*(1-p)),190,560,650),1)
  if t>=12.7:
   q=ease((t-12.7)/.4);panel(im,'solutions',(1190+int(100*(1-q)),290,590,650),1)
  text(im,(108,690),'QUESTIONS + WORKED SOLUTIONS',24,'#62677a');return im
 return endcard(t-14)
def music(seconds,outro=False):
 sr=48000;N=round(seconds*sr);audio=np.zeros((N,2),dtype=np.float64);rng=np.random.default_rng(2411)
 def add(sig,start,amp=1,pan=0):
  idx=round(start*sr);n=min(len(sig),N-idx)
  if n<=0 or idx<0:return
  audio[idx:idx+n,0]+=sig[:n]*amp*(.85-.15*pan);audio[idx:idx+n,1]+=sig[:n]*amp*(.85+.15*pan)
 def note(m,start,length,amp,pan=0,bass=False):
  tt=np.arange(round(length*sr))/sr;f=440*2**((m-69)/12)
  env=(1-np.exp(-tt*110))*np.exp(-tt*(5 if not bass else 4));env*=np.minimum(1,(length-tt)/.045)
  s=(np.sin(2*np.pi*f*tt)+.36*np.sin(2*np.pi*2*f*tt)+.14*np.sin(2*np.pi*3*f*tt))*env
  add(s,start,amp,pan)
 def kick(start):
  tt=np.arange(round(.24*sr))/sr;phase=2*np.pi*(48*tt+7*(1-np.exp(-tt*32)))
  add(np.sin(phase)*np.exp(-tt*20),start,.31)
 def clap(start):
  tt=np.arange(round(.12*sr))/sr;noise=rng.standard_normal(len(tt));noise=np.r_[0,np.diff(noise)]
  env=np.exp(-tt*42)*(1-np.exp(-tt*650));add(noise*env,start,.055)
 def hat(start,accent=False):
  tt=np.arange(round(.055*sr))/sr;noise=rng.standard_normal(len(tt));noise=np.r_[0,np.diff(noise)]
  add(noise*np.exp(-tt*110),start,.022 if accent else .012,(-1 if int(start*4)%2 else 1)*.7)
 beat=.5
 chords=[[50,57,62,66],[45,52,57,61],[47,54,59,62],[43,50,55,59],[50,57,62,66],[45,52,57,61],[43,50,55,59],[50,57,62,66]]
 if not outro:
  for bar,c in enumerate(chords):
   st=bar*2
   # Bright offbeat chord stabs, grounded bass and a light four-on-the-floor groove.
   for j in range(4):
    for m in c[1:]:note(m+12,st+j*beat+.25,.36,.042,(-1)**j*.3)
    note(c[0]-12,st+j*beat,.42,.19,bass=True)
    if st+j*beat<15:kick(st+j*beat)
    if j%2 and st+j*beat<15:clap(st+j*beat)
   for j in range(8):
    if st+j*.25<15:hat(st+j*.25,j%2==1)
   for j,m in enumerate([c[2]+12,c[3]+12,c[1]+24,c[3]+12]):
    note(m,st+j*.5,.85,.10,(-1)**j*.4)
  for m in [62,66,69,74]:note(m,15,.98,.09)
 else:
  for j in range(3):kick(j*.5)
  clap(.5)
  for j in range(6):hat(j*.25,j%2==1)
  for m,st in [(74,0),(78,.25),(81,.5),(86,1)]:note(m,st,1.9,.14)
  for m in [38,50,57,62,66,74]:note(m,1,1.98,.10,bass=m<50)
 delay=round(.14*sr);audio[delay:]+=audio[:-delay].copy()*.12
 fadein=np.minimum(1,np.arange(N)/(sr*.015));fadeout=np.minimum(1,(N-np.arange(N))/(sr*.35));audio*=fadein[:,None]*fadeout[:,None]
 peak=np.max(np.abs(audio));audio*=.83/max(peak,1e-9)
 path=ROOT/('closing-music.wav' if outro else 'opening-music.wav')
 with wave.open(str(path),'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes((audio*32767).astype('<i2').tobytes())
 return path,float(np.max(np.abs(audio)))
def render(name,seconds,fun,outro=False):
 wav,peak=music(seconds,outro);ff=imageio_ffmpeg.get_ffmpeg_exe();out=ROOT/f'{name}.mp4'
 cmd=[ff,'-y','-f','rawvideo','-vcodec','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',str(wav),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',str(out)]
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=open(ROOT/f'{name}-encode.log','w'))
 for i in range(round(seconds*FPS)):p.stdin.write(fun(i/FPS).tobytes())
 p.stdin.close();assert p.wait()==0
 return {'file':out.name,'duration':seconds,'frames':round(seconds*FPS),'audio_peak':peak}
if __name__=='__main__':
 for t in [0.7,2.5,4.5,6.6,7.5,8.5,9.6,11.2,13.2,15.1]:frame(t).save(ROOT/f'preview-{t:.1f}.jpg',quality=92)
 endcard(1,True).save(ROOT/'closing-preview.jpg',quality=94)
 results=[render('kaizen-maths-opening',16,frame),render('kaizen-maths-closing',3,lambda t:endcard(t,True),True)]
 (ROOT/'project/render-report.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
