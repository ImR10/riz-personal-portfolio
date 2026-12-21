import { useEffect, useState } from 'react'
import { Terminal, PanelsTopLeft } from 'lucide-react'
import { pixelPath } from './pixelLetters'

const name = pixelPath("RIZWAN'S")
const portfolio = pixelPath('PORTFOLIO')
const logo = import.meta.env.BASE_URL + 'rizwan-logo-pixel.png'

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
    </div>
    <div className="hero">
      <h1>Welcome to
        <svg viewBox="0 0 69 21" role="img" aria-label="Rizwan’s Portfolio" shapeRendering="crispEdges">
          <path className="hero-name" d={name}/>
          <path transform="translate(0 12)" fill="currentColor" d={portfolio}/>
        </svg>
      </h1>
      <div className="hero-logo">
        <img src={logo} width="1280" height="1229" alt="Rizwan’s logo"/>
        <img className="hero-logo-glitch" src={logo} width="1280" height="1229" alt="" aria-hidden="true"/>
      </div>
    </div>
    <div className="decision">
      <p>You’re in <strong>Terminal mode</strong>. Switch to <strong>IDE mode</strong> for a more visual experience.</p>
      <div className="question"><b className="accent">$</b> Switch to IDE mode? <span className="accent">[y/n]</span> <i/></div>
      <div className="actions">
        <button className="primary" onClick={() => enter('terminal')}><Terminal/> Stay in Terminal</button>
        <button onClick={() => enter('ide')}><PanelsTopLeft/> Switch to IDE</button>
      </div>
    </div>
  </main>
}
