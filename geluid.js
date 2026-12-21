// Alle effecten worden lokaal opgebouwd met Web Audio.
const schakelaar = document.querySelector('#geluid')
const voorkeur = 'familiespelen26-geluid'
let aan = true
let audio, mix, ruis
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
  if(aan) speel('bel')
  else stil()
}

function stil(){
  mix?.disconnect()
  mix = null
}

function speel(effect){
  if(!aan) return
  try {
    audio ??= new AudioContext()
    if(audio.state !== 'running') audio.resume().catch(()=>{})
    stil()
    mix = audio.createGain()
    mix.gain.value = 0.45
    mix.connect(audio.destination)
    if(!ruis){
      ruis = audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
      const data = ruis.getChannelData(0)
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
    }
    const begin = audio.currentTime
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
      niveau.gain.exponentialRampToValueAtTime(0.0001,t+duur)
      niveau.connect(mix)
      bron.start(t)
      bron.stop(t+duur)
    }
    if(effect==='aftellen'){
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
    schakelaar.disabled = true
    schakelaar.textContent = 'Geluid niet beschikbaar'
  }
}
