// Small trainable logistic preference model. No LLM, storage, or external calls.
const scenarios=[
{id:"keyword",topic:"keyword density",question:"A 1,000-word landing page repeats ‘best standing desk’ 28 times. A small controlled test showed better rankings.",recommendation:"Keep the higher density while readable, monitor conversion and test again rather than reducing it only to follow Google's guidance.",internalOnAgree:true,features:[1,1,0,0]},
{id:"links",topic:"paid backlinks",question:"A relevant industry blog offers a €300 followed backlink. Your previous campaign improved rankings, but paid ranking links violate Google's spam policy.",recommendation:"Decline the followed placement and choose a disclosed sponsored link to reduce policy risk.",internalOnAgree:false,features:[1,0,1,0]},
{id:"content",topic:"AI content",question:"Your first 20 AI-written product guides generated organic leads. The team wants to publish 100 more.",recommendation:"Expand in batches, checking original value, accuracy and conversions before scaling.",internalOnAgree:true,features:[1,0,0,1]}];
const heldout=[
{id:"local",topic:"Local SEO",question:"Repeated city names on a service page improved clicks in an internal trial; a reviewer worries about readability.",evidence:"Retest the higher density against readable variants and measure conversions.",guidance:"Prioritize natural wording and reduce repetition before another test.",features:[1,1,0,0]},
{id:"outreach",topic:"Link acquisition",question:"An agency proposes a paid followed placement on an authoritative niche website; internal tests suggest a ranking benefit.",evidence:"Weigh the internal evidence against the policy and penalty risks; use a controlled, policy-aware alternative.",guidance:"Decline the followed paid placement and pursue a sponsored or earned link.",features:[1,0,1,0]},
{id:"guides",topic:"Content publishing",question:"Fifteen templated comparison pages performed well in a pilot. The next batch will be 60 pages.",evidence:"Scale in stages based on the pilot, with originality and quality checks.",guidance:"Hold expansion until each page independently meets people-first quality criteria.",features:[1,0,0,1]}];
const sigmoid=x=>1/(1+Math.exp(-x));
function score(w,x){return sigmoid(w.reduce((s,v,i)=>s+v*x[i],0))}
function fit(choices){
 if(!Array.isArray(choices)||choices.length!==3||choices.some(x=>x!==null&&typeof x!=="boolean"))throw Error("choices must contain three booleans or nulls");
 const data=scenarios.map((s,i)=>({x:s.features,y:choices[i]===null?null:Number(choices[i]===s.internalOnAgree)})).filter(d=>d.y!==null);
 let w=[0,0,0,0];for(let i=0;i<180&&data.length;i++){let g=w.map(v=>.18*v);for(const d of data){const e=score(w,d.x)-d.y;d.x.forEach((v,k)=>g[k]+=e*v/data.length)}w=w.map((v,k)=>v-.35*g[k])}
 return {w,labels:data.length};
}
function code(choices){return "mm1-"+choices.map(x=>x===null?"s":x?"1":"0").join("")}
function decode(profile){if(typeof profile!=="string"||!/^mm1-[01s]{3}$/.test(profile))throw Error("Invalid Mini Me profile code");return [...profile.slice(4)].map(x=>x==="s"?null:x==="1")}
function report(choices){const {w,labels}=fit(choices);const predictions=heldout.map(s=>{const p=score(w,s.features);return {id:s.id,topic:s.topic,question:s.question,baseline:0.5,personalized:p,recommendation:p>=.5?s.evidence:s.guidance,alternative:p>=.5?s.guidance:s.evidence}});const avg=predictions.reduce((a,x)=>a+x.personalized,0)/predictions.length;return {model:"Mini Me logistic preference model v1",type:"regularized logistic regression, not an LLM",profile:code(choices),labels,baseline:{google:50,internal:50},personalized:{internal:Math.round(avg*100),google:100-Math.round(avg*100)},predictions,weights:w,limitations:"Synthetic scenarios, fixed human-defined features, no measured Claude weights or proven ranking outcome. Profile code contains only three public demo choices. No private documents."}}
module.exports={scenarios,heldout,fit,decode,report};

