const api='https://trinity-coach-desk.kingmarion1234.chatgpt.site';
const $=s=>document.querySelector(s);
const online=document.createElement('button');online.id='online';online.textContent='Book a free discovery call';online.hidden=true;$('.discovery .button').before(online,' ');
const form=$('#booking-form'),dialog=$('#booking'),notice=$('#booking-status'),button=$('#book-submit');
async function request(path,body){
 const r=await fetch(api+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 const result=await r.json();if(!r.ok)throw Error(result.error||'Please call us to book.');return result
}
const copy={intro:'.hero-intro',welcome:'.hero-text',bio:'.about-copy .credentials + p',approach:'.about-copy .credentials + p + p',services:'.coaching .section-heading > p',visit:'.visit-grid h2 + p',closing:'.discovery h2 + p'};
function publish(content){
 for(const [key,selector] of Object.entries(copy))if(content[key]){$(selector).textContent=content[key];$(selector).style.whiteSpace='pre-line'}
 if(content.headline){
   const title=$('#hero-title'),lines=content.headline.split('\n');title.replaceChildren();
   for(const [i,line] of lines.entries()){if(i)title.append(document.createElement('br'));const part=document.createElement(i===lines.length-1?'em':'span');part.textContent=line;part.style.whiteSpace='normal';title.append(part)}
   title.style.overflowWrap='anywhere';
 }
 for(const [k,sel] of [['portrait','.about-image img'],['practice','.reel-art img']])if(content[k])$(sel).src=api+'/photo/'+k+'?v='+encodeURIComponent(content[k]);
}
let id;
function resetCode(){id=null;$('#verification').hidden=true;$('#pin').required=false;$('#pin').value='';button.textContent='Email me a code';notice.textContent=''}
form.elements.email.oninput=resetCode;
$('#again').onclick=resetCode;
$('#close-booking').onclick=()=>dialog.close();
async function init(){
 const {content,slots,duration}=await request('/info');publish(content);if(!slots.length)return;
 const select=form.elements.slot;
 for(const s of slots)select.add(new Option(new Date(s+'Z').toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'UTC'})+' ET',s));
 $('#length').textContent=duration+' minutes · Telephone · Eastern time';
 const open=ev=>{ev.preventDefault();dialog.showModal()};
 $('.hero-cta').href='#booking';$('.hero-cta').onclick=open;
 $('#online').hidden=false;$('#online').onclick=open;
 $('.booking-note').textContent='Book online or call to arrange another time.';
}
form.onsubmit=async ev=>{
 ev.preventDefault();button.disabled=true;
 try{
  const values=Object.fromEntries(new FormData(form));let p=values.phone.replace(/\D/g,'').replace(/^1/,'');
  if(!/^[2-9]\d{9}$/.test(p))throw Error('Please enter a 10-digit US phone number.');
  if(!id){
   notice.textContent='Sending your code…';
   const r=await request('/verify',{slot:values.slot,email:values.email});id=r.id;
   $('#verification').hidden=false;$('#pin').required=true;$('#pin').focus();button.textContent='Confirm appointment';notice.textContent='Check your email. The code expires in 10 minutes.';
  }else{
   notice.textContent='Saving your appointment…';
   const result=await request('/reserve',{...values,id,phone:'+1'+p,sms:form.elements.sms.checked});
   if(result.confirmed){
    notice.textContent='Booked for '+form.elements.slot.selectedOptions[0].text+'. Dr. Harris will call the number you provided. '+(result.clientEmail==='Submitted'?'Check your email for confirmation.':'Please save this time. Email delivery could not be confirmed.')+(result.clientText==='Check failed'?' Text delivery could not be confirmed.':'');
    form.hidden=true;$('#booking-title').textContent='You’re booked.';
   }
  }
 }catch(err){notice.textContent=err instanceof TypeError?'Please call 803-774-3296 to check your appointment.':err.message}
 finally{button.disabled=false}
};
init().catch(()=>{});
