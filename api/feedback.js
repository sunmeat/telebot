const limits=new Map();
function allowed(ip,now){for(const [k,v] of limits){if(v.until<=now)limits.delete(k);}let entry=limits.get(ip);if(!entry){if(limits.size>=10000)return false;entry={n:0,until:now+600000};limits.set(ip,entry);}return ++entry.n<=5;}
export function createHandler({env=process.env,fetcher=fetch,limit=allowed}={}){return async function handler(req,res){
 const respond=(code,data)=>res.status(code).json(data);
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return respond(405,{error:"Дозволено лише POST."});}
 const host=req.headers.host,origin=req.headers.origin;
 if(origin&&origin!=="https://"+host&&!(env.NODE_ENV!=="production"&&origin==="http://"+host))return respond(403,{error:"Запит із чужого сайту."});
 if(!String(req.headers["content-type"]||"").startsWith("application/json"))return respond(415,{error:"Очікується JSON."});
 let b=req.body;if(typeof b==="string"){if(b.length>12000)return respond(413,{error:"Завеликий запит."});try{b=JSON.parse(b);}catch{return respond(400,{error:"Некоректний JSON."});}}
 if(!b||typeof b!=="object"||Array.isArray(b)||Object.keys(b).some(k=>!["name","contact","message","website"].includes(k)))return respond(400,{error:"Некоректна форма."});
 if(b.website)return respond(400,{error:"Некоректна форма."});
 const fields=[["name",80],["contact",120],["message",2000]];for(const [key,max] of fields){if(typeof b[key]!=="string"||!b[key].trim()||b[key].length>max)return respond(400,{error:"Перевірте заповнення полів."});}
 const token=env.TELEGRAM_BOT_TOKEN,chat=env.TELEGRAM_CHAT_ID;if(!token||!/^\d+$/.test(chat||""))return respond(503,{error:"Форма ще не налаштована. Напишіть напряму в Telegram."});
 const ip=String(req.headers["x-vercel-forwarded-for"]||req.headers["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0].trim();
 if(!limit(ip,Date.now())){res.setHeader("Retry-After","600");return respond(429,{error:"Забагато запитів. Спробуйте через 10 хвилин."});}
 const text=["📩 Нове повідомлення із сайту Telebot","Ім’я: "+b.name.trim(),"Контакт: "+b.contact.trim(),"","Повідомлення:",b.message.trim()].join("\n");
 try{const r=await fetcher("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text,link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(8000)});const data=await r.json();if(!r.ok||!data.ok)return respond(502,{error:"Telegram не підтвердив доставку. Спробуйте пізніше."});return respond(200,{ok:true});}catch{return respond(502,{error:"Не вдалося підтвердити доставку. Спробуйте пізніше."});}
};}
export default createHandler();