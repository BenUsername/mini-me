"""Local stdio MCP server exposing a DPO-trained adapter. No cloud calls."""
import os
os.environ['HF_HUB_OFFLINE']='1'
os.environ['TRANSFORMERS_OFFLINE']='1'
import argparse
from pathlib import Path
from mcp.server.fastmcp import FastMCP
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel
import torch
p=argparse.ArgumentParser();p.add_argument('--model',required=True);p.add_argument('--adapter',required=True);a=p.parse_args()
if not Path(a.model).is_dir() or not Path(a.adapter).is_dir():raise SystemExit('Use local model and adapter directories.')
device='cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
dtype=torch.float16 if device!='cpu' else torch.float32
tok=AutoTokenizer.from_pretrained(a.model,local_files_only=True)
base=AutoModelForCausalLM.from_pretrained(a.model,local_files_only=True,torch_dtype=dtype)
model=PeftModel.from_pretrained(base,a.adapter,local_files_only=True).to(device).eval()
server=FastMCP('private-judgment')
@server.tool()
def consult_judgment(question:str, evidence:str='')->str:
    """Ask the local specialist for a recommendation based on supplied evidence. Output is advisory, not guaranteed factual."""
    messages=[{'role':'user','content':question+'\n\nEvidence:\n'+evidence if evidence else question}]
    prompt=tok.apply_chat_template(messages,tokenize=False,add_generation_prompt=True)
    inputs=tok(prompt,return_tensors='pt',add_special_tokens=False).to(device)
    with torch.inference_mode():
        output=model.generate(**inputs,max_new_tokens=512,do_sample=False,pad_token_id=tok.eos_token_id)
    return tok.decode(output[0][inputs.input_ids.shape[1]:],skip_special_tokens=True)
if __name__=='__main__':server.run(transport='stdio')

