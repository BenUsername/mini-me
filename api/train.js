const {report,decode}=require("../lib/preference");
module.exports=(req,res)=>{res.setHeader("Cache-Control","no-store");if(req.method!=="POST")return res.status(405).json({error:"POST required"});try{const b=typeof req.body==="string"?JSON.parse(req.body):req.body||{};return res.status(200).json(report(b.profile?decode(b.profile):b.choices))}catch(e){return res.status(400).json({error:e.message})}};

