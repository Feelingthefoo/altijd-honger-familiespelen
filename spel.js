const proeven = [
 ['Liefde gaat door de maag','Pieter','Eén uitgerolde dropveter','Vergeet Parijs. Vanavond ligt de stad van de liefde precies halverwege een dropveter.'],
 ['De grote spekjesstrijd','Matthias','Twaalf kleine spekjes','De jury let op uitspraak. Wie de jury aan het lachen maakt, krijgt eeuwige waardering en precies nul bonuspunten.'],
 ['Het chocoladeduel','Artuur','Twee Ferrero Rocher-chocolaatjes','Goudfolie. Twee paar handen. Eén vraag. Wie krijgt als eerste dat laatste eigenwijze stukje papier los?']
]
const zinnen = [
 'De kat krabt de krullen van de trap.',
 'Zeven zoete zusjes snoepen zeven zachte spekjes.',
 'Als de spekjesplakker plakkerige spekjes plakt, plakt de spekjesplakker plakkerige spekjes perfect.'
]
const main = document.querySelector('main')
const key = 'familiespelen26'
let state = {}
try { state = JSON.parse(localStorage.getItem(key)) || {} } catch {}
let timer
function toon(stap, extra={}) {
 clearInterval(timer)
 main.classList.toggle('opening',stap===0)
 state = {...state,...extra,stap}
 try { localStorage.setItem(key,JSON.stringify(state)) } catch {}
 const nr = Math.floor((stap+1)/2)
 main.innerHTML = nr && nr<=3 ? `<div class="dots">${[1,2,3].map(i=>i<=nr?'●':'○').join(' ─ ')}</div><small>Opdracht ${nr} van 3</small>` : ''
 function blok(html) { main.insertAdjacentHTML('beforeend',html) }
 function knop(label,actie=()=>toon(stap+1)){
   const b=document.createElement('button')
   b.textContent=label
   b.onclick=()=>{
     const vorige=state
     actie()
     const klaar=stap>0 && stap%2===0 && state.stap===stap+1
     soundtrack(Math.ceil(state.stap/2),klaar?nr:0)
     if(klaar) stil()
     else if(stap===6 && !vorige.start) speel('aftellen')
     else speel('bel')
   }
   main.append(b)
 }
 function winnaar(zoon){
   blok('<h2>Wie wint het duel?</h2>')
   for(const naam of ['Sarah',zoon,'Gelijkspel']) knop(naam,()=>toon(stap+1,{[nr]:naam}))
 }
 if(!stap){
   blok(`<img src="show.png" alt="De Grote Altijd Honger Familiespelen 2026">
   <em>Drie uitdagingen. Eén gezin.<br>Eeuwige roem.</em>
   <h2>Welkom, Sarah!</h2><p>Roep je man en je beide zoons erbij. Voor deze drie opdrachten heb je ze alle drie nodig. En een beetje trek.</p>`)
   knop('Laat de spelen beginnen!')
   blok('<button class="sub" id="intro">♫ Speel de openingsmuziek</button>')
   document.querySelector('#intro').onclick=()=>{
     if(!aan) schakelaar.click()
     else soundtrack(0)
   }
 } else if(stap===7){
   blok(`<img class="prijs" src="show.png" alt="De gouden trofee"><h1>Gefeliciteerd, Sarah!</h1>
   <p>Je hebt samen met je gezin alle drie de uitdagingen van De Grote Altijd Honger Familiespelen 2026 doorstaan.</p>
   <p>Je hebt bewezen dat geen enkele culinaire uitdaging jullie te groot is.</p>
   <small>Spekjesstrijd · ${state[2]}<br>Chocoladeduel · ${state[3]}</small>
   <h2>Tijd om je welverdiende trofee en je cadeau in ontvangst te nemen!</h2>`)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    for(let i=0;i<100;i++){
     const c=document.createElement('i')
     c.style.left=Math.random()*98+'%'
     c.style.animationDelay=Math.random()*2+'s'
     main.append(c)
    }
 } else if(stap%2){
   const [titel,speler,materiaal,intro]=proeven[nr-1]
   const envelop=['eerste','tweede','derde'][nr-1]
   blok(`<h1>${titel}</h1><em>Sarah & ${speler}</em><p>${intro}</p><small>Pak de ${envelop} envelop</small><h2>${materiaal}</h2>`)
   knop('Naar de spelregels')
 } else if(stap===2){
   blok(`<h1>De dropkus</h1><p>Ga tegenover elkaar staan en neem ieder een uiteinde tussen je lippen. Handen op de rug.</p><p>Eet rustig naar het midden, zoals in Lady en de Vagebond. Niet trekken. Is de veter op? Dan beslist de romantiek over de laatste centimeter.</p>`)
   if(!state.einde) knop('Start · 30 seconden',()=>toon(2,{einde:Date.now()+30000}))
   else {
     blok('<output></output><p>De klok is voor de spanning. Eet rustig verder als de tijd om is.</p>')
     const klok=main.querySelector('output')
     let laatste
     function tel(){
       const s=Math.max(0,Math.ceil((state.einde-Date.now())/1000))
       if(s===laatste) return
       if(s<=5 && laatste!==undefined) speel(s?'bel':'feest')
       laatste=s
       klok.textContent=s?s+' s':'Tijd!'
       if(!s) clearInterval(timer)
     }
     timer=setInterval(tel,100)
     tel()
     knop('Opdracht voltooid!')
   }
 } else if(stap===4){
   const beurt=state.beurt||0
   if(beurt<zinnen.length*2){
     const ronde=1+Math.floor(beurt/2)
     blok(`<h1>Ronde ${ronde} van ${zinnen.length}</h1><small>${beurt%2?'Matthias':'Sarah'} is aan de beurt</small>
     <p>Stop ${ronde} ${ronde===1?'spekje':'spekjes'} in je mond. Zeg met volle mond deze zin drie keer achter elkaar.</p>
     <em>“${zinnen[Math.floor(beurt/2)]}”</em><p>Foutloos? Eén punt! Laat de jury de stand bijhouden.</p>`)
     knop(beurt===zinnen.length*2-1?'Naar de uitslag':'Volgende beurt',()=>toon(4,{beurt:beurt+1}))
   }else winnaar('Matthias')
 } else {
   blok('<h1>Het chocoladeduel</h1>')
   if(state.tijd!=null){
     blok(`<em>${seconden(state.tijd)} seconden</em><p>Nu mogen jullie rustig genieten van de chocolade.</p>`)
     winnaar('Artuur')
   } else if(!state.start){
     blok('<p>Leg ieder één chocolaatje voor je neer. Laat de jury aftellen en de klok bedienen.</p><p>Handen op tafel tot START verschijnt. Wie als eerste alle folie en het papieren bakje verwijderd heeft, wint. Eten komt later!</p>')
     knop('Start aftellen',()=>toon(6,{start:Date.now()+3000}))
   } else {
     blok('<output></output>')
     knop('Stop de klok',()=>toon(6,{tijd:Date.now()-state.start}))
     const stop=main.lastChild
     const klok=main.querySelector('output')
     function tik(){
       const t=Date.now()-state.start
       stop.disabled=t<0
       klok.textContent=t<0?Math.ceil(-t/1000):t<650?'START!':seconden(t)
     }
     tik()
     timer=setInterval(tik,25)
   }
 }
 if(stap){
   blok('<button class="sub" id="terug">← Terug</button>')
   document.querySelector('#terug').onclick=()=>{
     stopShow()
     if(stap===4 && state.beurt) toon(4,{beurt:state.beurt-1})
     else if(stap===6 && state.start) toon(6,{start:null,tijd:null})
     else if(stap===2 && state.einde) toon(2,{einde:null})
     else toon(stap-1)
     soundtrack(Math.ceil(state.stap/2))
   }
 }
 main.focus({preventScroll:true})
 scrollTo(0,0)
}
function seconden(ms){return (ms/1000).toFixed(2).replace('.',',')}
document.querySelector('#reset').onclick=()=>{
 if(confirm('Alle voortgang wissen en opnieuw beginnen?')){
   stopShow()
   state={}
   toon(0)
 }
}
toon(state.stap||0)
function startOpening(){
  if(aan && muziek.paused && (nummer===-1 || nummer===0 || nummer===5)){
    if(state.stap===0) soundtrack(0)
    if(state.stap===7) soundtrack(5)
  }
}
muziek.addEventListener('playing',()=>{
  const intro=document.querySelector('#intro')
  if(intro && nummer===0) intro.hidden=true
})
muziek.addEventListener('pause',()=>{
  const intro=document.querySelector('#intro')
  if(intro) intro.hidden=false
})
document.addEventListener('click',e=>{
  if(!e.target.closest('button')) startOpening()
})
startOpening()
