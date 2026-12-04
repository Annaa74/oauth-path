import {library} from './library.mjs';
import {research} from './research.mjs';
import {aiResearch} from './ai.mjs';
const buckets=new Map();
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function api(request,env={},fetcher=fetch){const u=new URL(request.url);
 if(u.pathname==='/api/library'&&request.method==='GET')return json(library);
 if(u.pathname==='/api/health')return json({ok:true,aiConfigured:Boolean(env.OPENROUTER_API_KEY),accessCodeRequired:Boolean(env.DEMO_ACCESS_CODE)});
 if(u.pathname!=='/api/research')return json({error:'Not found'},404);
 if(request.method!=='POST')return json({error:'Use POST'},405);
 const origin=request.headers.get('origin');if(origin&&origin!==u.origin)return json({error:'Cross-origin requests are not allowed'},403);
 if(env.DEMO_ACCESS_CODE&&request.headers.get('x-demo-code')!==env.DEMO_ACCESS_CODE)return json({error:'A reviewer access code is required. Ask the demo owner for it.'},401);
 if(Number(request.headers.get('content-length')||0)>3000)return json({error:'Request too large'},413);
 const raw=await request.text();if(raw.length>3000)return json({error:'Request too large'},413);
 let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
 if(typeof body.query!=='string'||!body.query.trim()||body.query.length>300)return json({error:'Enter an app name or public URL, up to 300 characters'},400);
 const id=request.headers.get('cf-connecting-ip')||'local';const now=Date.now();const b=buckets.get(id)||{time:now,count:0};if(now-b.time>3600000){b.time=now;b.count=0}if(b.count>=12)return json({error:'Demo limit reached: 12 requests per hour per worker instance. Try later.'},429);b.count++;buckets.set(id,b);if(buckets.size>1000)buckets.clear();
 try{return json(env.OPENROUTER_API_KEY?await aiResearch(body.query,env,fetcher):await research(body.query,fetcher))}catch(e){return json({error:e.name==='TimeoutError'?'Research timed out; try a direct documentation URL':e.message},502)}
}
