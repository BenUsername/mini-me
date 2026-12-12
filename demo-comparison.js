/* Illustrative, deterministic examples. No language model is called. */
(function(root){
function compare(topic,answers){
 const v=id=>Object.prototype.hasOwnProperty.call(answers,id)?answers[id]:null;
 const client=v('agency')===true;
 const direct=v('style')===true;
 const risk=v('risk');
 const evidence=v('measurement');
 const outcomes=v('metrics');
 const cautious=evidence===false;
 let before,after,reason='';
 switch(topic){
 case 'Keywords':
  before='Reduce unusually repetitive wording and align the pages with Google’s spam guidance. Preserve natural readability and verify that any traffic gains are sustainable before expanding the change.';
  if(v('keywords')===true){
   after='Keep the current wording on the 20 test pages. The randomized test shows a 12% lift in qualified organic traffic, and readability has not deteriorated. There is no reason to undo the test solely because of generic advice.';
   if(cautious)after='Keep the current wording on the test pages for now, but independently replicate the 12% lift before expanding. Check the actual copy against Google’s spam guidance and confirm the improvement is sustainable.';
   reason='You said you would retain readable keyword repetition when supported by a test.';
  }else if(v('keywords')===false){
   after='Do not expand the higher keyword density yet. Test a more natural wording variant against the existing pages. Keep the version that performs best without compromising readability or introducing manipulative repetition.';
   reason='You prefer natural keyword usage until there is stronger validation.';
  }else if(evidence===true){
   after='Preserve the existing test pages and replicate the result on a separate group before changing them. Treat the consultant’s recommendation as a risk hypothesis, not proof that the test failed.';
   reason='You prioritize reproducible internal experiments.';
  }else{after=before}
  if(after!==before)after+=' '+(risk===true?'Use a small follow-up test and a rollback threshold.':risk===false?'Require a stronger replication before rolling out sitewide.':'Monitor for spam risk and avoid unnatural repetition.');
  break;
 case 'Backlinks':
  before='Decline the paid followed placement because links purchased to pass ranking credit violate Google’s link-spam policy. Focus on earned links or paid placements marked as sponsored.';
  if(v('links')===true){after='Decline the followed link. '+(client?'Protect the client’s domain and document the policy risk.':'The potential upside does not justify the policy exposure.')+' Negotiate a sponsored placement only if referral traffic or leads justify the €300.';reason='You chose to reject paid followed links.'}
  else if(v('links')===false){after='Do not treat a past ranking increase as proof that the paid link caused it. Assess the publisher’s audience, expected referral value and the potential penalty. Negotiate a sponsored placement and compare its outcomes against earned outreach; paying for ranking credit violates Google’s policy.';reason='You prefer assessing evidence and commercial trade-offs before deciding.'}
  else after=before;
  break;
 case 'Content':
  before='Before scaling to 200 pages, review each page for originality, usefulness and factual accuracy. Avoid publishing large volumes of low-value material, regardless of how it was produced.';
  if(v('content')===true){after='The 15-page pilot generated 18 qualified leads. Expand to the next small batch rather than all 200 at once. Keep the same quality checks and track whether leads per page remain stable. Stop if new pages are duplicative, inaccurate or underperform.';if(cautious)after='Replicate the 15-page pilot with an independent quality review before approving more pages. If the lead rate holds, expand in small batches and stop if original value or quality falls.';reason='You said you would scale useful AI content based on measured results.'}
  else if(v('content')===false){after='Hold the 200-page rollout. Review the pilot’s original value, factual accuracy and lead quality, then require a second validated batch before authorizing a larger rollout.';reason='You prefer stronger quality validation before scaling AI content.'}
  else after=before;
  break;
 case 'Strategy':
  before='Review the established method and consult the industry adviser before adopting the unconventional approach more widely. Check whether the observed improvement is reproducible and whether there are hidden risks.';
  if(v('process')===true||evidence===true){after='Keep the unconventional process within the tested scope. A controlled 12% improvement is a concrete reason not to revert immediately. Replicate the result and monitor customer outcomes before making it the default.';if(cautious)after='Retain the pilot while independently validating the 12% improvement. Compare implementation risks with the standard method before deciding.';reason='Your answers favor tested improvements over generic guidance.'}
  else if(v('process')===false||evidence===false){after='Retain the standard process for untested teams. Run an independent comparison before introducing the alternative more widely; the initial 12% improvement is promising but may not generalize.';reason='You prefer established methods until there is stronger evidence.'}
  else after=before;
  break;
 case 'Automation':
  before='Assess operational risks, quality controls and staff training before expanding automation. Review whether the pilot results apply to the rest of the business.';
  if(v('automation')===true){after='Roll out to one more team first. The pilot saved 10 hours per week without an observed quality drop. Track error rates, time saved and exceptions; scale further only if the results hold.';reason='You favor expanding successful automation pilots gradually.'}
  else if(v('automation')===false){after='Do not roll out business-wide yet. Extend the pilot, check quality independently and define human oversight for exceptional cases before approving expansion.';reason='You prefer additional validation before scaling automation.'}
  else after=before;
  break;
 case 'Growth':
  before='Analyze traffic sources and conversion rates. Identify why increased visits are not converting into qualified leads before deciding on the next campaign.';
  if(outcomes===true){after='Do not increase the acquisition budget just because visits doubled. Segment by channel and landing page, identify where qualified leads are lost, and optimize conversion before buying more traffic.';reason='You prioritize qualified outcomes over activity metrics.'}
  else if(outcomes===false){after='Keep traffic growth as a leading indicator, but investigate lead quality and conversion lag. Monitor both visits and qualified leads before deciding whether the campaign deserves more budget.';reason='You treat leading indicators as useful alongside outcomes.'}
  else after=before;
  break;
 default:throw Error('Select one of the example questions.');
 }
 if(after!==before&&topic!=='Growth'&&outcomes===true)after+=' Judge success by qualified leads or the relevant business outcome.';
 if(after!==before&&direct&&topic==='Strategy')after=after.replace('Keep the unconventional process within the tested scope.','Keep the tested process.');
 if(after!==before&&v('challenge')===true&&topic==='Backlinks'&&v('links')===false)after+=' A correlation alone is too weak to justify the risk.';
 return {before,after,reason:reason||'You did not express a relevant preference for this example.'};
}
const api={compare};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MiniMeDemo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
