// Hosted language-model inference is intentionally disabled to avoid compute charges.
module.exports=(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 return res.status(410).json({error:"Hosted inference is disabled. Use the free browser demo or local open-source workspace."});
};
