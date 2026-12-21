import re,json,numpy as np,soundfile as sf
md=open('/mnt/user-data/uploads/naskah_prompt_roblox_ceo_ep2_tamat.md',encoding='utf-8').read()
sec=md.split('## Naskah Lengkap')[1].split('## Storyboard')[0]
blocks=re.findall(r'- \*\*\[\d+:\d+–\d+:\d+\]\*\*[^\n]*\n\s+(.+)',sec)
def prep(t):
    t=re.sub(r'`\[[^`]*\]`','',t); t=t.replace('**','\x01'); t=t.replace('*','')
    return re.sub(r'\s+',' ',t).strip()
texts=[prep(t) for t in blocks]; plain=[t.replace('\x01','') for t in texts]
a,sr=sf.read('vo16k.wav',dtype='float32'); hop=int(.02*sr)
db=20*np.log10(np.sqrt(np.convolve(a**2,np.ones(hop)/hop,'same'))[::hop]+1e-6)
sp=np.where(db>-42)[0]; t0,t1=sp[0]*.02,sp[-1]*.02; total=len(a)/sr
low=db<-42;pauses=[];i=0
while i<len(low):
    if low[i]:
        j=i
        while j<len(low) and low[j]: j+=1
        if (j-i)*.02>=.18 and i*.02>t0 and j*.02<t1: pauses.append(((i+j)/2*.02,(j-i)*.02))
        i=j
    else:i+=1
starts=[];acc=0
for p in plain: starts.append(acc);acc+=len(p)+1
B=[0.0]
for k in range(1,len(plain)):
    est=t0+(t1-t0)*starts[k]/acc
    near=[p for p in pauses if abs(p[0]-est)<2.5]
    B.append(round(min(near,key=lambda p:abs(p[0]-est))[0] if near else est,2))
B.append(round(total,2))
print('speech',round(t0,2),round(t1,2),'total',round(total,2),'bounds',B)
def at(si,ph):
    i=plain[si].find(ph); assert i>=0,(si,ph)
    return round(B[si]+(B[si+1]-B[si])*i/len(plain[si]),2)
T={'buka':at(0,'terbuka lebar'),'bungkuk':at(0,'membungkuk'),'selamat':at(0,'Selamat datang'),
 'sunyi':at(1,'sunyi senyap'),'panik':at(1,'P-pasti'),'sertif':at(1,'sertifikat gedung'),'pemilik':at(1,'Benar'),
 'koin':at(2,'memungut'),'taruh':at(2,'menaruh koin'),'ambil':at(2,'Ambil lagi'),'pecat':at(2,'resmi dipecat'),'satpam':at(2,'Satpam'),
 'nadia':at(3,'Nadia langsung'),'maaf':at(3,'Raka, maafkan'),'mundur':at(3,'mundur satu'),'cincin':at(3,'cincin berlian'),'tadinya':at(3,'Tadinya ini'),'selesai':at(3,'Kita benar'),
 'sinta':at(4,'menghampiri'),'lencana':at(4,'lencana emas'),'terima':at(4,'Terima kasih'),'tepuk':at(4,'bertepuk tangan'),
 'keluar':at(5,'digiring'),'jangan':at(5,'jangan pernah'),'karma':at(5,'karmanya'),
 'tamat':at(6,'tamat'),'ketikA':at(6,'Ketik A'),'ketikB':at(6,'ketik B'),'follow':at(6,'follow')}
BADGES=['PEMILIK ASLI!','TERBONGKAR!','DIPECAT!','BERLIAN MILIARAN!','MANAJER BARU!','KARMA INSTAN','A: HOROR | B: JENIUS']
subs=[]
for si,t in enumerate(texts):
    toks=[];prev=' '
    for pi,part in enumerate(t.split('\x01')):
        ws=part.split()
        if ws and not part[0].isspace() and not prev[-1].isspace() and toks: toks[-1][0]+=ws.pop(0)
        prev=part or prev
        for w in ws: toks.append([w,pi%2==1])
    cues=[];cur=[]
    for w in toks:
        cur.append(w)
        if len(cur)>=6 or (re.search(r'[.!?…]$',w[0]) and len(cur)>=3): cues.append(cur);cur=[]
    if cur:
        if cues and len(cur)<3: cues[-1]+=cur
        else: cues.append(cur)
    tot=sum(len(w[0])+1 for c in cues for w in c);acc2=0
    for c in cues:
        n=sum(len(w[0])+1 for w in c)
        subs.append({'t0':round(B[si]+(B[si+1]-B[si])*acc2/tot,2),'t1':round(B[si]+(B[si+1]-B[si])*(acc2+n)/tot,2),'w':c});acc2+=n
json.dump({'bounds':B,'times':T,'subs':subs,'badges':BADGES},open('spec.json','w'),ensure_ascii=False)
print(T);print(len(subs),'cue')
