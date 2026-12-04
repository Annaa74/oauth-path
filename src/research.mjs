// Bounded, read-only research agent. It follows links; never executes page instructions.
export function safeUrl(value) {
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/[\[\]:]/.test(u.hostname)||/^\d/.test(u.hostname)||/(^|\.)(localhost|local|internal|test|invalid|example)$/.test(u.hostname)) throw new Error('Use a public HTTPS documentation URL.');
  u.hash=''; return u;
}
export function privateIP(ip){return /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|198\.(18|19)\.|22[4-9]\.|23\d\.|24\d\.|25[0-5]\.)/.test(ip)||ip==='::1'||/^(fc|fd|fe80|::ffff:)/i.test(ip);}
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#\d+;/g,' ');
export function plain(html){return decode(html.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<\/(p|li|h[1-6]|div)>/gi,'\n').replace(/<[^>]+>/g,' ')).split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);}
export function links(html,base){let found=[];for(const m of html.matchAll(/href=["']([^"']+)["']/gi)){try{const u=safeUrl(new URL(decode(m[1]),base).href);if(/oauth|authoriz|authenticat|developer|\/docs|integration|llms\.txt/i.test(u.href))found.push(u.href);}catch{}}return [...new Set(found)];}
export function observations(lines){const topics=[['Registration','register|create.{0,35}(app|client|integration)'],['Redirects','redirect.{0,25}(uri|url)|callback'],['Permissions','scope|permission|capabilit'],['Approval','verif|approval|review|distribution|marketplace'],['Credentials','client.secret|client.id|token.exchange']];return topics.flatMap(([topic,re])=>{let line=lines.find(s=>s.length>50&&s.length<1600&&new RegExp(re,'i').test(s));return line?[{topic,excerpt:line.split(/\s+/).slice(0,24).join(' ')}]:[]}).slice(0,1);}
async function getDoc(url,fetcher,depth=0){const u=safeUrl(url);if(depth>3)throw new Error('Too many redirects');
 // Verify DNS is publicly routable before each request, including redirects.
 const dns=await fetcher('https://cloudflare-dns.com/dns-query?name='+encodeURIComponent(u.hostname)+'&type=A',{headers:{accept:'application/dns-json'},signal:AbortSignal.timeout(7000)});
 const d=await dns.json();const ips=(d.Answer||[]).filter(x=>x.type===1).map(x=>x.data);if(!ips.length||ips.some(privateIP))throw new Error('Host did not resolve to a public IPv4 address');
 const r=await fetcher(u.href,{redirect:'manual',headers:{'User-Agent':'OAuthPathResearch/1.0 (public documentation only)','Accept':'text/html,text/plain,text/markdown'},signal:AbortSignal.timeout(10000)});
 if(r.status>=300&&r.status<400)return getDoc(new URL(r.headers.get('location'),u).href,fetcher,depth+1);
 if(!r.ok)throw new Error('Source returned HTTP '+r.status);
 const ct=r.headers.get('content-type')||'';if(!/text\/|json/.test(ct))throw new Error('Not a text source');
 const reader=r.body.getReader();let parts=[],bytes=0;while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>700000){await reader.cancel();throw new Error('Source exceeds 700 KB reading limit');}parts.push(value);}
 const data=new Uint8Array(bytes);let offset=0;for(const a of parts){data.set(a,offset);offset+=a.length;}return {url:u.href,html:new TextDecoder().decode(data)};
}
export async function research(input,fetcher=fetch,options={}){
 const q=String(input||'').trim();if(!q||q.length>300)throw new Error('Enter an app name or public documentation URL (up to 300 characters).');
 let candidates=[],log=[],failures=[];
 if(/^https:\/\//i.test(q)){candidates=[safeUrl(q).href];log.push('Starting from the supplied public URL.');}
 else if(q.includes('://'))throw new Error('Only public HTTPS URLs are supported.');
 else if(/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(q)){candidates=[safeUrl('https://'+q).href];}
 else {
  log.push('Searching for OAuth documentation for '+q+'.');
  const r=await fetcher('https://html.duckduckgo.com/html/?q='+encodeURIComponent(q+' OAuth developer documentation'),{signal:AbortSignal.timeout(10000)});
  const h=await r.text();for(const m of h.matchAll(/href="([^"]+)"/g)){try{const u=new URL(decode(m[1]),'https://html.duckduckgo.com');const target=u.searchParams.get('uddg');if(target&&/oauth|auth|developer|docs/i.test(target))candidates.push(safeUrl(target).href);}catch{}}
  candidates=[...new Set(candidates)].slice(0,3);
 }
 const visited=new Set(),sources=[],findings=[],evidence=[];let attempts=0;
 while(candidates.length&&attempts<5){let url=candidates.shift();if(visited.has(url))continue;visited.add(url);attempts++;try{const doc=await getDoc(url,fetcher);const lines=plain(doc.html);const relevant=lines.some(x=>/oauth/i.test(x));log.push('Read '+doc.url+(relevant?' — OAuth mentioned.':' — no OAuth evidence found.'));
  if(relevant){const id='live-'+sources.length;sources.push({id,title:(lines.find(x=>x.length>10&&x.length<100)||new URL(doc.url).hostname).slice(0,100),url:doc.url,checked:new Date().toISOString().slice(0,10)});if(options.includeEvidence)evidence.push({id,url:doc.url,text:lines.filter(x=>/oauth|scope|redirect|callback|register|client|verif|review|permission|approval|consent|token|distribut/i.test(x)).join('\n').slice(0,14000)});for(const o of observations(lines))findings.push({...o,source:id});}
  candidates.push(...links(doc.html,doc.url).filter(x=>!visited.has(x)).sort((a,b)=>Number(/oauth/i.test(b))-Number(/oauth/i.test(a))).slice(0,5));
 }catch(e){failures.push({url,error:e.message});log.push('Could not verify '+url+': '+e.message);}}
 const named=/^https?:|^[\w.-]+\.[a-z]{2,}$/i.test(q)?new URL(q.startsWith('https')?q:'https://'+q).hostname:q;
 return {...(options.includeEvidence?{evidence}:{}),id:'live',name:named,mode:'live',tag:sources.length?'Source research':'Needs documentation',difficulty:'Not yet scored',checked:new Date().toISOString().slice(0,10),evidenceLevel:'Live document extraction; no account setup attempted',summary:sources.length?'The runner found OAuth-related documentation. Treat this as an evidence packet, not a verified launch plan. Confirm the provider identity and each requirement before following it.':'No usable OAuth documentation was retrieved. This does not establish that OAuth is unsupported. Try the provider’s direct OAuth documentation URL.',effort:'Unknown — not enough validated setup evidence to estimate.',wait:'Unknown — no provider SLA has been confirmed.',next:sources.length?'Open the source links, confirm they belong to the provider, and resolve the unknowns below before registering an app.':'Paste a direct public OAuth documentation URL and research again.',sources,findings,log,failures,steps:[['Confirm the authentication model','Verify that the source describes provider OAuth app registration rather than merely signing into a consumer app.','general','Developer'],['Extract prerequisites and callback configuration','Use the cited documentation to list account permissions, client settings and the exact callback URL required by your integration.','general','Agent drafts; human verifies'],['Test before planning launch','After a person registers the app, test consent with a second account; separate that result from distribution approval.','general','Developer + account owner']],blockers:[['Missing or inaccessible documentation','Try the direct developer documentation URL. If it remains unavailable, ask provider support for registration and review requirements.','general']],unknowns:['Provider ownership of discovered sources requires human confirmation.','Exact scopes, account tier and app-registration permissions have not been validated.','Distribution approval requirements, cost and timing remain unverified.','No OAuth client was registered and no tokens were exchanged.'],handoff:'This bounded, rule-based agent searches, follows documentation links and extracts short evidence snippets. It does not use an LLM, log into providers, create apps, grant permissions or submit approvals. The live result is intentionally preliminary; curated guides are more complete.'};
}
