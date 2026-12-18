import { useEffect, useState } from 'react'
import { Terminal, PanelsTopLeft, SkipForward } from 'lucide-react'

// Seven-column bitmap glyphs keep the wordmark sharp at any size.
const glyphs = {
  R: [126,127,99,99,126,124,110,103,99],
  I: [63,63,12,12,12,12,12,63,63],
  Z: [127,127,7,14,28,56,112,127,127],
  W: [387,387,387,387,411,411,511,238,198],
  A: [62,127,99,99,127,127,99,99,99],
  N: [99,115,123,123,111,111,103,99,99],
  "'": [3,3,1,2,0,0,0,0,0],
  S: [62,127,96,126,63,3,3,127,62],
  P: [126,127,99,99,127,126,96,96,96],
  O: [62,127,99,99,99,99,99,127,62],
  T: [63,63,12,12,12,12,12,12,12],
  F: [127,127,96,96,126,126,96,96,96],
  L: [96,96,96,96,96,96,96,127,127],
}

function lettering(word) {
  let x = 0, d = ''
  for (const letter of word) {
    const rows = glyphs[letter]
    const width = Math.max(...rows).toString(2).length
    rows.forEach((row, y) => {
      for (let i = 0; i < width; i++) {
        if (row & (1 << i)) d += 'M' + (x + width - i - 1) + ' ' + y + 'h1v1h-1z'
      }
    })
    x += width + 1
  }
  return d
}
const name = lettering("RIZWAN'S")
const portfolio = lettering('PORTFOLIO')

export default function Welcome({ enter }) {
  const command = './portfolio.sh'
  const [done, setDone] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    function choose(event) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      const key = event.key.toLowerCase()
      if (key === 'y' || key === 'n') {
        event.preventDefault()
        enter(key === 'y' ? 'ide' : 'terminal')
      }
      if (key === 'escape' || key === 'enter') setDone(true)
    }
    window.addEventListener('keydown', choose)
    const timer = setTimeout(() => setDone(true), 1100)
    return () => {
      window.removeEventListener('keydown', choose)
      clearTimeout(timer)
    }
  }, [enter])

  return <main className={'welcome ' + (done ? '' : 'boot')}>
    <div className="bootline">
      <span className="accent">$</span> <span className="typed">{command}</span>
      {!done && <button className="skip" onClick={() => setDone(true)}><SkipForward/> Skip</button>}
    </div>
    <div className="hero">
      <h1>Welcome to
        <svg viewBox="0 0 69 21" role="img" aria-label="Rizwan’s Portfolio" shapeRendering="crispEdges">
          <path fill="var(--amber)" d={name}/>
          <path transform="translate(0 12)" fill="currentColor" d={portfolio}/>
        </svg>
      </h1>
      <img src="./computer.svg" alt=""/>
    </div>
    <div className="decision">
      <p>You’re in <strong>Terminal mode</strong>. Switch to <strong>IDE mode</strong> for a more visual experience.</p>
      <div className="question"><b className="accent">❯</b> Switch to IDE mode? <span className="accent">[y/n]</span> <i/></div>
      <div className="actions">
        <button className="primary" onClick={() => enter('terminal')}><Terminal/> Stay in Terminal <kbd>N</kbd></button>
        <button onClick={() => enter('ide')}><PanelsTopLeft/> Switch to IDE <kbd>Y</kbd></button>
      </div>
    </div>
  </main>
}
