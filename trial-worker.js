let gen=null;
self.onmessage=async({data})=>{
 const send=(type,text,side,model)=>self.postMessage({type,text,side,model});
 try{
 if(!gen){send('status','Loading lightweight model…');const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js');env.allowLocalModels=false;env.useBrowserCache=true;if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;env.backends.onnx.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/'}
 gen=await pipeline('text-generation','onnx-community/SmolLM2-135M-Instruct-ONNX-MHA',{dtype:'q4',device:'wasm',progress_callback:p=>{if(p.status==='progress')send('status','Downloading lightweight model · '+Math.round(p.progress||0)+'%');if(p.status==='done')send('status','Preparing model…')}});
 }
 for(const [side,system] of [['before',data.baselineSystem],['after',data.personalSystem]]){send('status',side==='before'?'Generating original answer…':'Generating Mini Me answer…');const result=await gen([{role:'system',content:system},{role:'user',content:data.question}],{max_new_tokens:80,do_sample:false,return_full_text:false});let value=result[0].generated_text;if(Array.isArray(value))value=value[value.length-1].content;if(!String(value).trim())throw Error('Empty answer');send('answer',String(value),side);}
 send('done','Comparison complete.',null,'SmolLM2-135M');
 }catch(e){gen=null;send('error','The local model could not run on this device. Try again on a desktop browser or copy your instructions. Details: '+String(e.message||e));}
};