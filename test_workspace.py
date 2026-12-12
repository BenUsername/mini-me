import unittest,tempfile
from pathlib import Path
from unittest.mock import patch
from workspace import Store, conversations, chat, draft
class WorkspaceTest(unittest.TestCase):
    def test_pipeline(self):
        with tempfile.TemporaryDirectory() as d:
            s=Store(Path(d)/'x.sqlite')
            data=[{'name':'SEO', 'chat_messages':[{'sender':'human','text':'How should we handle paid backlinks?'},{'sender':'assistant','text':'Never buy backlinks.'},{'sender':'human','text':'No, instead evaluate our evidence and risks.'},{'sender':'assistant','text':'Assess backlink data and risk before deciding.'}]}]
            import json
            r=s.ingest('claude.json',json.dumps(data),'chat')
            self.assertEqual(r,{'sources':1,'drafts':1})
            self.assertEqual(s.stats()['approved'],0)
            self.assertEqual(s.ingest('claude.json',json.dumps(data),'chat'),{'sources':0,'drafts':0})
            s.ingest('sop.md','Backlinks: measure conversion and ranking impact.','document')
            self.assertTrue(s.lookup('backlinks'))
            p=s.next();s.label(dict(p,status='a'))
            self.assertEqual(s.export()[0]['chosen'],'Assess backlink data and risk before deciding.')
            with patch('workspace.ollama',return_value='A private answer') as model:
                answer=chat(s,'qwen3:8b','backlinks',[])
                self.assertEqual(answer['answer'],'A private answer')
                self.assertIn('sop.md',answer['sources'])
                self.assertIn('Approved preferences',model.call_args.args[1][1]['content'])
            with patch('workspace.ollama',return_value='{"prompt":"Decision?","a":"One","b":"Two"}'):
                draft(s,'qwen3:8b','backlinks')
            self.assertEqual(s.stats()['pending'],1)
            s.clear();self.assertEqual(s.stats(),{'sources':0,'pending':0,'approved':0})
    def test_chatgpt_active_branch(self):
        def m(role,text,parent):return {'parent':parent,'message':{'author':{'role':role},'content':{'parts':[text]}}}
        data=[{'title':'Chat','current_node':'b','mapping':{'a':m('user','Question',None),'b':m('assistant','Current','a'),'c':m('assistant','Other branch','a')}}]
        self.assertEqual(list(conversations(data)),[('Chat',[('user','Question'),('assistant','Current')])])
if __name__=='__main__':unittest.main()

