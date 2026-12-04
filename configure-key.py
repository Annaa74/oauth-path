#!/usr/bin/env python3
import getpass, os, secrets
from pathlib import Path
p=Path(__file__).parent/'.env.local'
key=getpass.getpass('OpenRouter API key (hidden): ').strip()
if not key or any(c in key for c in '\r\n'): raise SystemExit('Invalid key input')
model=input('OpenRouter model [openai/gpt-4.1-mini]: ').strip() or 'openai/gpt-4.1-mini'
if any(c in model for c in '\r\n'): raise SystemExit('Invalid model')
fd=os.open(p,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
with os.fdopen(fd,'w') as f:f.write('OPENROUTER_API_KEY='+key+'\nOPENROUTER_MODEL='+model+'\nDEMO_ACCESS_CODE='+secrets.token_urlsafe(18)+'\n')
os.chmod(p,0o600)
print('Configured locally. Key is hidden and excluded from Git. Tell Codex: key configured.')
