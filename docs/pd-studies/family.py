#!/usr/bin/env python3
"""CC0. Turn two short harmonic profiles into a self-contained Pd voice.
Run without arguments to print usage. Standard-library Python only."""
import math, wave, argparse, pathlib, cmath

def profile(path, hz, start, window):
    if not (math.isfinite(hz) and hz>0 and start>=0 and window>0):
        raise ValueError('Use a positive fundamental and window, and a nonnegative start.')
    with wave.open(str(path),'rb') as f:
        rate,channels,width=f.getframerate(),f.getnchannels(),f.getsampwidth()
        if width not in (1,2,3,4) or f.getcomptype()!='NONE': raise ValueError('Need uncompressed integer PCM WAV')
        if hz*8>=rate/2: raise ValueError('Eighth harmonic must lie below Nyquist')
        n=round(rate*window/1000)
        if n*hz/rate<4 or n<16: raise ValueError('Use a window of at least four fundamental periods and 16 samples')
        f.setpos(round(start*rate/1000))
        data=f.readframes(n)
    if len(data)!=n*channels*width: raise ValueError('The analysis window extends past the WAV file')
    def sample(k):
        j=k*channels*width
        if width==1:return (data[j]-128)/128
        return int.from_bytes(data[j:j+width],'little',signed=True)/(1<<(8*width-1))
    samples=[sample(k)*(.5-.5*math.cos(2*math.pi*k/(n-1))) for k in range(n)]
    amps=[abs(sum(v*cmath.exp(-2j*math.pi*k*hz*h/rate) for k,v in enumerate(samples))) for h in range(1,9)]
    if max(amps)/n<1e-6:raise ValueError('Too little harmonic energy. Check the time and fundamental.')
    return normal(amps)

def normal(a):
    if len(a)!=8 or any(not math.isfinite(x) or x<0 for x in a) or sum(a)==0:raise ValueError('Need 8 nonnegative amplitudes with a positive sum')
    return [round(x/sum(a),5) for x in a]

class Patch:
    def __init__(self,w,h):
        self.top=f'#N canvas 40 35 {w} {h} 12;'
        self.boxes=[];self.wires=[]
    def box(self,x,y,s,kind='obj'):
        s=s.replace('$0',r'\$0').replace('$1',r'\$1').replace(',',r'\,').replace(';',r'\;')
        self.boxes.append(f'#X {kind} {x} {y} {s};')
        return len(self.boxes)-1
    def text(self,x,y,s):return self.box(x,y,s,'text')
    def msg(self,x,y,s):return self.box(x,y,str(s),'msg')
    def num(self,x,y,label='-'):return self.box(x,y,f'7 0 0 0 {label} - - 0','floatatom')
    def wire(self,a,b,out=0,into=0):self.wires.append((a,out,b,into))
    def chain(self,*ids):
        for a,b in zip(ids,ids[1:]):self.wire(a,b)
    def write(self,path):
        lines=[self.top]+self.boxes+['#X connect %s %s %s %s;'%t for t in self.wires]
        pathlib.Path(path).write_text('\n'.join(lines)+'\n',encoding='utf8')

def family(path,a,b):
    p=Patch(1040,704);o,m,w,t=p.box,p.msg,p.wire,p.text
    t(20,13,'01    /    WHAT STAYS IN THE FAMILY?                                   AUDIO OUT')
    t(20,40,'Click A or B then a MIDI number to sound it. Change profile during a note to hear a 180 ms glide.')
    t(20,62,'Each row gives the relative strength of harmonics 1 to 8. Edit a row and click it again. Keep the sum near 1.')
    t(20,102,'A');t(20,138,'B')
    def row(v):return ' '.join(str(x) for x in normal(v))
    A=m(50,102,row(a));B=m(50,138,row(b))
    load=o(670,98,'loadbang');w(load,A)
    unpack=o(50,182,'unpack f f f f f f f f');w(A,unpack);w(B,unpack)
    t(745,95,'PLAY');trigger=o(744,171,'t b f')
    for i,k in enumerate([48,55,60,67,72]):w(m(744+i*48,126,k),trigger)
    freq=o(790,205,'mtof');w(trigger,freq,1);w(freq,o(790,238,'s $0-hz'))
    w(trigger,o(685,205,'s $0-hit'))
    amps=[]
    for i in range(8):
        x=20+125*i
        a=o(x,277,'pack f 180');w(unpack,a,i)
        line=o(x,309,'line~');w(a,line)
        h=o(x,353,'r $0-hz');mult=o(x,384,'* '+str(i+1));osc=o(x,415,'osc~');amp=o(x,452,'*~')
        p.chain(h,mult,osc,amp);w(line,amp,0,1)
        w(amp,o(x,488,'throw~ $0-s'))
    t(20,550,'All eight partials');t(20,574,'share one envelope.')
    mix=o(250,532,'catch~ $0-s');gain=o(250,570,'*~ 0.28');env=o(250,609,'*~');dac=o(250,649,'dac~');p.chain(mix,gain,env,dac);w(env,dac,0,1)
    p.chain(o(420,532,'r $0-hit'),m(420,565,'0 4 , 1 18 5 , 0 620 1180'),o(420,600,'vline~'),env) 
    p.wires[-1]=(*p.wires[-1][0:3],1)
    t(673,535,'Try removing harmonic 1 in A.')
    t(673,561,'Compare A and B at the same pitch.')
    t(673,587,'Then move the same profile up an octave.')
    t(673,613,'A row changes timbre. The numbers above')
    t(673,639,'the frequency path change pitch.')
    p.write(path)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description='Create a two-profile Pd patch. Use one steady note from a local integer PCM WAV.')
    ap.add_argument('wav');ap.add_argument('hz',type=float);ap.add_argument('out')
    ap.add_argument('--a',type=float,default=40,help='start of A in ms')
    ap.add_argument('--b',type=float,default=420,help='start of B in ms')
    ap.add_argument('--window',type=float,default=100,help='duration in ms')
    args=ap.parse_args()
    if pathlib.Path(args.out).exists() or not args.out.lower().endswith('.pd'):ap.error('Choose an unused .pd filename')
    a,b=[profile(args.wav,args.hz,k,args.window) for k in (args.a,args.b)]
    family(args.out,a,b)
    print('A',a,'\nB',b)
