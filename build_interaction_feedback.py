"""Idempotent global feedback injection, also used by page build entry points."""
from pathlib import Path
ROOT=Path(__file__).resolve().parent
TAG='<link rel="stylesheet" href="/interaction-feedback.css"><script src="/interaction-feedback.js" defer></script>'
def inject_feedback():
 count=0
 for p in (ROOT/'dist').rglob('*.html'):
  s=p.read_text()
  if '</head>' not in s or '/interaction-feedback.js' in s:continue
  p.write_text(s.replace('</head>',TAG+'</head>',1));count+=1
 return count
if __name__=='__main__':print('Feedback enabled on',inject_feedback(),'pages')
