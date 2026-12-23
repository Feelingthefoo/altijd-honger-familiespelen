// Alle effecten worden lokaal opgebouwd met Web Audio.
const schakelaar = document.querySelector('#geluid')
const voorkeur = 'familiespelen26-geluid'
let aan = true
let audio, mix, ruis
const melding = document.querySelector('#melding')
const testknop = document.querySelector('#testgeluid')
const muziek = new Audio()
const prijs = new Audio()
const doek = document.querySelector('#doek')
let eerstePoging = true
document.querySelector('#openShow').onclick=()=>{
  soundtrack(0)
  doek.close()
}
document.querySelector('#zonder').onclick=()=>{
  if(aan) schakelaar.click()
  doek.close()
}
let nummer = -1
muziek.addEventListener('ended',()=>{
  if(aan && nummer===4 && muziek.ended && state.stap===7) soundtrack(5)
})
function soundtrack(n, klaar=0){
  if(!aan) return
  const automatisch = eerstePoging && n===0
  eerstePoging=false
  const start = speler=>speler.play().catch(e=>{
    if(n===0 && e.name==='NotAllowedError' && nummer===0){
      const intro=document.querySelector('#intro')
      if(intro) intro.textContent='♫ Tik om de openingsmuziek te starten'
      if(automatisch && intro && aan && muziek.paused) doek.showModal()
      return
    }
    if(e.name!=='AbortError') melding.textContent='Tik op Test geluid om audio te starten.'
  })
  if(klaar){
    prijs.src='OOT_SilverRupee'+klaar+'.wav'
    start(prijs)
  }
  if(nummer!==n){
    nummer=n
    muziek.src='show'+n+'.mp3'
    muziek.loop=n!==4
  }
  muziek.volume=n===4?0.78:n===5?0.18:0.23
  if(klaar===3){
    muziek.pause()
    prijs.onended=()=>{if(aan && nummer===4) start(muziek)}
  }else{
    prijs.onended=null
    if(muziek.paused) start(muziek)
  }
}
function stopShow(){
  muziek.pause()
  prijs.pause()
  nummer=-1
  stil()
}
testknop.onclick = ()=>{
  if(!aan) schakelaar.click()
  speel('test')
}
try { aan = localStorage.getItem(voorkeur) !== 'uit' } catch {}

function label(){
  schakelaar.textContent = aan ? '♫ Geluid aan' : 'Geluid uit'
  schakelaar.setAttribute('aria-pressed', String(aan))
}
label()
schakelaar.onclick = ()=>{
  aan = !aan
  label()
  try { localStorage.setItem(voorkeur, aan ? 'aan' : 'uit') } catch {}
  if(aan) soundtrack(state.stap===7?5:Math.ceil(state.stap/2))
  else stopShow()
}

function stil(){
  melding.textContent = ''
  mix?.disconnect()
  mix = null
}

async function speel(effect){
  if(!aan && effect!=='test') return
  try {
    stil()
    if(!audio || audio.state==='closed') audio = new AudioContext()
    mix = audio.createGain()
    const actief = mix
    if(audio.state !== 'running'){
      melding.textContent = 'Tik op Test geluid als je niets hoort.'
      await audio.resume()
      if(actief!==mix) return
    }
    melding.textContent = effect==='test' ? 'Vier tonen. Niets gehoord? Controleer het tabblad en de volumemixer.' : ''
    mix.gain.value = 0.65
    mix.connect(audio.destination)
    if(!ruis){
      ruis = audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
      const data = ruis.getChannelData(0)
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
    }
    const begin = audio.currentTime + 0.03
    function klank(offset,hz,duur,volume,slag=false){
      const t = begin+offset
      const bron = slag ? audio.createBufferSource() : audio.createOscillator()
      const niveau = audio.createGain()
      if(slag){
        bron.buffer = ruis
        const filter = audio.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.value = hz
        bron.connect(filter).connect(niveau)
      } else {
        bron.type = 'triangle'
        bron.frequency.value = hz
        bron.connect(niveau)
      }
      niveau.gain.setValueAtTime(0,t)
      niveau.gain.linearRampToValueAtTime(volume,t+0.005)
      if(!slag) niveau.gain.setValueAtTime(volume,t+duur*0.18)
      niveau.gain.exponentialRampToValueAtTime(0.0001,t+duur)
      niveau.connect(mix)
      bron.start(t)
      bron.stop(t+duur)
    }
    if(effect==='test'){
      ;[392,494,587,784].forEach((hz,i)=>klank(i*0.42,hz,0.95,0.48))
    } else if(effect==='aftellen'){
      for(let i=0;i<3;i++) klank(i,523,0.42,0.65)
      for(let i=0;i<48;i++) klank(i/16,900+i*12,0.18,0.08+i*0.006,true)
      klank(3,1046,0.85,0.7)
      klank(3,1568,0.65,0.3)
    } else if(effect==='finale'){
      const noten = [392,523,659,784,659,784,1046]
      noten.forEach((hz,i)=>{
        klank(i*0.17,hz,i===6?2:0.65,0.58)
        klank(i*0.17,hz/2,0.85,0.3)
      })
      // Onregelmatige handklappen die langzaam wegsterven.
      for(let i=0;i<220;i++){
        const t = Math.random()*3
        klank(1+t,800+Math.random()*2000,0.19,0.27*(1-t/3),true)
      }
    } else {
      const noten = effect==='bel' ? [784,1046] : [523,659,784,1046]
      noten.forEach((hz,i)=>klank(i*0.11,hz,0.65,0.46))
    }
  } catch {
    melding.textContent = 'Audio starten mislukt. Controleer de geluidsrechten en probeer opnieuw.'
  }
}
