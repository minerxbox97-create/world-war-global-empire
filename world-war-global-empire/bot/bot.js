import 'dotenv/config';
const token=process.env.BALE_BOT_TOKEN;
const appUrl=process.env.PUBLIC_APP_URL;
if(!token) { console.error('Set BALE_BOT_TOKEN in environment'); process.exit(1); }
const api=`https://tapi.bale.ai/bot${token}`;
async function call(method,payload={}) {
 const r=await fetch(`${api}/${method}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
 const j=await r.json(); if(!j.ok) throw new Error(j.description||`Bale API ${method} failed`); return j.result;
}
async function poll(){
 let offset=0;
 console.log('Bale bot polling started');
 while(true){
  try{
   const updates=await call('getUpdates',{offset,timeout:25,allowed_updates:['message']});
   for(const u of updates||[]){
    offset=u.update_id+1;
    const m=u.message, chat=m?.chat?.id, txt=m?.text||'';
    if(!chat) continue;
    if(txt.startsWith('/start')){
      const keyboard=appUrl?{inline_keyboard:[[{text:'🎮 ورود به بازی',web_app:{url:appUrl}}]]}:undefined;
      await call('sendMessage',{chat_id:chat,text:'به WORLD WAR: GLOBAL EMPIRE خوش آمدید!\nبرای ورود به بازی از دکمه زیر استفاده کنید.',reply_markup:keyboard});
    } else if(txt==='/help'){
      await call('sendMessage',{chat_id:chat,text:'دستورها:\n/start - شروع و ورود به بازی\n/help - راهنما\n\nبرای دریافت اعلان‌های خصوصی، ابتدا ربات را Start کنید.'});
    } else {
      await call('sendMessage',{chat_id:chat,text:'برای راهنما /help را ارسال کنید.'});
    }
   }
  }catch(e){console.error('Polling error:',e.message);await new Promise(r=>setTimeout(r,4000));}
 }
}
poll();