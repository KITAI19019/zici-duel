"""Original soundtrack for 字词对决. No sample libraries or network access.
Run with Python 3, NumPy and FFmpeg to regenerate the offline browser score.
Sharps in this D-major/B-minor score: C and F are C# and F#, X denotes A#.
"""
import base64
import json
import math
from pathlib import Path
import random
import subprocess
import tempfile
import wave


import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SR = 32000
TAU = math.tau
rng = np.random.default_rng(2587)
human = random.Random(989)
PITCH = dict(C=1, D=2, E=4, F=6, G=7, A=9, X=10, B=11)


def midi(note):
    return 12 * (1 + int(note[1])) + PITCH[note[0]] if isinstance(note, str) else note


def hz(nn):
    return 440 * 2**((midi(nn) - 69) / 12)


def times(seconds):
    return np.arange(round(SR*seconds), dtype=np.float32)/SR


def env(t, attack, hold, tail):
    return np.minimum(t/attack, 1) * np.exp(-5*np.maximum(t-hold, 0)/tail)


def noise(n, centers):
    """Colored breath, bow and percussion noise from gently shaped bands."""
    f = np.fft.rfftfreq(n, 1/SR)
    curve = sum(vol*np.exp(-.5*((f-c)/width)**2) for c, width, vol in centers)
    grain = np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*curve, n)
    return (grain / (np.std(grain)+1e-7)).astype(np.float32)


def pluck(f, length, bright):
    t = times(length+.4)
    # Inharmonic strings, a second bridge resonance and a short plectrum click.
    attack = 1 + .006*np.exp(-t*65)
    bend = human.choice([0, 0, 0, .013]) * np.clip((t-.22)*7, 0, 1)
    phase = TAU*f/SR*np.cumsum(attack+bend, dtype=np.float64)
    y = np.zeros_like(t)
    for k in range(1, min(16, int(12800/f))+1):
        partial = k*math.sqrt(1+.000052*k*k)
        amp = math.sin(k*math.pi*.21) / k**(1.05 if bright else 1.46)
        decay = 1.5 + k*(.76 if bright else 1.4)
        y += np.sin(phase*partial) * amp * np.exp(-t*decay)
    y += .136*np.sin(phase*1.004+1.1)*np.exp(-t*2.6)
    y += noise(len(t), [(2100, 1200, 1)])*np.exp(-t*106)*.063
    return y*env(t,.0018,length,.35)


def flute(f, length, src):
    t = times(length+.15)
    # Tongue, pitch scoop, vibrato that blooms on held notes, bamboo buzz.
    speed = human.uniform(4.65, 5.5)
    vibrato = np.sin(TAU*speed*t+.25*np.sin(t*12))*np.clip((t-.095)*3, 0, 1)
    start = np.clip((src or f*.975)/f-1, -.135, .105)
    freq = f*(1 + start*np.exp(-t*98) + .0055*vibrato - .008*np.clip((t-length+.033)*13, 0, 1))
    phase = TAU*np.cumsum(freq, dtype=np.float64)/SR
    breath = noise(len(t), [(1850,1100,.53),(4600,1800,.29)])
    tone = np.sin(phase)+.31*np.sin(2*phase+.4)+.16*np.sin(3*phase+1.9)
    tone += .055*np.sin(4*phase)*(.7+.3*np.sin(t*42))+.041*np.sin(5*phase+2)
    tone += breath*(.028+.14*np.exp(-t*53))
    volume = env(t,.028,length-.018,.13)*(.83+.07*vibrato+.13*np.sin(t*6))
    return tone*volume


def bowed(f, length, short):
    tail = .13 if short else .48
    t = times(length+tail)
    y = np.zeros_like(t)
    # Three independent bows on each side of the stereo field.
    for _ in range(3):
        speed = human.uniform(4.4,6.1)
        drift = 1+human.uniform(-.005,.005)+.0029*np.sin(t*TAU*speed+human.random()*TAU)
        phase = TAU*f*np.cumsum(drift, dtype=np.float64)/SR+human.random()*TAU
        osc = np.zeros_like(t)
        for k in range(1,min(22, int(7900/f))+1):
            strength = .95/k**1.21 * (.84+.6*np.exp(-((k*f-1200)/820)**2))
            osc += np.sin(k*phase + .18*math.sin(k))*strength
        y += osc
    bow = noise(len(t), [(1850,1400,1)])
    accent = .7+.55*np.exp(-t*15) if short else .74-.14*np.cos(t*4)
    return (.46*y+.025*bow)*env(t,.019 if short else .17,length,tail)*accent


def bass(f, length):
    t = times(length+.17)
    p = TAU*f*(t-.0005*np.exp(-32*t))
    tone = np.sin(p)+.48*np.sin(p*2)+.22*np.sin(p*3)+.14*np.sin(p*4)
    return np.tanh(tone)*env(t,.008,length,.17)*(.55+.55*np.exp(-4*t))


def bell(f, length):
    t = times(length+.6)
    y = sum(np.cos(TAU*f*k*t)*a*np.exp(-t*r)
            for k,a,r in [(1,.73,1.6),(2.01,.35,3),(2.68,.25,4),(4.11,.095,6),(6.24,.07,8)])
    return y*env(t,.003,length,.53)


def drum(f, kind):
    t = times(.94 if kind!='block' else .15)
    if kind=='block':
        return (np.sin(TAU*f*t)+.56*np.sin(TAU*f*1.63*t))*env(t,.001,.01,.135)
    p = TAU*f*(t-.0119*np.exp(-54*t)-.0017*np.exp(-315*t))
    skin = sum(a*np.sin(p*k)*np.exp(-r*t)
               for k,a,r in [(1,.91,5.5),(1.53,.62,8.4),(2.11,.28,12),(2.64,.22,19),(3.49,.16,29)])
    slap = noise(len(t),[(420,250,1),(1280,540,.5),(3500,2100,.14)])
    skin += slap*(.47*np.exp(-76*t)+.075*np.exp(-12*t))
    if kind=='snare':
        skin += .48*noise(len(t),[(2200,1600,1),(6700,1800,.7)])*np.exp(-16*t)
    return np.tanh(skin*1.1)*env(t,.001,.6,.31)


def metal(kind):
    duration = {'hat':.16,'splash':1.85,'swell':1.35}[kind]
    t = times(duration)
    a = noise(len(t), [(8700,2400,1),(5100,1400,.58),(2700,950,.23)])
    if kind=='swell':
        return a*(t/duration)**2.8*env(t,.15,duration-.034,.034)
    return a*np.exp(-t*(35 if kind=='hat' else 3.7))*env(t,.004,duration*.62,duration*.37)


def ambience(send, loop):
    """Short early reflections plus a diffuse stereo tail. Fold tails across loop seams."""
    n = len(send)
    t = times(2.15)
    mono = send.sum(axis=1)*.65
    out = np.zeros_like(send)
    size = 1 << (n+len(t)-1).bit_length()
    spectrum = np.fft.rfft(mono,size)
    for side in (0,1):
        ir = noise(len(t),[(540,920,1),(1800,1200,.45),(3300,1400,.13)])
        ir *= np.exp(-3.1*t)*np.clip((t-.029)*22,0,1)
        ir *= .007
        for dt, amp in [(.024,.25),(.061,.18),(.098,.15),(.166,.11),(.282,.055)]:
            ir[int((dt+human.random()*.014)*SR)] += amp
        wet = np.fft.irfft(spectrum*np.fft.rfft(ir,size),size)
        out[:,side] = wet[:n]
        if loop:
            out[:len(t),side] += wet[n:n+len(t)]
    return out


class Score:
    def __init__(self, bpm, bars, loop=True):
        self.beat = 60/bpm
        self.loop = loop
        self.mix = np.zeros((round(bars*4*self.beat*SR),2), dtype=np.float32)
        self.send = np.zeros_like(self.mix)

    def put(self, beat, sound, vol, pan, wet):
        start = round(beat*self.beat*SR)
        if self.loop:
            start %= len(self.mix)
        else:
            start = max(0, start)
        vol *= human.uniform(.94,1.045)
        pos = (pan+1)*math.pi/4
        for side, level in enumerate([math.cos(pos),math.sin(pos)]):
            audio = sound*(vol*level)
            cut = min(len(audio),len(self.mix)-start)
            self.mix[start:start+cut,side] += audio[:cut]
            self.send[start:start+cut,side] += audio[:cut]*wet
            if self.loop and cut<len(audio):
                self.mix[:len(audio)-cut,side] += audio[cut:]
                self.send[:len(audio)-cut,side] += audio[cut:]*wet

    def note(self, part, beat, nn, duration, vol, pan=0, src=None):
        f, length = hz(nn), duration*self.beat
        beat += human.uniform(-.008,.008)
        if part in ('strings','chop'):
            short = part=='chop'
            for side in (-.45,.45):
                self.put(beat,bowed(f,length,short),vol*.68,side+pan,.24 if short else .35)
        elif part in ('zheng','lute'):
            self.put(beat,pluck(f,length,part=='lute'),vol,pan,.4)
        elif part=='flute':
            self.put(beat,flute(f,length,src),vol,pan,.49)
        elif part=='bell':
            self.put(beat,bell(f,length),vol,pan,.48)
        elif part=='bass':
            self.put(beat,bass(f,length),vol,pan,.07)
        else:
            raise ValueError(part)

    def line(self, part, start, line, vol, pan=0, shift=0):
        beat, prev = start,None
        for token in line.split():
            pitch, _, dur = token.partition(':')
            dur = float(dur or 1)
            if pitch!='-':
                nn = midi(pitch)+shift
                length = dur*.96 if part=='flute' else max(.75,dur*1.16)
                self.note(part,beat,nn,length,vol*(1 if dur>=.5 else .83),pan,prev)
                prev = hz(nn)
            else:
                prev = None
            beat += dur
        return beat-start

    def hit(self, kind, beat, vol, pan=0):
        beat += human.uniform(-.007,.007)
        if kind in ('splash','swell','hat'):
            self.put(beat,metal(kind),vol,pan,.22)
        else:
            f = {'boom':64,'big':82,'tom':120,'snare':179,'block':841}[kind]
            wet = .16 if kind in ('boom','big') else .32
            self.put(beat,drum(f*human.uniform(.985,1.015),kind),vol,pan,wet)

    def render(self, target):
        a = self.mix+ambience(self.send,self.loop)
        a -= a.mean(axis=0)
        if not self.loop:
            a[-SR:] *= np.linspace(1,0,SR)[:,None]
        # Preserve drum transients. Leave additional headroom for the synchronized layer.
        a *= 10**(target/20) / np.sqrt(np.mean(a*a))
        a = .94*np.tanh(a/.94)
        print('seconds %.2f  RMS %.1f  peak %.2f'%(len(a)/SR,20*np.log10(np.sqrt(np.mean(a*a))),np.max(abs(a))),flush=True)
        return a

# Bass, low fifth, and a four-note voicing for the broken chords and strings.
CHORD = {
    'D': 'D2 A2 D3 F3 A3 E4', 'Ds':'F2 A2 D3 F3 A3 D4',
    'A': 'A1 E2 A2 E3 A3 C4', 'As':'C2 E2 A2 E3 A3 B3',
    'B': 'B1 F2 B2 D3 F3 A3', 'G':'G1 D2 G2 D3 G3 B3',
    'E': 'E2 B2 E3 G3 B3 D4', 'F':'F1 C2 F2 C3 F3 A3',
    'Fs':'F1 C2 F2 C3 F3 X3', 'Gs':'G1 D2 G2 D3 A3 B3',
}
CHORD = {key:[midi(v) for v in voicing.split()] for key,voicing in CHORD.items()}


def melody(score, part, bar, lines, vol, pan=0, shift=0):
    for j,line in enumerate(lines):
        length = score.line(part, (bar+j)*4, line,vol,pan,shift)
        assert abs(length-4)<.01,(j,line,length)


def courtyard():
    s = Score(96,24)
    harmony = 'D As B G D E G A D A B G Ds E G A B G D A E Ds G A'.split()
    # The four-note call D E F# A is answered one octave down by the plucked strings.
    call = [
        '-:.5 A4:.5 D5 E5:.5 F5:1.5',
        'E5:1.5 D5:.5 B4 A4',
        'B4:.75 D5:.25 E5:.5 F5:.5 A5 F5:.5 E5:.5',
        'D5:2.5 -:.5 B4:.5 D5:.5',
        'F5:.75 E5:.25 F5 A5:1.5 F5:.5',
        'E5 D5:.5 B4:1.5 -',
        'B4:.5 D5:.5 E5 D5 B4:.5 A4:.5',
        'A4:2 -:1.5 A4:.5'
    ]
    answer = [
        'D5:1.5 E5:.5 F5 A5',
        'B5:.75 A5:.25 E5:1.5 -:.5 E5',
        'F5:.5 A5:.5 B5 A5:.5 F5:.5 E5',
        'D5:2 B4 -',
        'A4:.5 D5:.5 F5:1.5 A5:.5 F5',
        'E5:.5 D5:.5 B4 D5:1.5 B4:.5',
        'A4 B4:.5 D5:.5 E5 D5',
        'E5:2.5 -:1.5'
    ]
    bridge = [
        'F5:1.5 E5:.5 D5 B4',
        'D5:2.5 -:1.5',
        'A4:.5 D5:.5 E5:.5 F5:.5 A5 F5',
        'E5:2 - E5:.5 F5:.5',
        'B4 D5 E5:.5 D5:.5 B4',
        'A4:1.5 D5:.5 F5 -',
        'E5:.5 D5:.5 B4 A4 B4',
        'E5:1.5 D5:.5 A4 -'
    ]
    melody(s,'flute',0,call,.168,.09)
    melody(s,'flute',8,answer,.172,.1)
    melody(s,'lute',16,bridge,.221,-.23)
    melody(s,'flute',20,bridge[4:],.127,.15,-12)
    for i,key in enumerate(harmony):
        b=i*4
        root,fifth,*ch = CHORD[key]
        pattern = [0,2,3,1,2,0,3,2] if i%2==0 else [0,1,2,3,2,1,3,1]
        for j,k in enumerate(pattern):
            if j in (3,6) and i%4==3:
                continue
            pitch = ch[k]+(12 if k==0 or (j in (4,6) and i>=8) else 0)
            s.note('zheng',b+j*.5,pitch,1.65,.117 if j%4==0 else .083,-.43)
        for k in range(1,4):
            s.note('strings',b,ch[k]+(12 if k==1 else 0),3.9,.035 if i<8 else .052)
        s.note('bass',b,root,2.45,.136)
        s.note('bass',b+2.57,fifth,.96,.082)
        if i in (1,3,5,7,10,11,13,15,17,19,21,23):
            for j,k in enumerate([1,2,3,2]):
                s.note('lute',b+2.5+.33*j,ch[k]+12,1,.145,.4)
        if i%4==0:
            s.note('bell',b,ch[2]+12,2.9,.095,.54)
        if i>=4:
            s.hit('big',b,.129)
            s.hit('block',b+1.5,.049,.36)
            if i<16:
                s.hit('tom',b+2.5,.091,-.28)
                s.hit('block',b+3,.045,.38)
            if i in (7,15,23):
                s.hit('swell',b+4-1.35/s.beat,.054,-.18)
            if 8<=i<16:
                for j in (1,3,5,7):
                    s.hit('hat',b+j*.5,.026,-.31)
    for i in [0,8,16]:
        for j,note in enumerate('D4 E4 F4 A4 B4 D5 E5'.split()):
            s.note('zheng',4*i-.35+.052*j,note,1.6,.105,.35)
    return s.render(-17.7)


def duel():
    base, fire = Score(144,32),Score(144,32)
    harmony = ('B G D A B G E Fs B G D A B E G Fs '
               'G A B B G A D Fs B G D A E G B Fs').split()
    # Short calls leave breathing room for questions and hit sounds.
    hook = [
        'B4:.75 D5:.25 E5:.5 F5:1.5 -:.5 E5:.5',
        'D5 B4:.5 A4:.5 B4:1.5 -:.5',
        'D5:.5 E5:.5 F5:1.5 A5:.5 F5',
        'E5:1.5 -:.5 A4 B4:.5 A4:.5',
        'B4 D5:.5 E5:.5 F5:.75 E5:.25 D5',
        'B4:1.5 -:.5 B4:.5 D5:.5 E5',
        'G5 F5:.5 E5:.5 D5 B4',
        'C5:2 -:1.5 F4:.5'
    ]
    rise = [
        'B4 D5:.5 E5:.5 F5:1.5 A5:.5',
        'B5:1.5 A5:.5 F5 D5',
        'F5:.5 A5:.5 D5:1.5 E5:.5 F5',
        'E5:2 - A4',
        'B4:.5 D5:.5 E5:.75 F5:.25 A5 F5',
        'G5:.5 F5:.5 E5 D5:.5 B4:1.5',
        'D5:1.5 E5:.5 D5 B4',
        'F5:2.5 -:1.5'
    ]
    answer = [
        'B4:.5 D5:.5 G5 F5 E5',
        'E5:1.5 D5:.5 C5 -',
        'B4 D5:.5 E5:.5 F5 A5',
        'B5:2 -:2',
        'B4 D5:.5 E5:.5 G5:1.5 F5:.5',
        'E5:1.5 D5:.5 C5 E5',
        'D5 A4 D5 F5',
        'C5:1.5 -:.5 F4:1.5 -:.5'
    ]
    melody(base,'lute',0,hook,.26,-.12)
    melody(base,'flute',4,hook[4:],.138,.05)
    melody(base,'flute',8,rise,.189,.075)
    melody(base,'lute',16,answer,.265,-.1)
    melody(base,'flute',20,answer[4:],.165,.08)
    melody(base,'flute',24,hook,.187,.05)
    melody(fire,'lute',8,rise,.178,-.26,-12)
    melody(fire,'lute',24,hook,.19,-.26,-12)
    for i,key in enumerate(harmony):
        b=4*i
        root,fifth,*ch=CHORD[key]
        bridge=16<=i<20
        for j,k in enumerate([0,2,1,0,3,2,1,2]):
            if j==2 and i%2==0 or bridge and j in (1,3,5,7):
                continue
            v=.182 if j in (0,3,6) else .111
            base.note('chop',b+j*.5,ch[k],.32 if j!=7 else .25,v)
            if i%4!=3:
                base.note('zheng',b+j*.5,ch[k]+12,.67,.068,.45)
        for j in (1,2,3):
            if i>=6:
                base.note('strings',b,ch[j]+(12 if j==1 else 0),3.91,.045)
            fire.note('strings',b,ch[j]+(12 if j!=2 else 0),3.82,.092)
        for j,k,dur,amp in [(0,root,1.26,.251),(1.5,root,.39,.181),(2,fifth,.94,.215),(3.5,root,.42,.152)]:
            base.note('bass',b+j,k,dur,amp)
        # Taiko phrase with a quieter middle eight, syncopated replies, fills.
        for j,amp in [(0,.46),(1.5,.31),(2.5,.32),(3.5,.25)]:
            if not bridge or j in (0,2.5):
                base.hit('boom' if j in (0,2.5) else 'big',b+j,amp)
        for j in (1,3):
            base.hit('snare' if not bridge else 'tom',b+j,.165,.14)
            base.hit('block',b+j+.015,.09,-.37)
        if not bridge:
            for j in range(8):
                base.hit('hat',b+j*.5,.029 if j%2==0 else .047,-.33)
        if i%4==0:
            base.hit('splash',b,.076,.27)
            base.note('bell',b, ch[2]+12,2,.112,.49)
        if i%4==3:
            for j in range(4):
                base.hit('tom',b+3+j*.25,.1+j*.033,.5-j*.25)
            if i%8==7:
                base.hit('swell',b+4-1.35/base.beat,.106,-.22)
        # This second loop stays sample-aligned but swells only when the fight heats up.
        for j,k in enumerate([0,2,1,3,2,1,0,2,3,1,2,3,2,0,2,1]):
            if j not in (1,5,9,13):
                fire.note('lute',b+j*.25,ch[k]+12,.38,.128, .34 if j%3 else -.4)
        for j in [0,.75,1.25,1.75,2,2.75,3.25,3.75]:
            fire.hit('big' if j%1==0 else 'tom',b+j,.31 if j%1==0 else .197,.34 if j%1 else -.35)
        if i%2==1:
            for j in range(5):
                fire.hit('snare',b+3.25+j*.125,.078+.017*j,-.28)
        for j in [0,2]:
            fire.hit('splash',b+j,.042,.2)
    return base.render(-17.9),fire.render(-21.4)


def resolve(won):
    s=Score(120,3,False)
    notes='D5:.5 F5:.5 A5 B5:.5 A5:.5 F5 A5:1.5 D6:2.5' if won else 'F5 E5:.5 D5:1.5 B4 A4 D5:2.5'
    s.line('flute' if won else 'zheng',.06,notes,.203,.08)
    for i,chord in enumerate(['G','A','D'] if won else ['B','G','D']):
        beats=[0,2,4] if won else [0,2.9,4.95]
        b=beats[i]
        root,_,*ch=CHORD[chord]
        s.note('bass',b,root,1.75 if i<2 else 3,.2)
        for j,n in enumerate(ch):
            s.note('strings',b,n,1.88 if i<2 else 3.2,.105)
            s.note('lute',b+j*.062,n+12,2,.174,-.4)
        if won:
            s.hit('big',b,.37)
    if won:
        s.hit('splash',4,.11)
        for j in range(5):
            s.hit('tom',3+j*.167,.15+j*.035,.36-j*.16)
    s.note('bell',5.5,'D6' if won else 'D5',2,.15,.28)
    return s.render(-19.2)


def encode(a, folder, key, bitrate='160k'):
    wav=folder/(key+'.wav')
    file=folder/(key+'.mp3')
    with wave.open(str(wav),'wb') as out:
        out.setparams((2,2,SR,len(a),'NONE','NONE'))
        out.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),
                    '-codec:a','libmp3lame','-b:a',bitrate,str(file)], check=True)
    return file.read_bytes()


def main():
    tracks = {}
    tracks['lobby']=courtyard()
    tracks['fight'],tracks['rush']=duel()
    tracks['victory'],tracks['retry']=resolve(True),resolve(False)
    data={}
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp)
        for key,track in tracks.items():
            pad = int(SR*.36) if key in ['lobby','fight','rush'] else 0
            # A wrapped guard interval keeps MP3 priming and padding outside each loop.
            padded = np.concatenate([track[-pad:],track,track[:pad]]) if pad else track
            content=encode(padded,folder,key)
            data[key]={'length':len(track)/SR,'offset':pad/SR,
                       'mp3':base64.b64encode(content).decode('ascii')}
        for key in ['lobby','fight']:
            demo=tracks[key][:24*SR].copy()
            if key=='fight':
                demo+=tracks['rush'][:len(demo)]*np.clip((times(24)-11)*.5,0,.96)[:,None]
            demo[-2*SR:] *= np.linspace(1,0,2*SR)[:,None]
            (ROOT/'docs'/(key+'.mp3')).write_bytes(encode(demo,folder,'preview','128k'))
    output='// Generated by music/compose.py. Embedded for file:// playback.\nconst SCORE = '+json.dumps(data,separators=(',',':'))+';\n'
    (ROOT/'music'/'tracks.js').write_text(output,encoding='utf8')


if __name__=='__main__':
    main()
