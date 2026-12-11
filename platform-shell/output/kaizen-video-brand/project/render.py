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
CROPS={'fraction-original':(170,302,995,682),'fraction-combined':(170,302,995,682),'pythagoras':(29,249,1108,705),'circle-sectors':(150,320,1000,580),'circle-rearranged':(150,320,1000,580),'worksheet':(467,60,1260,693),'solutions':(466,60,1256,693)}
for name,box in CROPS.items():
 src=Image.open(ROOT/'captures'/f'{name}.jpg').convert('RGB');ASSETS[name]=src.crop(box)
for nm in ['worksheet','solutions']:
 ASSETS[nm]=Image.open(ROOT/'captures'/f'{nm}-full.png').convert('RGB')
def panel(im,name,box,z=1):
 x,y,w,h=map(int,box);src=ASSETS[name]; sw,sh=src.size
 # Preserve aspect ratio. Crop only to focus on the actual tool diagram/page.
 ratio=(min(w/sw,h/sh) if name in ['worksheet','solutions'] else max(w/sw,h/sh))*z; rw,rh=round(sw*ratio),round(sh*ratio)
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
CUTS=[0,2.8,4.6,6.4,9,12]
def frame(t):
 if t<2.8:
  return toolscene(t,'fraction-original' if t<1.35 else 'fraction-combined',['Make the','maths','visible.'],'FRACTION SNAP')
 if t<4.6:return toolscene(t-2.8,'pythagoras',['Show why','it works.'],'VISUAL PROOFS')
 if t<6.4:return toolscene(t-4.6,'circle-sectors' if t<5.45 else 'circle-rearranged',['Explore','the idea.'],'INTERACTIVE DEMONSTRATIONS')
 if t<9:
  im=bg(t);smallbrand(im);wordblock(im,['Ready for','your next','lesson.'],240)
  # Distinct genuine question and solution screenshots appear sequentially.
  p=ease((t-6.4)/.4);panel(im,'worksheet',(760+int(50*(1-p)),190,560,650),1)
  if t>=7.35:
   q=ease((t-7.35)/.4);panel(im,'solutions',(1190+int(100*(1-q)),290,590,650),1)
  text(im,(108,690),'QUESTIONS + WORKED SOLUTIONS',24,'#62677a');return im
 return endcard(t-9)
def music(seconds,outro=False):
 sr=48000;N=round(seconds*sr);audio=np.zeros((N,2),dtype=np.float64)
 # Original D-major ident: plucked keys, warm chords and a restrained pulse.
 def note(m,start,length,amp,pan=0):
  n=min(round(length*sr),N-round(start*sr));idx=round(start*sr)
  if n<=0 or idx<0:return
  tt=np.arange(n)/sr;f=440*2**((m-69)/12)
  env=(1-np.exp(-tt*95))*np.exp(-tt*3.1);env*=np.minimum(1,(length-tt)/.08)
  s=(np.sin(2*np.pi*f*tt)+.25*np.sin(2*np.pi*2*f*tt)+.10*np.sin(2*np.pi*3*f*tt))*env*amp
  audio[idx:idx+n,0]+=s*(.85-.15*pan);audio[idx:idx+n,1]+=s*(.85+.15*pan)
 if not outro:
  chords=[[50,57,62,66],[45,52,57,61],[47,54,59,62],[43,50,55,59],[50,57,62,66]]
  melody=[74,78,81,78,73,76,81,76,74,78,83,78,71,74,79,74,74,78,81,86]
  for bar,c in enumerate(chords):
   for m in c:note(m,bar*2.4,2.3,.065)
   for j in range(4):note(melody[bar*4+j],bar*2.4+j*.6,1,.14,(-1)**j*.5)
  for j in range(16):note(38,j*.6,.25,.04)
 else:
  for m in [50,57,62,66]:note(m,0,2.9,.10)
  for m,s in [(74,0),(78,.3),(81,.6),(86,.9)]:note(m,s,2.05,.15)
 # Tiny natural echo adds space without third-party audio samples.
 delay=round(.19*sr);audio[delay:]+=audio[:-delay].copy()*.16
 fadein=np.minimum(1,np.arange(N)/(sr*.035));fadeout=np.minimum(1,(N-np.arange(N))/(sr*.55));audio*=fadein[:,None]*fadeout[:,None]
 peak=np.max(np.abs(audio));audio*=min(1,.78/max(peak,1e-9))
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
 for t in [0.7,1.8,3.5,5,5.9,8.1,10.4]:frame(t).save(ROOT/f'preview-{t:.1f}.jpg',quality=92)
 endcard(1,True).save(ROOT/'closing-preview.jpg',quality=94)
 results=[render('kaizen-maths-opening',12,frame),render('kaizen-maths-closing',3,lambda t:endcard(t,True),True)]
 (ROOT/'project/render-report.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
