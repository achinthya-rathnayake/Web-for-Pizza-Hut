// ===== Change your details here =====
const SHOP="My Pizza Shop", PHONE=""; // e.g. "94771234567"
const PIZZAS=[ // word, name, description, colour, toppings, photo
 ["CLASSIC","Margherita","Classic tomato, melted cheese and fresh basil on a golden crust.","#c4161c",[],"p1"],
 ["FIERY","Fiery Chicken","Spicy chicken, jalapeños and rich cheese with a fiery kick.","#8c1d0c",[],"p2"],
 ["MIGHTY","Mighty Meat – Chicken","Juicy chicken and hearty meat toppings loaded over melted cheese.","#6b3218",[],"p3"],
 ["PARADISO","Pepperoni Paradiso","Savoury pepperoni, melted cheese and a touch of jalapeño.","#14553a",[],"p4"],
 ["DEVILLED","Devilled Chicken","Spiced chicken, red peppers and onion baked with rich, melted cheese.","#5b1746",[],"p5"],
 ["BEEF","Beef Pepperoni","Beef pepperoni and jalapeños over a cheesy tomato base.","#1c2a5a",[],"p6"]
];
// ====================================
const ART={"shreds": "images/cheese-shreds.webp", "dough": "images/dough.webp","sauce": "images/sauce.webp","cheese": "images/mozzarella.webp","pepperoni": "images/pepperoni.webp","onion": "images/onion.webp","mushroom": "images/mushroom.webp","chicken": "images/chicken.webp","olive": "images/olive.webp", "p1": "images/margherita.webp", "p2": "images/fiery-chicken.webp", "p3": "images/mighty-meat.webp", "p4": "images/pepperoni-paradiso.webp", "p5": "images/devilled-chicken.webp", "p6": "images/beef-pepperoni.webp", "basil": "images/basil-leaf.webp", "leaf2": "images/basil-leaf-2.webp", "chilli": "images/chilli-slice.webp", "sprig": "images/basil-sprig.webp", "pepper": "images/red-chilli.webp", "tomato": "images/tomato-slice.webp"}, IMG={};
(async()=>{
await Promise.all(Object.entries(ART).map(([k,src])=>new Promise(done=>{const i=new Image();i.onload=i.onerror=done;i.src=src;IMG[k]=i})));
const $=s=>document.querySelector(s), TAU=Math.PI*2;
const el=(tag,html,parent)=>{const e=document.createElement(tag);e.innerHTML=html;parent.append(e);return e};
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function soft(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+"00");dot(c,x,y,r,g)}
function topping(c,t,s){
  const im=IMG[t],k=s*(t=="olive"?1.7:2.8)/Math.max(im.width,im.height);c.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);
}
// stage: 0 dough, 1 sauce, 2 cheese, 3 toppings
function pizza(cv,tops,stage=3,photo){
  const c=cv.getContext("2d"),w=cv.width,m=w/2,R=w*.46,r=rnd(7);
  c.clearRect(0,0,w,w);
  if(photo&&stage==3){ // perfect circle with a raised, rounded crust
    const R2=w*.452,g=c.createRadialGradient(m,m,0,m,m,R2);
    [[0,"#0000"],[.76,"#0000"],[.83,"#3a120055"],[.91,"#fff3c555"],[.96,"#8a470033"],[1,"#2a0d00cc"]].forEach(s=>g.addColorStop(...s));
    c.save();c.beginPath();c.arc(m,m,R2,0,TAU);c.clip();c.drawImage(IMG[photo],0,0,w,w);dot(c,m,m,R2,g);c.restore();return}
  c.drawImage(IMG[["dough","sauce","cheese","cheese"][stage]],0,0,w,w);
  if(stage<3)return;
  if(tops.includes("cheese")){c.save();c.beginPath();c.arc(m,m,w*.33,0,TAU);c.clip();c.translate(m,m);c.rotate(1.7);c.drawImage(IMG.cheese,-m,-m,w,w);c.restore()}
  const list=tops.filter(t=>t!="cheese"),n=Math.ceil(26/Math.max(2,list.length))+3;
  list.forEach(t=>{for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r())*R*.7;c.save();c.translate(m+Math.cos(a)*d,m+Math.sin(a)*d);c.rotate(r()*TAU);c.shadowColor="#0008";c.shadowBlur=w*.012;c.shadowOffsetY=w*.006;topping(c,t,w*.036);c.restore()}});
}
document.querySelectorAll(".shop").forEach(e=>e.textContent=SHOP);document.title=SHOP;
const orderDialog=$("#orderDialog"),orderForm=$("#orderForm"),orderPizza=$("#orderPizza");
const choosePizza=document.createElement("option");choosePizza.value="";choosePizza.textContent="Select a pizza";choosePizza.disabled=true;choosePizza.selected=true;orderPizza.append(choosePizza);
PIZZAS.forEach((p,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=p[1];orderPizza.append(option)});
const openOrder=msg=>{
  orderForm.reset();$("#orderStatus").textContent="";
  const selected=PIZZAS.findIndex(p=>msg.includes(p[1]));
  orderPizza.value=selected>=0?String(selected):"";
  if(msg.includes("custom pizza with:"))$("#orderNotes").value=msg.split("custom pizza with:")[1].trim();
  orderDialog.showModal();
};
const order=(a,msg)=>{a.href="#orderForm";a.onclick=e=>{e.preventDefault();openOrder(msg)}};
document.querySelectorAll("[data-order]").forEach(a=>order(a,"Hi, I'd like to order a pizza."));
$(".orderClose").onclick=()=>orderDialog.close();
orderDialog.addEventListener("click",e=>{if(e.target===orderDialog)orderDialog.close()});
orderForm.addEventListener("submit",e=>{
  e.preventDefault();
  if(!orderForm.reportValidity())return;
  const recipient=PHONE.replace(/\D/g,"");
  if(!recipient){$("#orderStatus").textContent="The shop WhatsApp number has not been added yet. Your order is ready, but it cannot be sent until that number is set.";return}
  const data=new FormData(orderForm),pizzaName=PIZZAS[Number(data.get("pizza"))][1];
  const message=[
    "Hi, I'd like to place an order.",
    "Name: "+data.get("customerName"),
    "Phone: "+data.get("customerPhone"),
    "Address: "+data.get("address"),
    "Pizza: "+pizzaName,
    "Size: "+data.get("size"),
    "Quantity: "+data.get("quantity"),
    data.get("notes")?"Details: "+data.get("notes"):""
  ].filter(Boolean).join("\n");
  window.open("https://wa.me/"+recipient+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
});

// hero
let cur=-1;const hero=$("#hero");
function show(i){
  cur=i;const[word,name,desc,col,tops,photo]=PIZZAS[i],wipe=$("#wipe");
  wipe.style.background=col;
  wipe.animate([{clipPath:"circle(0% at 50% 85%)"},{clipPath:"circle(150% at 50% 85%)"}],{duration:700,easing:"ease-in-out"}).onfinish=()=>hero.style.background=col;
  setTimeout(()=>pizza($("#big"),tops,3,photo),250);
  $("#word").textContent=word;$("#word").animate([{opacity:0,transform:"translateY(60px)"},{opacity:1,transform:"none"}],600);
  $("#info").innerHTML=`<b>0${i+1}</b><h3>${name}</h3><p>${desc}</p><a class="btn">Order this</a>`;
  order($("#info a"),"Hi, I'd like a "+name+" pizza.");
  [...$("#dots").children].forEach((d,k)=>d.setAttribute("aria-current",k==i));
}
PIZZAS.forEach((p,i)=>{
  const b=el("button","",$("#dots"));b.style.background=p[3];b.ariaLabel=p[1];b.onclick=()=>{const h=$("#heroWrap");scrollTo({top:h.offsetTop+(i+.5)*.7*innerHeight,behavior:"smooth"})};
  const panel=el("div",`<h3>${p[1]}</h3><p>${p[2]}</p><canvas width="600" height="600"></canvas>`,$("#track"));panel.className="panel";panel.style.backgroundColor=p[3];
  pizza(panel.querySelector("canvas"),p[4],3,p[5]);
});
[["sprig",6,18,130,0],["tomato",84,16,90,0],["basil",22,30,50,3],["chilli",82,68,80,0],["leaf2",90,36,150,5],["pepper",-2,70,170,4]].forEach(([t,x,y,size,blur],i)=>{
  const f=el("canvas","",hero);f.width=f.height=300;f.className="float";f.style.cssText=`left:${x}%;top:${y}%;animation-delay:-${i}s;width:${size}px`;if(blur)f.style.filter=`blur(${blur}px)`;
  const c=f.getContext("2d");c.translate(150,150);topping(c,t,105);
});

// slice pull
const base=document.createElement("canvas");base.width=base.height=1800;pizza(base,[],3,"p4");
function pull(k){
  const cv=$("#slice"),c=cv.getContext("2d"),m=450,R=408,sector=Math.PI/4,
    mid=-Math.PI/2,a=mid-sector/2,b=mid+sector/2;
  const lim=v=>Math.min(1,Math.max(0,v)),ease=v=>(v=lim(v),v*v*(3-2*v));
  const g=ease(k),sx=m+Math.cos(mid)*R*.52,sy=m+Math.sin(mid)*R*.52;
  // Keep the whole pizza below the lifted slice.
  const px=sx+(m-sx)*g,py=sy+(165-sy)*g,rot=0,sc=1-g*.30,bs=1-g*.27;
  const onSlice=(x,y)=>{const u=(x-sx)*sc,v=(y-sy)*sc;return[px+u*Math.cos(rot)-v*Math.sin(rot),py+u*Math.sin(rot)+v*Math.cos(rot)]};
  const onBase=(x,y)=>[(x-m)*bs+m,(y-m)*bs+m+g*135];
  const jag=rnd(5),edge=t=>Array.from({length:13},(_,i)=>{const q=R*i/12,o=i&&i<12?(jag()-.5)*2:0;return[m+Math.cos(t)*q-Math.sin(t)*o,m+Math.sin(t)*q+Math.cos(t)*o]});
  const left=edge(a),right=edge(b);
  const wedge=()=>{left.forEach((p,i)=>c[i?"lineTo":"moveTo"](...p));c.arc(m,m,R,a,b);[...right].reverse().forEach(p=>c.lineTo(...p));c.closePath()};
  const place=off=>{c.translate(px,py+off);c.rotate(rot);c.scale(sc,sc);c.translate(-sx,-sy)};
  c.clearRect(0,0,900,900);c.save();
  c.save();c.translate(m,m+g*135);c.scale(bs,bs);c.translate(-m,-m);
  // Each eighth has its own baked edge and a shallow, softly shaded side.
  const sectorPath=(lo,hi)=>{
    c.beginPath();c.moveTo(m,m);c.arc(m,m,R,lo,hi);c.closePath();
  };
  for(let n=1;n<8;n++){
    const lo=a+n*sector,hi=lo+sector,center=(lo+hi)/2;
    c.save();
    c.translate(Math.cos(center)*1.7,Math.sin(center)*1.7);
    c.save();c.translate(0,5);sectorPath(lo,hi);
    const crust=c.createLinearGradient(m,m-100,m,m+R);
    crust.addColorStop(0,"#c7893d");crust.addColorStop(.55,"#a75b24");crust.addColorStop(1,"#703714");
    c.fillStyle=crust;c.shadowColor="#24100688";c.shadowBlur=7;c.shadowOffsetY=4;c.fill();c.restore();
    c.save();sectorPath(lo,hi);c.clip();c.drawImage(base,0,0,900,900);
    // Toasted cheese along the cut catches light at the edge.
    for(const angle of [lo,hi]){
      const dx=Math.cos(angle),dy=Math.sin(angle);
      c.beginPath();c.moveTo(m,m);c.lineTo(m+dx*R,m+dy*R);
      c.strokeStyle="#6f34165c";c.lineWidth=3;c.stroke();
      c.beginPath();c.moveTo(m-dy*1.5,m+dx*1.5);
      c.lineTo(m+dx*R-dy*1.5,m+dy*R+dx*1.5);
      c.strokeStyle="#f9ce8877";c.lineWidth=1;c.stroke();
    }
    c.restore();c.restore();
  }
  c.restore();
  // Mozzarella stretches into uneven ribbons and fine threads along the cut.
  const cheeseRand=rnd(77);
  const strands=Array.from({length:24},(_,n)=>{
    const angle=n%2?a:b, q=R*(.06+cheeseRand()*.83);
    return {x:m+Math.cos(angle)*q,y:m+Math.sin(angle)*q,
      width:n<10?20+cheeseRand()*22:2+cheeseRand()*4,
      reach:160+cheeseRand()*330,sag:12+cheeseRand()*65,
      drift:(cheeseRand()-.5)*28};
  });
  function ribbon(p,s,width,sag,drift,stretch){
    const dx=s[0]-p[0],dy=s[1]-p[1],len=Math.hypot(dx,dy);
    if(len<2)return;
    const nx=-dy/len,ny=dx/len;
    const points=[];
    for(let j=0;j<=24;j++){
      const t=j/24, arch=Math.sin(Math.PI*t);
      const x=p[0]+dx*t+nx*drift*arch;
      const y=p[1]+dy*t+sag*arch*stretch+ny*drift*arch;
      const w=width*(.36+.64*Math.pow(Math.abs(2*t-1),1.7))*(1-.45*stretch)/2;
      points.push([x,y,w]);
    }
    const outline=offset=>{
      c.beginPath();
      points.forEach(([x,y,w],j)=>c[j?"lineTo":"moveTo"](x+nx*w,y+ny*w+offset));
      [...points].reverse().forEach(([x,y,w])=>c.lineTo(x-nx*w,y-ny*w+offset));
      c.closePath();
    };
    outline(2);c.fillStyle="#7f461c88";c.fill();
    const gradient=c.createLinearGradient(p[0],p[1],s[0],s[1]);
    gradient.addColorStop(0,"#e4a84f");gradient.addColorStop(.22,"#ffe7a5");
    gradient.addColorStop(.57,"#fff3c9");gradient.addColorStop(1,"#eec276");
    outline(0);c.fillStyle=gradient;c.fill();
    c.beginPath();points.forEach(([x,y,w],j)=>c[j?"lineTo":"moveTo"](x-nx*w*.35,y-ny*w*.35-1));
    c.strokeStyle="#fff9ddbb";c.lineWidth=Math.max(.7,width*.09);c.lineCap="round";c.stroke();
  }
  strands.forEach(({x,y,width,reach,sag,drift})=>{
    const p=onBase(x,y),s=onSlice(x,y),len=Math.hypot(s[0]-p[0],s[1]-p[1]);
    if(len<3)return;
    const stretch=lim(len/reach);
    if(len<reach)ribbon(p,s,width,sag,drift,stretch);
    else {
      const fade=1-lim((len-reach)/110),tail=(12+width*1.7)*fade;
      if(tail>2){
        ribbon(p,[p[0]+drift*.15,p[1]+tail],width*.5,0,0,.8);
        ribbon(s,[s[0]-drift*.15,s[1]+tail*.7],width*.4,0,0,.8);
      }
    }
  });
  // the slice, with a thick side so it looks solid
  const depth=Math.round(7+g*8);
  for(let i=depth;i>0;i--){
    c.save();place(i);c.beginPath();wedge();
    if(i==depth){c.shadowColor="#0008";c.shadowBlur=24;c.shadowOffsetY=10+g*14}
    const side=c.createLinearGradient(0,m-R,0,m);
    side.addColorStop(0,i>depth*.55?"#9d5424":"#d79442");
    side.addColorStop(.25,i>depth*.55?"#ad682d":"#efbd70");
    side.addColorStop(.7,i>depth*.55?"#b67b37":"#e9b65f");
    side.addColorStop(1,i>depth*.55?"#985624":"#df9b47");
    c.fillStyle=side;c.fill();c.restore();
  }
  c.save();place(0);c.beginPath();wedge();c.clip();c.drawImage(base,0,0,900,900);
  soft(c,sx-40,sy-60,190,"#ffffff1c");c.restore();
  c.save();place(0);c.beginPath();wedge();c.strokeStyle="#8d512b66";c.lineWidth=1.2;c.stroke();c.restore();
  c.restore();
}
// steps
const STEPS=[["Soft dough","Stretched by hand for a light crust."],["Tomato sauce","Spread edge to edge."],["Mozzarella","A generous layer that melts and stretches."],["Your pizza","Toppings on, baked hot, ready to eat."]];
const layers=[0,1,2,3].map(i=>{const cv=document.createElement("canvas");cv.width=cv.height=700;pizza(cv,[],i,"p1");return cv});
let goal=0,sm=0,pgoal=0,pm=0;
pull(0);
// realistic making: sauce is spread, cheese is sprinkled, toppings drop and bake
const clamp=v=>Math.min(1,Math.max(0,v)),rand=rnd(11),shreds=[],bits=[];
for(let y=92;y<=610;y+=52)for(let x=92;x<=610;x+=52)if(Math.hypot(x-350,y-350)<285)shreds.push({x,y,d:rand(),a:rand()*4-2});
for(let n=0;n<16;n++){const a=n*2.4,d=45+210*Math.sqrt((n+.5)/16);bits.push({t:n%2?"basil":"tomato",x:350+Math.cos(a)*d,y:350+Math.sin(a)*d,d:rand(),a:rand()*TAU,s:n%2?84:58})}
// grated cheese: thin curly strands and tiny crumbs
const grated=(r=>Array.from({length:340},(_,n)=>{const a=r()*TAU,d=Math.sqrt(r())*240,crumb=n%3==0;return{x:350+Math.cos(a)*d,y:350+Math.sin(a)*d,a:r()*5-2.5,ang:r()*TAU,d:r(),len:crumb?1+r()*3:10+r()*20,w:crumb?2.5+r()*3:3.5+r()*2.5,bend:r()*12-6,col:["#fbf0c9","#fff7dc","#f3dfa4"][n%3]}}))(rnd(4321));
function grate(c,o){
  c.shadowColor="#0000";c.lineCap="round";c.lineWidth=o.w;c.rotate(o.ang);
  [[2.5,"#5a1c0055"],[0,o.col]].forEach(([drop,col])=>{c.strokeStyle=col;c.beginPath();c.moveTo(-o.len/2,drop);c.quadraticCurveTo(0,o.bend+drop,o.len/2,drop);c.stroke()});
}
const mask=document.createElement("canvas");mask.width=mask.height=700;
function fall(c,o,p,draw){
  if(p<=0)return;const e=p*p;
  c.save();c.globalAlpha=Math.min(1,p*2.5);c.translate(o.x,o.y-(1-e)*130);c.rotate((1-e)*o.a);c.scale(2-e,2-e);
  c.shadowColor="#0007";c.shadowBlur=4+(1-e)*18;c.shadowOffsetY=3+(1-e)*30;draw();c.restore();
}
function drawStep(){
  const x=sm*3,i=Math.min(2,Math.floor(x)),k=clamp((x-i-.08)/.84);
  const cv=$("#stepC"),c=cv.getContext("2d"),blend=(layer,v)=>{if(v>0){c.globalAlpha=v;c.drawImage(layer,0,0);c.globalAlpha=1}};
  let heat=0;
  c.clearRect(0,0,700,700);c.drawImage(layers[i],0,0);
  if(i==0&&k>0){
    const g=mask.getContext("2d"),end=clamp(k/.82);
    g.globalCompositeOperation="source-over";g.clearRect(0,0,700,700);g.lineWidth=105;g.lineCap=g.lineJoin="round";g.beginPath();g.moveTo(350,350);
    for(let s=0;s<=end;s+=.004)g.lineTo(350+Math.cos(s*TAU*3.5)*s*228,350+Math.sin(s*TAU*3.5)*s*228);
    g.stroke();g.globalCompositeOperation="source-in";g.drawImage(layers[1],0,0);
    c.drawImage(mask,0,0);blend(layers[1],clamp((k-.8)/.2));
  }
  if(i==1){
    grated.forEach(o=>fall(c,o,clamp((k-o.d*.65)/.22),()=>grate(c,o)));
    blend(layers[2],clamp((k-.88)/.12));
  }
  if(i==2){
    bits.forEach(o=>fall(c,o,clamp((k-o.d*.4)/.22),()=>{const im=IMG[o.t],f=o.s/Math.max(im.width,im.height);c.drawImage(im,-im.width*f/2,-im.height*f/2,im.width*f,im.height*f)}));
    const bake=clamp((k-.65)/.35);blend(layers[3],bake);heat=Math.sin(bake*Math.PI);
  }
  cv.style.filter=`drop-shadow(0 0 ${30+heat*40}px ${heat>.05?`rgba(255,130,20,${heat*.85})`:"#0008"})`;
  cv.style.transform=`rotate(${sm*120}deg)`;
  const s=STEPS[k<.5?i:i+1],op=clamp(Math.abs(k-.5)*4),box=$("#stepName").parentElement;
  $("#stepName").textContent=s[0];$("#stepText").textContent=s[1];
  box.style.opacity=op;box.style.transform=`translateY(${(1-op)*(k<.5?-24:24)}px)`;
}
drawStep();
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
(function tick(){
  if(sm!=goal){sm=still||Math.abs(goal-sm)<.001?goal:sm+(goal-sm)*.09;drawStep()}
  if(pm!=pgoal){pm=still||Math.abs(pgoal-pm)<.001?pgoal:pm+(pgoal-pm)*.09;pull(pm)}
  requestAnimationFrame(tick);
})();

// builder
const chosen=new Set(["pepperoni"]);
// toppings drop onto the pizza from above
const born={},spots={};let dropping=0;
function places(t){
  if(spots[t])return spots[t];
  const r=rnd([...t].reduce((n,ch)=>n*31+ch.charCodeAt(0),7)%999983+1);
  return spots[t]=Array.from({length:12},()=>{const a=r()*TAU,d=Math.sqrt(r())*232;return{x:350+Math.cos(a)*d,y:350+Math.sin(a)*d,a:r()*TAU,d:r(),spin:r()*5-2.5}});
}
// extra cheese: loose shreds sprinkled all over, one after another
const cheeseBits=grated.map(o=>({...o,spin:o.a,d:o.d*2.4}));
function drawMine(){
  const c=$("#mine").getContext("2d"),now=performance.now();let busy=false;
  c.clearRect(0,0,700,700);c.drawImage(IMG.cheese,0,0,700,700);
  const drop=(t,o,draw)=>{
    const p=still?1:clamp((now-born[t]-o.d*500)/520);if(p<1&&born[t]!==undefined)busy=true;
    if(!(p>0))return;
    const e=p*p,hop=p<1?0:Math.max(0,1-(now-born[t]-o.d*500-520)/180);if(hop>0)busy=true;
    c.save();c.translate(o.x,o.y-(1-e)*430-Math.sin(hop*Math.PI)*7);c.rotate((1-e)*(o.spin||o.a));c.scale(1.7-.7*e,1.7-.7*e);
    c.shadowColor="#0008";c.shadowBlur=8+(1-e)*18;c.shadowOffsetY=5+(1-e)*30;draw();c.restore();
  };
  chosen.forEach(t=>{
    if(t=="cheese")cheeseBits.forEach(o=>drop(t,o,()=>grate(c,o)));
    else places(t).forEach(o=>drop(t,o,()=>{c.rotate(o.a);topping(c,t,25)}));
  });
  cancelAnimationFrame(dropping);if(busy)dropping=requestAnimationFrame(drawMine);
}
function build(){const t=[...chosen];drawMine();order($("#send"),"Hi, I'd like a custom pizza with: "+(t.join(", ")||"cheese only"))}
// first drop happens when the builder scrolls into view
const seen=new IntersectionObserver(([en])=>{if(en.isIntersecting){chosen.forEach(t=>born[t]=performance.now());drawMine();seen.disconnect()}},{threshold:.5});
seen.observe($("#mine"));
["pepperoni","chicken","mushroom","olive","onion","chilli","basil","tomato","cheese"].forEach(t=>{
  const b=el("button",t=="cheese"?"extra cheese":t,$("#chips"));b.setAttribute("aria-pressed",chosen.has(t));
  b.onclick=()=>{if(chosen.has(t))chosen.delete(t);else{chosen.add(t);born[t]=performance.now()}b.setAttribute("aria-pressed",chosen.has(t));build()};
});
build();

// moods
PIZZAS.forEach((p,i)=>{const b=el("button",p[0],$("#moodList"));b.onclick=()=>{
  [...$("#moodList").children].forEach(x=>x.setAttribute("aria-pressed",x==b));pizza($("#moodC"),p[4],3,p[5]);
  $("#moodC").animate([{transform:"rotate(-120deg)"},{transform:"none"}],{duration:600,easing:"ease-out"})};
  if(!i)b.click()});

// scroll
function scroll(){
  $("#big").style.transform=`rotate(${scrollY*.3}deg)`;
  const prog=id=>{const b=$(id).getBoundingClientRect();return Math.min(1,Math.max(0,-b.top/(b.height-innerHeight)))};
  const y=-$("#heroWrap").getBoundingClientRect().top,v=innerHeight,N=PIZZAS.length;
  const n=Math.min(N-1,Math.max(0,Math.floor(y/(.7*v))));if(n!=cur)show(n);
  // zoom into the last pizza, then fade to cream
  const z=Math.min(1,Math.max(0,(y-N*.7*v)/(1.2*v))),big=$("#big");
  big.style.scale=1+z*z*2.8;big.style.translate=`-50% calc(50% - ${z*50}vh)`;
  document.querySelectorAll("#word,#info,#ring,#dots,.float").forEach(e=>e.style.opacity=1-z*3);
  $("#flash").style.opacity=(z-.6)/.35;
  $("#track").style.transform=`translateX(${-prog("#menu")*Math.max(0,$("#track").scrollWidth-innerWidth)}px)`;
  pgoal=prog("#pull");goal=prog("#steps");
}
addEventListener("scroll",scroll,{passive:true});addEventListener("resize",scroll);
$("#heroWrap").style.height=PIZZAS.length*70+220+"vh";
scroll();
})();

