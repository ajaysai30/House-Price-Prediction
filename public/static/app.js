const $=id=>document.getElementById(id);
const defaults={area:5000,bedrooms:3,bathrooms:2,stories:2,parking:2,mainroad:'yes',guestroom:'no',basement:'yes',hotwaterheating:'no',airconditioning:'yes',prefarea:'yes',furnishingstatus:'furnished'};
const presets={starter:{...defaults,area:2600,bedrooms:2,bathrooms:1,stories:1,parking:1,basement:'no',airconditioning:'no',prefarea:'no',furnishingstatus:'unfurnished'},family:defaults,luxury:{...defaults,area:10500,bedrooms:5,bathrooms:4,stories:3,parking:3,guestroom:'yes',hotwaterheating:'yes'}};
let state={...defaults},saved=[],preset='family',angle=.69,zoom=1,night=false,drag=false,lastX=0;try{saved=JSON.parse(localStorage.getItem('habitatModelSaved')||'[]')}catch(e){}
const dims=[['bedrooms','Bedrooms','▤',1,6],['bathrooms','Bathrooms','◫',1,4],['stories','Floors','▥',1,4],['parking','Parking','▱',0,3]];
const amenities=[['mainroad','Main road access'],['guestroom','Guest room'],['basement','Basement'],['hotwaterheating','Hot water heating'],['airconditioning','Air conditioning'],['prefarea','Preferred area']];
const furnish=['unfurnished','semi-furnished','furnished'];
let prediction=null, requestNumber=0, predictionTimer;
const money=n=>Math.round(n).toLocaleString('en-IN'), lakh=n=>(n/100000).toFixed(2);
function refreshPrediction(){
    const id=++requestNumber;
    clearTimeout(predictionTimer);
    prediction=null;
    $('save').disabled=true;
    $('price').textContent='—';
    $('priceFull').textContent='';
    $('delta').textContent='Calculating model prediction…';
    predictionTimer=setTimeout(async()=>{
        try{
            const response=await fetch('/predict',{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify(Object.fromEntries(Object.keys(defaults).map(k=>[k,state[k]])))
            });
            const data=await response.json();
            if(id!==requestNumber)return;
            if(!response.ok || !Number.isFinite(data.price))throw Error(data.error||'Prediction failed');
            prediction=data.price;
            $('price').innerHTML=lakh(prediction)+'<span> L</span>';
            $('priceFull').textContent=money(prediction)+' dataset price units';
            $('delta').textContent='Predicted using your trained model';
            $('save').disabled=false;
        }catch(e){
            if(id!==requestNumber)return;
            $('price').textContent='—';
            $('delta').textContent=e.message||'Prediction unavailable';
        }
    },180);
}
function changed(){preset='';render()}
$('rooms').innerHTML=dims.map(([k,label,icon,min,max])=>'<div class="stepper"><span><span class="glyph">'+icon+'</span>'+label+'</span><div class="buttons"><button data-key="'+k+'" data-delta="-1" aria-label="Decrease '+label+'">−</button><output id="'+k+'Val"></output><button data-key="'+k+'" data-delta="1" aria-label="Increase '+label+'">+</button></div></div>').join('');
$('furnish').innerHTML=furnish.map((v,i)=>'<button data-furn="'+v+'">'+['None','Semi','Full'][i]+'</button>').join('');
$('amenities').innerHTML=amenities.map(([k,label])=>'<div class="amenity"><span>'+label+'</span><button class="switch" role="switch" aria-label="'+label+'" data-amenity="'+k+'"></button></div>').join('');
$('area').addEventListener('input',e=>{state.area=+e.target.value;changed()});
document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{let k=b.dataset.key,d=dims.find(x=>x[0]===k);state[k]=Math.min(d[4],Math.max(d[3],state[k]+Number(b.dataset.delta)));changed()});
document.querySelectorAll('[data-furn]').forEach(b=>b.onclick=()=>{state.furnishingstatus=b.dataset.furn;changed()});
document.querySelectorAll('[data-amenity]').forEach(b=>b.onclick=()=>{let k=b.dataset.amenity;state[k]=state[k]==='yes'?'no':'yes';changed()});
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{preset=b.dataset.preset;state={...presets[preset]};render()});
$('reset').onclick=()=>{state={...defaults};preset='family';angle=.69;zoom=1;night=false;render()};
function tab(id){for(const t of ['studio','compare','about'])$(t).classList.toggle('hidden',t!==id);document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));if(id==='compare')renderSaved();if(id==='studio')requestAnimationFrame(draw)}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>tab(b.dataset.tab));document.querySelectorAll('.back').forEach(b=>b.onclick=()=>tab('studio'));
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1800)}
$('save').onclick=()=>{if(saved.length>=8){toast('You can save up to 8 designs. Remove one first.');return}if(prediction===null){toast('Wait for the model prediction');return}saved.push({...state,prediction});persist();toast('Design saved for comparison')};
function persist(){try{localStorage.setItem('habitatModelSaved',JSON.stringify(saved))}catch(e){} $('count').textContent=saved.length}
function renderSaved(){$('savedList').innerHTML=saved.length?'<div class="savedgrid">'+saved.map((s,i)=>'<article class="savedcard"><h3>Design '+(i+1)+'</h3><strong>'+lakh(s.prediction)+' L</strong><p>'+s.area.toLocaleString()+' sq ft · '+s.bedrooms+' beds · '+s.stories+' floors</p><p>'+s.furnishingstatus+' · '+s.parking+' parking spaces</p><p>'+s.bathrooms+' bathrooms · '+amenities.filter(([k])=>s[k]==='yes').map(x=>x[1]).join(', ')+'</p><button class="outline" data-load="'+i+'">Load design</button><button class="outline" data-remove="'+i+'">Remove</button></article>').join('')+'</div>':'<p>No designs saved yet.</p>';document.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{state={...saved[+b.dataset.load]};preset='';tab('studio');render()});document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{saved.splice(+b.dataset.remove,1);persist();renderSaved()})}
function render(){ $('area').value=state.area;$('areaVal').textContent=state.area.toLocaleString()+' sq ft';dims.forEach(([k])=>$(k+'Val').textContent=state[k]);document.querySelectorAll('[data-furn]').forEach(b=>{b.classList.toggle('on',b.dataset.furn===state.furnishingstatus);b.setAttribute('aria-pressed',b.dataset.furn===state.furnishingstatus)});document.querySelectorAll('[data-amenity]').forEach(b=>{let on=state[b.dataset.amenity]==='yes';b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});document.querySelectorAll('[data-preset]').forEach(b=>b.classList.toggle('selected',b.dataset.preset===preset));refreshPrediction();$('snapshot').innerHTML=[['Area',state.area.toLocaleString()+' sq ft'],['Rooms',state.bedrooms+' bed / '+state.bathrooms+' bath'],['Levels',state.stories+(state.basement==='yes'?' + basement':'')],['Parking',state.parking+' spaces'],['Amenities',amenities.filter(([k])=>state[k]==='yes').length+' of 6']].map(([k,v])=>'<div class="snaprow"><span>'+k+'</span><b>'+v+'</b></div>').join('');$('houseName').textContent=preset==='starter'?'The Compact Residence':preset==='luxury'?'The Grand Villa':'The Modern Residence';$('featureTag').textContent=state.stories+' floors · '+state.bedrooms+' bedrooms · '+state.parking+' parking';draw()}
const canvas=$('house'),ctx=canvas.getContext('2d');
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;let dpr=Math.min(2,devicePixelRatio||1);canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,night?'#152b39':'#c9d9d0');bg.addColorStop(.65,night?'#35474a':'#96b2a0');bg.addColorStop(1,night?'#1f3431':'#748d7c');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
let S=Math.min(w/24,h/22)*zoom,ca=Math.cos(angle),sa=Math.sin(angle),e=.49;const faces=[];
const project=([x,y,z])=>[w*.5+(x*ca-z*sa)*S,h*.60+(x*sa+z*ca)*e*S-y*S*.88];
function poly(pts,color,stroke){faces.push({pts,color,stroke,depth:pts.reduce((a,[x,y,z])=>a+(x*sa+z*ca)*.9+y*.49,0)/pts.length})}
function box(x,y,z,a,b,c,col){let X=x+a,Y=y+b,Z=z+c;let color=Array.isArray(col)?col:[col,col,col];poly([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],color[0]);if(ca>=0)poly([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],color[1]);else poly([[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],color[1]);if(sa>=0)poly([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],color[2]);else poly([[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]],color[2])}
const base=state.prefarea==='yes'?['#a6b895','#71866b','#829977']:['#8eaa88','#657d64','#768d70'];const white=night?['#abbab6','#82918d','#687c79']:['#f5f0df','#dcd7c6','#b8bcb0'];const concrete=['#c2bfb0','#a4aa9f','#8c978e'];const glass=night?['#e5bb6d','#e2ae5d','#b88f53']:['#8db4b2','#547a7b','#365b5d'];const wood=['#c99965','#b08054','#8e684b'];
box(-9,-.45,-8,18,.45,16,base);box(-8.8,.01,6.7,17.6,.035,2.6,['#555f5b','#3f4946','#4b5551']);if(state.mainroad==='yes'){box(-8.8,.04,7.8,17.6,.04,.1,['#dfd5a4','#b0a783','#b0a783']);}
let width=5.7+Math.sqrt(state.area/16200)*4,depth=4.6+Math.sqrt(state.area/16200)*3.1,fx=-width/2,fz=-depth/2-1;const wallH=2.15;
box(fx-.5,0,fz-.5,width+1,.25,depth+1,concrete);if(state.basement==='yes'){box(fx,.25,fz,width,.37,depth,['#72837b','#606f6a','#54655f']);}
let floorY=state.basement==='yes'?.62:.25;
for(let i=0;i<state.stories;i++){let y=floorY+i*wallH;box(fx,y,fz,width,wallH-.24,depth,white);box(fx-.20,y+wallH-.24,fz-.20,width+.4,.23,depth+.4,concrete);
let front=fz+depth;let n=Math.max(2,Math.min(5,state.bedrooms+1));let winW=(width-.8)/n*.7;
for(let j=0;j<n;j++){let wx=fx+.4+j*(width-.8)/n;box(wx,y+.46,front+.018,winW,1.18,.07,glass);box(wx+winW*.49,y+.46,front+.10,.048,1.18,.04,white);box(wx,y+.98,front+.10,winW,.045,.04,white)}
for(let j=0;j<3;j++){let z=fz+.6+j*(depth-1.2)/3;box(fx+width+.018,y+.5,z,.07,1.12,(depth-1.2)/3*.62,glass);box(fx-.085,y+.5,z,.07,1.12,(depth-1.2)/3*.62,glass)}
if(i===0){box(fx+width*.50,y,front+.12,.9,1.65,.10,wood);box(fx+width*.55,y+.7,front+.24,.045,.05,.045,['#d4cb9d','#d4cb9d','#d4cb9d']);box(fx+width*.48,0,front+.25,1.5,.14,2.5,concrete)}
if(i===state.stories-1&&state.airconditioning==='yes'){box(fx+width-.72,y+.4,front+.25,.55,.45,.28,['#e1e1d7','#c4c9c2','#a1ada5'])}
}
let roof=floorY+state.stories*wallH;box(fx-.28,roof,fz-.28,width+.56,.22,depth+.56,concrete);box(fx+.25,roof+.22,fz+.22,width-.5,.13,depth-.44,['#8a9387','#858d80','#747d71']);
if(state.hotwaterheating==='yes')box(fx+.55,roof+.36,fz+.55,1.2,.45,.8,['#28565d','#173e47','#214b54']);
if(state.guestroom==='yes'){box(fx-1.4,.2,fz+.5,1.4,1.8,depth*.6,wood);box(fx-1.48,2,fz+.42,1.55,.18,depth*.6+.16,concrete)}
if(state.furnishingstatus!=='unfurnished'){box(fx+.2,.1,5.2,1.4,.17,.65,wood);box(fx+.25,.25,5.25,1.3,.15,.55,['#e5d9be','#b9ae99','#9f9c83']);if(state.furnishingstatus==='furnished')box(fx+.2,.4,5.65,1.4,.45,.2,wood)}
for(let i=0;i<state.parking;i++){let x=width/2+1.3+i*1.35,z=1.3;box(x-.12,.015,z-.4,1.22,.035,3.5,concrete);let car=i===0?['#e6c9a0','#c2a477','#9a835f']:i===1?['#78999a','#537c80','#3c6064']:['#d9d9d1','#aebbb5','#82928d'];box(x,.08,z,1,.36,2.5,car);box(x+.13,.44,z+.57,.74,.35,1.25,glass);box(x+.08,.03,z+.25,.88,.13,2,['#343c3d','#252c2d','#252c2d'])}
function tree(x,z,s){box(x-.12,0,z-.12,.24,1.25*s,.24,wood);for(let i=0;i<3;i++){let a=(1.05-i*.22)*s;box(x-a/2,1.0*s+i*.50*s,z-a/2,a,.68*s,a,night?['#355344','#294437','#2b4a3e']:['#81a27b','#577c59','#678c63'])}}
tree(-7,-5,1.3);tree(7,-5,1.25);tree(-7,4.5,1.1);if(state.prefarea==='yes'){tree(-5.8,-6.1,.9);tree(7.5,-.5,.85)}
for(let k=0;k<5;k++)box(-7+k*.65,.02,-7.1,.48,.27,.48,['#78996a','#5e8156','#6d8e62']);
faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){let p=f.pts.map(project);ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='rgba(34,49,42,.14)';ctx.lineWidth=.5;ctx.stroke()}
}
canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(drag){angle+=(e.clientX-lastX)*.009;lastX=e.clientX;draw()}});canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.35,zoom-e.deltaY*.001));draw()},{passive:false});$('front').onclick=()=>{angle=.69;zoom=1;draw()};$('night').onclick=()=>{night=!night;$('night').textContent=night?'☀':'☾';draw()};window.addEventListener('resize',draw);persist();render();
