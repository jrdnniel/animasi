import sherpa_onnx, soundfile as sf, json, time
M='models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',joiner=M+'joiner.int8.onnx',tokens=M+'tokens.txt',model_type='nemo_transducer',num_threads=1)
a,sr=sf.read('vo16k.wav',dtype='float32')
out=[];t0=time.time()
CH=10*sr
for i in range(0,len(a),CH):
    s=r.create_stream();s.accept_waveform(sr,a[i:i+CH]);r.decode_stream(s)
    res=s.result
    out.append({'off':i/sr,'text':res.text,'tokens':res.tokens,'ts':[round(x+i/sr,2) for x in res.timestamps]})
    print(round(i/sr),res.text,flush=True)
json.dump(out,open('asr.json','w'),ensure_ascii=False)
print('t',round(time.time()-t0))
