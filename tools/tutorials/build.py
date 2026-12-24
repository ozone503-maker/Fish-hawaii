# build.py <spec.json> : align voice, mix audio, fill the page. Uses claude-cartoon's align.py and sound effects.
import json,sys,subprocess,re,base64,wave,os,numpy as np
CC='/home/claude/ozone503-maker/claude-cartoon'
SP=json.load(open(sys.argv[1])); T=SP['id']; O=f'/tmp/tut/out/{T}'; os.makedirs(O,exist_ok=True)
V=f'/tmp/tut/voice/{T}.wav'
# 1. silences and duration
r=subprocess.run(['ffmpeg','-i',V,'-af','silencedetect=noise=-35dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',V],capture_output=True,text=True).stdout)
if len(en)<len(st):en.append(dur)
sil=[(a,b) for a,b in zip(st,en)]
# trailing silence = voice end
vend=sil[-1][0] if sil and sil[-1][1]>=dur-0.05 else dur
open(f'{O}/sil.txt','w').write('\n'.join(f'{a} {b}' for a,b in sil if a>0.05))
open(f'{O}/text.txt','w').write(SP['text'])
subprocess.run(['python3',f'{CC}/engine/align.py',f'{O}/sil.txt',str(vend),f'{O}/text.txt',f'{O}/words.json'],check=True,capture_output=True)
words=json.load(open(f'{O}/words.json'))
# 2. caption lines: break at sentence ends, max 7 words
lines=[];cur=[]
for w in words:
  cur.append(w)
  if re.search(r'[.?!]$',w[0]) or (len(cur)>=7 and re.search(r'[,:]$',w[0])) or len(cur)>=9:lines.append(cur);cur=[]
if cur:lines.append(cur)
ex=SP.get('faces',[]);kicks=SP.get('kicks',[])
L=[]
for i,ws in enumerate(lines):
  L.append(dict(at=ws[0][1] if i else 0,w=ws,e=ex[i%len(ex)] if ex else '',k=''))
for k in kicks:  # [word substring, kicker]
  for l in L:
    if any(k[0].lower() in w[0].lower() for w in l['w']):l['k']=k[1];break
last='';
for l in L:
  if l['k']:last=l['k']
  else:l['k']=last
# 3. scenes: start at first word containing 'from'
def at_of(s):
  if s=='0':return 0
  for w in words:
    if s.lower() in w[0].lower():return max(0,w[1]-.15)
  raise SystemExit('no word '+s)
VV=[dict(s=sc['s'],at=at_of(sc['from']),z=sc.get('z',[1,1.08]),o=sc.get('o',[0,0]),tap=sc.get('tap')) for sc in SP['scenes']]
VV.sort(key=lambda x:x['at'])
# 4. voice level per 40 ms
with wave.open(V) as wv:sr=wv.getframerate();a=np.frombuffer(wv.readframes(wv.getnframes()),np.int16).astype(np.float32)/32768
hop=sr//25;lv=[float(np.sqrt(np.mean(a[i:i+hop]**2))) for i in range(0,len(a),hop)];m=max(lv) or 1;lv=[round(min(1,x/m*1.3),2) for x in lv]
# 5. audio mix with the cartoon engine's sound effects
LEAD=1.9;TAIL=2.8;TOTAL=round(LEAD+vend+TAIL,2);SR=44100
src=open(f'{CC}/engine/build.py').read();fx=src[src.index('rng=np.random.default_rng(7)'):src.index('FX=dict')]
g={'np':np,'SR':SR};exec(fx,g)
v=np.interp(np.arange(int(len(a)*SR/sr))*sr/SR,np.arange(len(a)),a).astype(np.float32)
mix=np.zeros(int(TOTAL*SR)+SR,np.float32)
def put(t,s):i=int(t*SR);mix[i:i+len(s)]+=s[:len(mix)-i]
put(LEAD,v*1.0)
put(0.05,g['whoosh'](.55,.2));put(0.35,g['ding'](.25))
for x in VV[1:]:put(LEAD+x['at']-0.12,g['whoosh'](.4,.08))
for x in VV:
  if x.get('tap'):put(LEAD+x['at']+.35,g['pop'](.15,880))
put(LEAD+vend+0.35,g['whoosh'](.6,.18));put(LEAD+vend+0.7,g['ding'](.22))
# soft surf bed
rng=np.random.default_rng(3);n=len(mix);nz=rng.standard_normal(n).astype(np.float32)
k=np.ones(400,np.float32)/400;bed=np.convolve(nz,k,'same');tt=np.arange(n)/SR;bed*=0.5+0.5*np.sin(2*np.pi*tt/7.5)**2
bed=bed/np.abs(bed).max()*0.035;mix+=bed
mix=mix[:int(TOTAL*SR)];pk=np.abs(mix).max();mix/=max(1,pk/0.97)
with wave.open(f'{O}/mix.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
# 6. page
def durl(p,mt):return f'data:{mt};base64,'+base64.b64encode(open(p,'rb').read()).decode()
def shotjpg(n):
  p=f'/tmp/tut/shots/{n}.png';q=f'{O}/{n}.jpg'
  subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-q:v','3',q],check=True);return q
used=sorted({x['s'] for x in VV})
shots=''.join(f'<img data-s="{n}" src="file://{shotjpg(n)}">' for n in used)
cuts=''
host=SP['host']
if host in('ipo','dinny'):
  for e in sorted(set(ex)):cuts+=f'<img data-e="{e}" src="file://{CC}/art/{host}/{e}.png">'
card='' if host in('ipo','dinny') else f'file:///home/claude/fish-hawaii/art/fishermen/{host}.jpg'
D=dict(lead=LEAD,vend=round(vend,2),V=VV,lines=L,lv=lv,card=card)
if SP.get('guest'):
  gg=SP['guest'];D['guest']=dict(src=f"file://{CC}/art/{gg['who']}/{gg['img']}.png",at=at_of(gg['from']),to=at_of(gg['to']))
s=open('/tmp/tut/tpl.html').read()
for k,val in dict(NUM=SP['num'],TITLE=SP['title'],SHOTS=shots,CUTS=cuts,HOST=SP['hostname'],ROLE=SP['role'],NEXT=SP.get('next','')).items():s=s.replace('__'+k+'__',val)
s=s.replace('__DATA__',json.dumps(D,ensure_ascii=False))
open(f'{O}/page.html','w').write(s)
json.dump(dict(total=TOTAL),open(f'{O}/meta.json','w'))
print(T,'total',TOTAL,'voice',round(vend,2),'lines',len(L),'scenes',len(VV))
