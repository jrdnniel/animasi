import re,json,numpy as np,soundfile as sf
md=open('/mnt/user-data/uploads/naskah_prompt_roblox_ceo_ep1.md',encoding='utf-8').read()
sec=md.split('## Naskah Lengkap')[1].split('## Storyboard')[0]
blocks=re.findall(r'- \*\*\[(\d+:\d+)–(\d+:\d+)\]\*\*[^\n]*\n\s+(.+)',sec)
def clean(t):
    t=re.sub(r'`\[[^`]*\]`','',t); t=t.replace('*','')
    return re.sub(r'\s+',' ',t).strip()
scenes=[(a,b,clean(t)) for a,b,t in blocks]
a,sr=sf.read('vo16k.wav',dtype='float32')
# energy envelope 20ms
hop=int(.02*sr); e=np.sqrt(np.convolve(a**2,np.ones(hop)/hop,'same'))[::hop]
db=20*np.log10(e+1e-6)
speech=np.where(db>-42)[0]; t0,t1=speech[0]*.02,speech[-1]*.02
print('speech',round(t0,2),round(t1,2),'total',round(len(a)/sr,2))
# pauses >=0.18s below -42dB
low=db<-42; pauses=[];i=0
while i<len(low):
    if low[i]:
        j=i
        while j<len(low) and low[j]: j+=1
        if (j-i)*.02>=.18 and i*.02>t0 and j*.02<t1: pauses.append(((i+j)/2*.02,(j-i)*.02))
        i=j
    else:i+=1
print(len(pauses),'pauses')
# char-weighted timeline: sentences
full='';starts=[]
sent=[]
for k,(x,y,t) in enumerate(scenes):
    starts.append(len(full));full+=t+' '
tot=len(full)
# weight punctuation pauses
def w(s):return len(s)
res=[]
for k,(x,y,t) in enumerate(scenes):
    est=t0+(t1-t0)*starts[k]/tot
    # snap to nearest pause within 2.5s
    near=[p for p in pauses if abs(p[0]-est)<2.5]
    snap=min(near,key=lambda p:abs(p[0]-est)) if near else None
    res.append((k,x,y,round(est,1),None if not snap else (round(snap[0],2),round(snap[1],2))))
for r in res:print(r)
json.dump({'t0':t0,'t1':t1,'pauses':pauses,'scenes':scenes,'starts':starts,'tot':tot},open('align.json','w'),ensure_ascii=False)
