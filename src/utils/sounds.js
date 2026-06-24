let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

function tone(frequency, type, duration, volume = 0.3) {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.type = type
    osc.frequency.setValueAtTime(frequency, ac.currentTime)
    gain.gain.setValueAtTime(volume, ac.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
    osc.start(ac.currentTime)
    osc.stop(ac.currentTime + duration)
  } catch {}
}

function noise(duration, volume = 0.15) {
  try {
    const ac = getCtx()
    const bufferSize = ac.sampleRate * duration
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const source = ac.createBufferSource()
    source.buffer = buffer
    const gain = ac.createGain()
    gain.gain.setValueAtTime(volume, ac.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
    source.connect(gain)
    gain.connect(ac.destination)
    source.start(ac.currentTime)
  } catch {}
}

const sounds = {
  move() {
    tone(440, 'sine', 0.08, 0.2)
    setTimeout(() => tone(660, 'sine', 0.06, 0.15), 40)
  },
  capture() {
    noise(0.12, 0.25)
    tone(220, 'sawtooth', 0.1, 0.2)
  },
  check() {
    tone(880, 'square', 0.05, 0.25)
    setTimeout(() => tone(1100, 'square', 0.05, 0.2), 60)
    setTimeout(() => tone(880, 'square', 0.08, 0.15), 120)
  },
  castle() {
    tone(330, 'sine', 0.08, 0.2)
    setTimeout(() => tone(440, 'sine', 0.08, 0.2), 50)
    setTimeout(() => tone(550, 'sine', 0.1, 0.15), 100)
  },
  end() {
    tone(440, 'sine', 0.3, 0.3)
    setTimeout(() => tone(370, 'sine', 0.3, 0.3), 200)
    setTimeout(() => tone(330, 'sine', 0.5, 0.25), 400)
  },
  promote() {
    tone(660, 'sine', 0.1, 0.25)
    setTimeout(() => tone(880, 'sine', 0.1, 0.25), 80)
    setTimeout(() => tone(1100, 'sine', 0.15, 0.2), 160)
  },
}

export function playSound(name) {
  sounds[name]?.()
}
