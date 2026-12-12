let gen=null;
self.onmessage=async({data})=>{
 const send=(type,text,side)=>self.postMessage({type,text,side});
 try{
 if(!gen){send('status','Loading model runtime…');const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/+esm');env.allowLocalModels=false;env.useBrowserCache=true;if(env.backends?.onnx?.wasm)env.backends.onnx.wasm.numThreads=1;
 const opts={dtype:'q4',device:'wasm',progress_callback:p=>{if(p.status==='progress')send('status','Downloading model · '+Math.round(p.progress||0)+'%');if(p.status==='done')send('status','Preparing model…')}};
 gen=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',opts);}
 for(const [side,system] of [['before',data.baselineSystem],['after',data.personalSystem]]){send('status',side==='before'?'Generating original answer…':'Generating Mini Me answer…');const result=await gen([{role:'system',content:system},{role:'user',content:data.question}],{max_new_tokens:96,do_sample:false,return_full_text:false});let value=result[0].generated_text;if(Array.isArray(value))value=value[value.length-1].content;send('answer',String(value),side);}
 send('done','Comparison complete.');
 }catch(e){gen=null;send('error','Local inference unavailable: '+String(e.message||e)+'. Try a desktop browser or copy your instructions.');}
};
