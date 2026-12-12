"""Split a ChatGPT/Claude JSON conversation export into smaller import files."""
import argparse,json
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('input');p.add_argument('--output',default='mini-me-import');a=p.parse_args()
data=json.loads(Path(a.input).read_text());data=data.get('conversations',[data]) if isinstance(data,dict) else data
if not isinstance(data,list):raise SystemExit('Expected list of conversations')
out=Path(a.output);out.mkdir(mode=0o700,parents=True,exist_ok=True)
batch=[];size=0;n=0
def flush():
    global n,batch,size
    if batch:
        n+=1;(out/('conversations-%04d.json'%n)).write_text(json.dumps(batch,ensure_ascii=False));batch=[];size=0
for c in data:
    b=len(json.dumps(c,ensure_ascii=False).encode())
    if b>15_000_000:print('Skipped oversized conversation; export it separately');continue
    if size+b>15_000_000:flush()
    batch.append(c);size+=b
flush();print(n,'files written')

