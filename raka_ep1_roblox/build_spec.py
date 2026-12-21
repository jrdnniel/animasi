import re,json
A=json.load(open('/home/claude/align.json'))
B=[0.0,15.09,25.63,47.72,72.46,86.77,104.36,121.73,129.01]   # batas adegan hasil penyelarasan VO
md=open('/mnt/user-data/uploads/naskah_prompt_roblox_ceo_ep1.md',encoding='utf-8').read()
sec=md.split('## Naskah Lengkap')[1].split('## Storyboard')[0]
blocks=re.findall(r'- \*\*\[\d+:\d+–\d+:\d+\]\*\*[^\n]*\n\s+(.+)',sec)
def prep(t):
    t=re.sub(r'`\[[^`]*\]`','',t); t=t.replace('**','\x01'); t=t.replace('*','')
    return re.sub(r'\s+',' ',t).strip()
texts=[prep(t) for t in blocks]
plain=[t.replace('\x01','') for t in texts]
def at(si,phrase):
    i=plain[si].find(phrase); assert i>=0,(si,phrase)
    return round(B[si]+(B[si+1]-B[si])*i/len(plain[si]),2)
T={'brak':at(2,'Brak!'),'hei':at(2,'Hei pengemis'),'tamu':at(2,'Beberapa tamu'),
 'nadia':at(3,'Lebih parahnya'),'selesai':at(3,'Raka, kita selesai'),'marah':at(3,'tidak marah'),
 'kneel':at(3,'Dia tetap tenang'),'sinta':at(3,'seorang pelayan'),'senyum':at(3,'Raka tersenyum'),
 'flash':B[4],'gedung':at(4,'Seluruh gedung'),
 'koin':at(5,'melempar uang receh'),'ambil':at(5,'Ambil itu'),'diam':at(5,'Semua orang terdiam'),'sinta2':at(5,'Sinta menunduk'),
 'santai':at(6,'Dia malah santai'),'ponsel':at(6,'mengeluarkan ponsel'),'batal':at(6,'Batalkan promosi'),'konvoi':at(6,'Siapkan konvoi'),
 'nah':at(7,'Nah, kira-kira'),'sambung':at(7,'Bersambung')}
subs=[]
for si,t in enumerate(texts):
    toks=[];prev=' '
    for part_i,part in enumerate(t.split('\x01')):
        ws=part.split()
        if ws and not part[0].isspace() and not prev[-1].isspace() and toks: toks[-1][0]+=ws.pop(0)   # tanda baca nempel ke kata sebelumnya
        prev=part or prev
        for w in ws:
            toks.append([w,part_i%2==1])
    # cue ~6 kata, pecah juga di akhir kalimat
    cues=[];cur=[]
    for w in toks:
        cur.append(w)
        if len(cur)>=6 or re.search(r'[.!?…]$',w[0]) and len(cur)>=3: cues.append(cur);cur=[]
    if cur:
        if cues and len(cur)<3: cues[-1]+=cur
        else: cues.append(cur)
    tot=sum(len(w[0])+1 for c in cues for w in c); acc=0
    for c in cues:
        n=sum(len(w[0])+1 for w in c)
        subs.append({'t0':round(B[si]+(B[si+1]-B[si])*acc/tot,2),'t1':round(B[si]+(B[si+1]-B[si])*(acc+n)/tot,2),'w':c}); acc+=n
json.dump({'bounds':B,'times':T,'subs':subs},open('spec.json','w'),ensure_ascii=False)
print(T);print(len(subs),'cue subtitle')
