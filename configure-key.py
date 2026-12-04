#!/usr/bin/env python3
import getpass, os, secrets, tempfile
from pathlib import Path
p=Path(__file__).parent/'.env.local'
key=getpass.getpass('Hugging Face token (hidden; inference permission required): ').strip()
if not key.startswith('hf_') or any(c.isspace() for c in key): raise SystemExit('Invalid Hugging Face token')
model=input('Hugging Face model [Qwen/Qwen3-32B:deepinfra]: ').strip() or 'Qwen/Qwen3-32B:deepinfra'
if any(c in model for c in '\r\n'): raise SystemExit('Invalid model')
fd,temporary=tempfile.mkstemp(prefix='.env.setup-',dir=p.parent)
try:
    with os.fdopen(fd,'w') as f:
        f.write('HF_TOKEN='+key+'\nHF_MODEL='+model+'\nDEMO_ACCESS_CODE='+secrets.token_urlsafe(18)+'\n')
    os.replace(temporary,p)
finally:
    if os.path.exists(temporary): os.unlink(temporary)
print('Hugging Face configured locally. Token is hidden and excluded from Git. Tell Codex: HF configured.')
