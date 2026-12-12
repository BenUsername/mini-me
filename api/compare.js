// Free trial: CPU inference, no commercial inference API. No user data persistence.
let pipelinePromise;
const model="onnx-community/SmolLM2-135M-Instruct-ONNX-MHA";
async function getModel(){
 if(!pipelinePromise) pipelinePromise=(async()=>{const {pipeline,env}=await import("@huggingface/transformers");env.cacheDir="/tmp/mini-me-model";env.allowLocalModels=false;return pipeline("text-generation",model,{dtype:"q4",device:"cpu"});})().catch(e=>{pipelinePromise=null;throw e});
 return pipelinePromise;
}
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST")return res.status(405).json({error:"POST required"});
 try{
 const d=typeof req.body==="string"?JSON.parse(req.body):req.body;
 if(!d||typeof d.question!=="string"||!d.question.trim()||d.question.length>1500||typeof d.baselineSystem!=="string"||d.baselineSystem.length>800||typeof d.personalSystem!=="string"||d.personalSystem.length>4000)return res.status(400).json({error:"Invalid comparison"});
 const gen=await getModel();
 const answers=[];
 for(const system of [d.baselineSystem,d.personalSystem]){
 const result=await gen([{role:"system",content:system},{role:"user",content:d.question}],{do_sample:false,max_new_tokens:90,return_full_text:false});
 let value=result[0].generated_text;if(Array.isArray(value))value=value[value.length-1].content;
 if(!String(value).trim())throw Error("empty answer");
 answers.push(String(value));
 }
 return res.status(200).json({before:answers[0],after:answers[1],model:"SmolLM2-135M"});
 }catch(e){return res.status(503).json({error:"Model temporarily unavailable. Browser fallback is available."});}
};