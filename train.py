"""Offline-capable DPO LoRA training. Run on a machine with a suitable CUDA GPU."""
import argparse, json, os, random
from pathlib import Path
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--data', required=True); p.add_argument('--model', required=True, help='Local model directory')
    p.add_argument('--output', default='adapter'); p.add_argument('--seed', type=int, default=42)
    a=p.parse_args()
    os.environ['HF_HUB_OFFLINE']='1'; os.environ['TRANSFORMERS_OFFLINE']='1'; os.environ['WANDB_DISABLED']='true'
    from datasets import Dataset
    from transformers import AutoTokenizer, AutoModelForCausalLM
    from trl import DPOTrainer, DPOConfig
    from peft import LoraConfig
    import torch
    if not torch.cuda.is_available(): raise SystemExit('This reference trainer requires a CUDA GPU.')
    if not Path(a.model).is_dir(): raise SystemExit('Supply a downloaded local model directory.')
    rows=[json.loads(l) for l in Path(a.data).read_text().splitlines() if l.strip()]
    rows=[{k:r[k] for k in ('prompt','chosen','rejected')} for r in rows]
    if len(rows)<10: raise SystemExit('At least 10 pairs required; 100+ diverse pairs recommended.')
    if any(not all(isinstance(v,str) and v.strip() for v in r.values()) or r['chosen']==r['rejected'] for r in rows): raise SystemExit('Invalid preference pair.')
    # Group repeated questions together so they do not leak into evaluation.
    groups={}
    for r in rows: groups.setdefault(r['prompt'],[]).append(r)
    keys=list(groups); random.Random(a.seed).shuffle(keys)
    if len(keys)<5: raise SystemExit('Need at least five distinct prompts.')
    cut=max(1,len(keys)//5)
    test=[r for k in keys[:cut] for r in groups[k]]
    train=[r for k in keys[cut:] for r in groups[k]]
    tok=AutoTokenizer.from_pretrained(a.model,local_files_only=True)
    if tok.pad_token is None: tok.pad_token=tok.eos_token
    model=AutoModelForCausalLM.from_pretrained(a.model,local_files_only=True,torch_dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16)
    config=DPOConfig(output_dir=a.output,per_device_train_batch_size=1,per_device_eval_batch_size=1,gradient_accumulation_steps=8,gradient_checkpointing=True,learning_rate=5e-6,num_train_epochs=1,max_length=1536,bf16=torch.cuda.is_bf16_supported(),fp16=not torch.cuda.is_bf16_supported(),eval_strategy='epoch',report_to='none',seed=a.seed)
    def chat(rows):
        return Dataset.from_list([{'prompt':[{'role':'user','content':r['prompt']}], 'chosen':[{'role':'assistant','content':r['chosen']}], 'rejected':[{'role':'assistant','content':r['rejected']}]} for r in rows])
    trainer=DPOTrainer(model=model,args=config,processing_class=tok,train_dataset=chat(train),eval_dataset=chat(test),peft_config=LoraConfig(r=8,lora_alpha=16,target_modules='all-linear',task_type='CAUSAL_LM'))
    trainer.train(); trainer.save_model(a.output)
    print(trainer.evaluate())
if __name__=='__main__': main()

