import { useEffect, useState } from 'react'
import { Terminal } from 'lucide-react'
import { pixelPath } from './pixelLetters'
import ProfilePicture from './ProfilePicture'

const name = pixelPath("RIZWAN'S")
const portfolio = pixelPath('PORTFOLIO')

function Wordmark({ decorative = false }) {
  return <svg viewBox="0 0 69 21" role={decorative ? undefined : 'img'}
    aria-label={decorative ? undefined : 'Rizwan’s Portfolio'} aria-hidden={decorative || undefined}
    className={decorative ? 'hero-glitch' : undefined} shapeRendering="crispEdges">
    <path className="hero-name" d={name}/>
    <path transform="translate(0 12)" fill="currentColor" d={portfolio}/>
  </svg>
}

export default function Welcome({ enter }) {
  const command = './portfolio.sh'
  const [done, setDone] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    function choose(event) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      if (event.key === 'Enter' && !event.target.closest?.('button, a')) {
        event.preventDefault()
        enter('terminal')
      }
      if (event.key === 'Escape') setDone(true)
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
        <span className="hero-wordmark"><Wordmark/><Wordmark decorative/></span>
      </h1>
      <ProfilePicture className="hero-logo"/>
    </div>
    <div className="decision">
      <div className="actions">
        <button className="primary" onClick={() => enter('terminal')}><Terminal/> Enter Terminal <span className="enter-key" aria-hidden="true">↵</span></button>
      </div>
    </div>
  </main>
}
