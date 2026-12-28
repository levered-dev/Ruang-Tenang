'use strict';
const http=require('node:http'), fs=require('node:fs/promises'), path=require('node:path'), {timingSafeEqual}=require('node:crypto');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.ttf':'font/ttf'};
const moods=new Set(['Marah','Sedih','Biasa','Baik','Sangat baik','Sangat sedih']);
const crisis=/\b(?:bunuh diri|nak mati|membunuh diri|cederakan diri|kill myself|suicide|end my life|want to die)\b/i;
const instruction='Anda Ruang Tenang AI, teman refleksi kesejahteraan. Jawab ringkas, empati dan natural dalam Bahasa Melayu atau bahasa pengguna. Bukan pengamal perubatan: jangan diagnosis, jangan nasihat ubah dos/ubat, jangan memberi arahan berbahaya. Jika ada risiko serius, utamakan keselamatan dan galakkan hubungi perkhidmatan kecemasan tempatan, orang dipercayai atau profesional. Tawarkan langkah kecil untuk refleksi, jurnal atau pernafasan. Jangan mengandaikan emosi berdasarkan gambar.';
const json=(res,status,msg)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(msg));
function matched(a,b){const x=Buffer.from(a||''),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
function startServer({apiKey='',model='gemini-3.5-flash-lite',password='',pagesOrigin='',chatToken='',publicChat=false,fetcher=globalThis.fetch}={}){
 if(!/^gemini-[a-z0-9._-]{1,60}$/i.test(model))throw Error('GEMINI_MODEL mesti nama model Gemini yang sah.');
 if(pagesOrigin){if(!publicChat&&password.length<12)throw Error('Tetapkan APP_PASSWORD (minimum 12 aksara) apabila PAGES_ORIGIN digunakan.');const u=new URL(pagesOrigin);if(u.protocol!=='https:'||u.origin!==pagesOrigin||chatToken.length<24||!/^[A-Za-z0-9._~-]+$/.test(chatToken))throw Error('Tetapkan PAGES_ORIGIN sebagai origin HTTPS dan CHAT_ACCESS_TOKEN (sekurang-kurangnya 24 aksara URL-safe).');}
 const limit=new Map();let total=0, globalStart=Date.now(), openCount=0, openDay=new Date().toISOString().slice(0,10);
 return http.createServer(async(req,res)=>{
 try{
 const raw=req.url||'/', p=new URL(raw,'http://local.invalid').pathname;
 const origin=req.headers.origin;
 const external=p==='/api/chat'&&!!pagesOrigin&&origin===pagesOrigin;
 if(external){res.setHeader('Access-Control-Allow-Origin',pagesOrigin);res.setHeader('Vary','Origin');}
 if(p==='/api/chat'&&req.method==='OPTIONS'){
   if(!external){json(res,403,{error:'origin'});return;}
   res.writeHead(204,{'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600'}).end();return;
 }
 if(external&&!matched(req.headers.authorization,'Bearer '+chatToken)){json(res,401,{error:'chat_token'});return;}
 if(password&&!publicChat&&!external){const expected='Basic '+Buffer.from('ruang:'+password).toString('base64');if(!matched(req.headers.authorization,expected)){res.writeHead(401,{'WWW-Authenticate':'Basic realm="Ruang Tenang", charset="UTF-8"','Cache-Control':'no-store'}).end('Akses peribadi Ruang Tenang.');return;}}
 if(p==='/api/chat'){
   if(req.method!=='POST'){json(res,405,{error:'method'});return;}
   if(origin&&!external){let same=false;try{same=new URL(origin).host===req.headers.host;}catch{}if(!same){json(res,403,{error:'origin'});return;}}
   if(!external&&req.headers['sec-fetch-site']==='cross-site'){json(res,403,{error:'origin'});return;}
   if(!apiKey){json(res,503,{error:'not_configured'});return;}
   if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){json(res,415,{error:'content_type'});return;}
   const chunks=[];let len=0;for await(const chunk of req){len+=chunk.length;if(len>100000){json(res,413,{error:'size'});return;}chunks.push(chunk);}
   let payload;try{payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{json(res,400,{error:'json'});return;}
   const {messages,mood}=payload||{};
   if(!Array.isArray(messages)||messages.length<1||messages.length>13||messages[messages.length-1]?.role!=='user'||(mood!==undefined&&!moods.has(mood))||!messages.every(m=>m&&['user','model'].includes(m.role)&&typeof m.text==='string'&&m.text.trim()&&m.text.length<=(m.role==='user'?2000:6000))){json(res,400,{error:'messages'});return;}
   if(crisis.test(messages[messages.length-1].text)){json(res,200,{text:'Jika anda mungkin mencederakan diri sekarang atau tidak selamat, hubungi perkhidmatan kecemasan tempatan atau pergi ke jabatan kecemasan. Jika boleh, hubungi orang yang dipercayai untuk menemani anda.'});return;}
   const now=Date.now();if(now-globalStart>=60000){globalStart=now;total=0;limit.clear();}const ip=req.socket.remoteAddress, used=limit.get(ip)||0;const anon=publicChat&&!external;
   if(anon){const utcDay=new Date(now).toISOString().slice(0,10);if(utcDay!==openDay){openDay=utcDay;openCount=0;}if(openCount>=100){json(res,429,{error:'daily_limit'});return;}}
   if(used>=(anon?8:12)||total>=(anon?20:45)){json(res,429,{error:'rate_limit'});return;}limit.set(ip,used+1);total++;if(anon)openCount++;
   const contents=[];for(const m of messages){if(!contents.length&&m.role==='model')continue;const previous=contents[contents.length-1], part={text:m.text};if(previous?.role===m.role)previous.parts.push(part);else contents.push({role:m.role,parts:[part]});}
   const reply=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify({systemInstruction:{parts:[{text:instruction+(mood?` Emosi hari ini yang pengguna pilih untuk kongsi: ${mood}.`:'')}]},contents,generationConfig:{maxOutputTokens:850,temperature:.6}}),signal:AbortSignal.timeout(40000)});
   if(!reply.ok){json(res,reply.status===429?429:502,{error:'provider'});return;}
   const body=await reply.json(), text=body.candidates?.[0]?.content?.parts?.filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join('\n').trim().slice(0,6000);if(!text){json(res,502,{error:'empty'});return;}
   json(res,200,{text});return;
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
 if(p!=='/'&&!/^\/(?:index\.html|app\.js|ai\.js|styles\.css|sw\.js|manifest\.webmanifest|(?:assets|icons)\/[a-z\d_.-]+\.(?:png|webp|mp3|ttf))$/i.test(p)){res.writeHead(404).end();return;}
 const f=path.join(__dirname,p==='/'?'index.html':p.slice(1));let b;try{b=await fs.readFile(f);}catch{res.writeHead(404).end();return;}
 const headers={'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Length':b.length};
 if(path.extname(f)==='.mp3'){headers['Accept-Ranges']='bytes';if(req.headers.range){const m=/^bytes=(\d*)-(\d*)$/i.exec(req.headers.range);const a=m?.[1]?Number(m[1]):Math.max(0,b.length-Number(m?.[2]||0)), z=m?.[1]&&m[2]?Math.min(b.length-1,Number(m[2])):b.length-1;if(!m||a>z||a>=b.length){res.writeHead(416,{'Content-Range':`bytes */${b.length}`}).end();return;}headers['Content-Range']=`bytes ${a}-${z}/${b.length}`;headers['Content-Length']=z-a+1;res.writeHead(206,headers).end(req.method==='HEAD'?undefined:b.subarray(a,z+1));return;}}
 res.writeHead(200,headers).end(req.method==='HEAD'?undefined:b);
 }catch{if(!res.headersSent)json(res,502,{error:'request_failed'});else res.end();}
 });
}
if(require.main===module){const onRender=process.env.RENDER==='true', host=onRender?'0.0.0.0':(process.env.HOST||'127.0.0.1'), port=Number(process.env.PORT||(onRender?10000:8753)), apiKey=process.env.GEMINI_API_KEY?.trim()||'', password=process.env.APP_PASSWORD||'', publicChat=(process.env.PUBLIC_CHAT??(onRender?'true':'false'))==='true';if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT mesti nombor port, bukan alamat HOST.');if(!publicChat&&apiKey&&(onRender||process.env.NODE_ENV==='production'||!['127.0.0.1','::1','localhost'].includes(host))&&password.length<12)throw Error('Tetapkan APP_PASSWORD (sekurang-kurangnya 12 aksara) untuk hos sembang di luar komputer anda.');startServer({apiKey,password,publicChat,pagesOrigin:process.env.PAGES_ORIGIN||'',chatToken:process.env.CHAT_ACCESS_TOKEN||'',model:process.env.GEMINI_MODEL||'gemini-3.5-flash-lite'}).listen(port,host,()=>console.log(`Ruang Tenang: http://${host}:${port} (Gemini ${apiKey?'dikonfigurasi':'belum dikonfigurasi'}${publicChat?', akses awam':''})`));}
module.exports={startServer};
