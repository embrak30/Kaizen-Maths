"""Standalone mathematical cold open for the Fraction Snap tutorial.
Requires the sibling kaizen-video-brand-v2 project and its real site captures.
Run with the same pillow/numpy/imageio-ffmpeg Python environment.
"""
from pathlib import Path
import importlib.util,json,subprocess,wave
import numpy as np
from PIL import Image,ImageDraw
P=Path(__file__).resolve().parent.parent
source=P.parent/'kaizen-video-brand-v2/project/render.py'
spec=importlib.util.spec_from_file_location('brand',source);b=importlib.util.module_from_spec(spec);spec.loader.exec_module(b)
W,H,FPS=b.W,b.H,b.FPS
DURATION=6
# All screenshots come from the genuine Fraction Snap classroom capture.
def fraction(im,cx,y,n,d,color):
 draw=ImageDraw.Draw(im); f=b.font(112,True)
 for val,yy in [(str(n),y),(str(d),y+130)]:
  box=draw.textbbox((0,0),val,font=f);draw.text((cx-(box[2]-box[0])/2,yy),val,font=f,fill=color)
 draw.line((cx-64,y+129,cx+64,y+129),fill=color,width=6)
def frame(t):
 im=b.bg(t)
 b.text(im,(104,95),'BEFORE YOU CALCULATE…',27,b.PURPLE,True)
 fraction(im,207,239,3,4,'#3977a7');b.text(im,(310,337),'+',94,b.INK,False);fraction(im,467,239,5,8,'#ad674b')
 b.text(im,(103,600),'Why a common',59,b.INK,True)
 b.text(im,(103,672),'denominator?',59,b.INK,True)
 b.panel(im,'fraction-original',(660,250,1160,520),1+.009*t)
 if t>=2.5:
  # One teaching prompt arrives, with a readable hold and no answer spoiler.
  q=b.ease((t-2.5)/.35);b.center(im,872+round(14*(1-q)),'Watch what happens to the pieces.',41,'#4c5468')
 return im
# A short original upbeat cue built from the same ident's instrumentation.
# Reuse music synthesis; put files in this separate delivery directory.
b.ROOT=P
wav,peak=b.music(DURATION)
ff=b.imageio_ffmpeg.get_ffmpeg_exe();outfile=P/'fraction-snap-mathematical-hook.mp4'
cmd=[ff,'-y','-f','rawvideo','-vcodec','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',str(wav),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',str(outfile)]
with open(P/'encode.log','w') as log:
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=log)
 for i in range(DURATION*FPS):p.stdin.write(frame(i/FPS).tobytes())
 p.stdin.close();assert p.wait()==0
for t in [.8,4]:frame(t).save(P/f'preview-{t}.jpg',quality=94)
r=subprocess.run([ff,'-v','error','-i',str(outfile),'-f','null','-'],capture_output=True,text=True);assert r.returncode==0,r.stderr
(P/'project/render-report.json').write_text(json.dumps({'duration':DURATION,'fps':FPS,'frames':DURATION*FPS,'size':[W,H],'voice':False,'audio_peak':peak,'decode':'passed'},indent=2))
print(outfile)
