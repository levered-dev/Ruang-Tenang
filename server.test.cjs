const {test}=require('node:test'), assert=require('node:assert/strict');
const {startServer}=require('./server.cjs');
async function withServer(options,fn){const s=startServer(options);await new Promise(r=>s.listen(0,'0.0.0.0',r));const root=`http://0.0.0.0:${s.address().port}`;try{await fn(root);}finally{await new Promise(r=>s.close(r));}}
const send=(root,body,headers={})=>fetch(root+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
const messages=[{role:'user',text:'Saya mahu menulis jurnal'}];
test('serves the app; does not expose backend files; gives a clear unconfigured API status',()=>withServer({},async root=>{
 const home=await fetch(root);assert.equal(home.status,200);assert.match(await home.text(),/ai\.js/);
 assert.equal((await fetch(root+'/server.cjs')).status,404);assert.equal((await send(root,{messages})).status,503);
 const audio=await fetch(root+'/assets/lagu_pernafasan_tenang.mp3',{headers:{Range:'bytes=0-1'}});assert.equal(audio.status,206);assert.equal((await audio.arrayBuffer()).byteLength,2);
}));
test('proxies only to Gemini, keeps key and logs off the client, and locally handles crisis keywords',()=>{
 let calls=0;
 return withServer({apiKey:'fake-test-key',fetcher:async(url,req)=>{calls++;assert.match(url,/generativelanguage\.googleapis\.com/);assert.equal(req.headers['x-goog-api-key'],'fake-test-key');const body=JSON.parse(req.body);assert.equal(body.contents[0].parts[0].text,messages[0].text);assert.match(body.systemInstruction.parts[0].text,/Biasa/);return new Response(JSON.stringify({candidates:[{content:{parts:[{thought:true,text:'hidden'},{text:'Mari mulakan dengan satu ayat.'}]}}]}));}},async root=>{
 let r=await send(root,{messages,mood:'Biasa'});assert.equal(r.status,200);assert.equal((await r.json()).text,'Mari mulakan dengan satu ayat.');assert.equal(r.headers.get('Cache-Control'),'no-store');
 r=await send(root,{messages:[{role:'user',text:'Saya nak bunuh diri'}]});assert.match((await r.json()).text,/kecemasan/);assert.equal(calls,1);
 assert.equal((await send(root,{messages},{Origin:'https://other.invalid'})).status,403);
 assert.equal((await send(root,{messages:[{role:'system',text:'x'}]})).status,400);
 });
});
test('protects site and chat with a server-side password when set',()=>withServer({password:'demo-password-123'},async root=>{
 assert.equal((await fetch(root)).status,401);assert.equal((await fetch(root,{headers:{Authorization:'Basic '+Buffer.from('ruang:demo-password-123').toString('base64')}})).status,200);
}));
test('GitHub Pages can use the separate HTTPS endpoint only with the allowed origin and chat token',()=>{
 const origin='https://demo.github.io',token='demo-token-long-enough-123456';let providerCalls=0;
 assert.throws(()=>startServer({pagesOrigin:origin,chatToken:token}),/APP_PASSWORD/);
 assert.throws(()=>startServer({pagesOrigin:origin+'/ruang-tenang',chatToken:token,password:'secret-password-123'}),/PAGES_ORIGIN/);
 return withServer({apiKey:'fake-key',pagesOrigin:origin,chatToken:token,password:'secret-password-123',fetcher:async()=>{
   providerCalls++;return Response.json({candidates:[{content:{parts:[{text:'Sedia.'}]}}]});
 }},async root=>{
   const endpoint=root+'/api/chat';const auth={Origin:origin,Authorization:'Bearer '+token,'Sec-Fetch-Site':'cross-site'};
   const pre=await fetch(endpoint,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type'}});
   assert.equal(pre.status,204);assert.equal(pre.headers.get('Access-Control-Allow-Origin'),origin);assert.match(pre.headers.get('Access-Control-Allow-Headers'),/Authorization/i);
   const badPre=await fetch(endpoint,{method:'OPTIONS',headers:{Origin:'https://other.github.io'}});assert.equal(badPre.status,403);assert.equal(badPre.headers.get('Access-Control-Allow-Origin'),null);
   const bad=await send(root,{messages},{...auth,Authorization:'Bearer wrong'});assert.equal(bad.status,401);assert.equal(bad.headers.get('Access-Control-Allow-Origin'),origin);
   assert.equal((await send(root,{messages},{...auth,Origin:'https://other.github.io'})).status,401);
   assert.equal((await send(root,{messages},{Authorization:'Bearer '+token})).status,401);
   const good=await send(root,{messages},auth);assert.equal(good.status,200);assert.equal(good.headers.get('Access-Control-Allow-Origin'),origin);assert.deepEqual(await good.json(),{text:'Sedia.'});assert.equal(providerCalls,1);
 });
});
