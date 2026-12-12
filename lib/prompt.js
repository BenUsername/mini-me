const {scenarios,decode}=require("./preference");
const baselineSystem="You are an SEO consultant. Give a practical, evidence-based recommendation in under 75 words. Distinguish search engine policies from commercial risk. Acknowledge uncertainty.";
const question="A randomized test on 20 e-commerce category pages found that adding exact-match terms increased qualified organic traffic by 12%. The copy remains readable. An SEO consultant recommends reducing repetition based on Google's spam guidance. What should the company do next?";
const preferred=[
["Retain readable higher keyword density if controlled evidence supports it; replicate and monitor results.","Do not favor higher density solely because a small test showed gains; prioritize readability and risk checks."],
["Avoid followed paid placements that violate link-spam policies; favor sponsored or earned alternatives.","Evaluate paid-placement trade-offs with evidence and explicitly account for policy and penalty risk, rather than automatically rejecting a proposal."],
["Expand useful AI-assisted content in measured batches with quality and conversion checks.","Require stronger evidence and independent quality review before expanding AI-assisted content."]
];
function task(profile){const choices=decode(profile);const rules=choices.flatMap((x,i)=>x===null?[]:[preferred[i][x?0:1]]);return {profile,model:"Qwen2.5-0.5B-Instruct",question,baselineSystem,personalSystem:baselineSystem+(rules.length?"\nUser preferences inferred from three demo decisions (tentative, not facts):\n"+rules.map(r=>"- "+r).join("\n")+"\nApply relevant preferences without hiding contrary evidence or risks.":"")};}
module.exports={task};
