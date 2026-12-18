import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Terminal, PanelsTopLeft, Maximize, Minimize, GitBranch, Volume2, VolumeX, FileCode2, Eye, FolderOpen } from 'lucide-react'
import Welcome from './Welcome'
import { Content, commands, sections, projectList, summary } from './Content'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import './styles.css'

function Editor({ id, select }) {
  const [panel, setPanel] = useState('preview')
  const code = 'export const ' + id + ' = ' + JSON.stringify(summary(id), null, 2)
  return <main className={'ide ' + panel}>
    <nav aria-label="Portfolio sections">
      <div className="label"><FolderOpen/> Explorer</div>
      {Object.entries(sections).map(([key, title]) =>
        <div key={key}>
          <button aria-current={id === key} onClick={() => select(key)}>{title}</button>
          {key === 'projects' && projectList.map(([slug, project]) =>
            <button className="sub" aria-current={id === slug} key={slug} onClick={() => select(slug)}>{project.title}</button>)}
        </div>)}
    </nav>
    <div className="panels">
      <button aria-pressed={panel === 'code'} onClick={() => setPanel('code')}>Code</button>
      <button aria-pressed={panel === 'preview'} onClick={() => setPanel('preview')}>Preview</button>
    </div>
    <section className="code">
      <div className="label"><FileCode2/> {id}.js</div>
      <ol key={id}>{code.split('\n').map((line, i) =>
        <li key={i}>{line.split(/("(?:[^"\\]|\\.)*"|export const)/).map((part, j) =>
          <span key={j} className={part === 'export const' ? 'accent' : part.startsWith('"') ? 'string' : ''}>{part}</span>)}</li>)}</ol>
    </section>
    <section className="previewPane" aria-live="polite">
      <div className="label"><Eye/> Preview</div>
      <Content key={id} id={id} select={select}/>
    </section>
  </main>
}

const openCommands = projectList.map(([key]) => 'open ' + key)
const suggestions = [...commands, ...openCommands, 'ide']

function Shell({ enter, select, active }) {
  const [history, setHistory] = useState([])
  const [start, setStart] = useState(0)
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const input = useRef(null)
  const output = useRef(null)
  const draft = useRef('')
  useEffect(() => {
    if (!active) return
    if (matchMedia('(pointer:fine)').matches) input.current.focus()
    const log = output.current
    const last = log.lastElementChild
    log.scrollTop = last ? last.offsetTop - 12 : 0
  }, [history, active])

  function run(raw) {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ')
    if (!cmd) return
    setValue('')
    setIndex(history.length + 1)
    setHistory([...history, cmd])
    if (cmd === 'clear') setStart(history.length + 1)
    if (cmd === 'ide') enter('ide')
    if (openCommands.includes(cmd)) select(cmd.slice(5))
    if (Object.hasOwn(sections, cmd)) select(cmd)
  }
  function recall(event) {
    if (!['ArrowUp','ArrowDown'].includes(event.key)) return
    event.preventDefault()
    if (index === history.length) draft.current = value
    const next = Math.max(0, Math.min(history.length, index + (event.key === 'ArrowUp' ? -1 : 1)))
    setIndex(next)
    setValue(history[next] ?? draft.current)
  }
  function result(cmd) {
    if (cmd === 'help') return <><p>Select a command or type it below. Use ↑ / ↓ for history.</p>
      <div className="choices">{suggestions.map(item => <button key={item} onClick={() => run(item)}>{item}</button>)}</div></>
    if (cmd === 'ide') return 'Opened IDE.'
    if (!Object.hasOwn(sections, cmd) && !openCommands.includes(cmd))
      return <p>Unknown command. Try <button onClick={() => run('help')}>help</button> or <button onClick={() => run('projects')}>projects</button>.</p>
    return <Content id={cmd.replace(/^open /, '')} select={key => run(Object.hasOwn(sections, key) ? key : 'open ' + key)}/>
  }

  return <main className="shell" hidden={!active}>
    <div className="output" role="log" tabIndex={0} ref={output}>
      {!start && <div><div className="prompt">$ whoami</div><Content id="whoami" select={run}/></div>}
      {history.slice(start).map((cmd, i) => <div className="entry" key={start+i}>
        <div className="prompt">$ <span style={{'--count':Math.min(cmd.length,40)}}>{cmd}</span></div>
        {result(cmd)}
      </div>)}
    </div>
    <div className="choices">{commands.map(cmd => <button key={cmd} onClick={() => run(cmd)}>{cmd}</button>)}</div>
    <form onSubmit={event => {event.preventDefault(); run(value)}}>
      <label htmlFor="input">❯</label>
      <input ref={input} id="input" value={value} onChange={e => setValue(e.target.value)} onKeyDown={recall}
        autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Terminal command" placeholder="Type a command"/>
      <button>Run ↵</button>
    </form>
  </main>
}

let audio
function beep() {
  if (!window.AudioContext) return
  audio ??= new AudioContext()
  const tone = audio.createOscillator()
  const gain = audio.createGain()
  tone.frequency.value = 660
  gain.gain.value = .04
  gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .09)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + .1)
}

function App() {
  const [mode, enter] = useState('welcome')
  const [id, select] = useState('whoami')
  const [sound, setSound] = useState(false)
  const [large, expand] = useState(false)
  const ide = mode === 'ide'
  return <div className={'window ' + (large ? 'large' : '')} onClick={e => {
    if (sound && e.target.closest('button')) beep()
  }}>
    <header>
      <div className="dots" aria-hidden="true"><span/><span/><span/></div>
      <button className="path" onClick={() => enter('welcome')} aria-label="Return to welcome screen">
        <Terminal/> ~/rizwan/portfolio
      </button>
      <div className="tools">
        <button aria-label="Sound effects" aria-pressed={sound} onClick={() => {if (!sound) beep(); setSound(!sound)}}>{sound ? <Volume2/> : <VolumeX/>}</button>
        <button aria-label={large ? 'Restore window' : 'Maximize window'} onClick={() => expand(!large)}>{large ? <Minimize/> : <Maximize/>}</button>
      </div>
    </header>
    <div className="screen">
      {mode === 'welcome' && <Welcome enter={enter}/>}
      {mode !== 'welcome' && <Shell active={!ide} enter={enter} select={select}/>}
      {ide && <Editor id={id} select={select}/>}
      <div className="sweep" key={mode}/>
    </div>
    <footer>
      <span className="status">{ide ? 'IDE' : 'Terminal'} mode</span>
      {mode !== 'welcome' && <button className="switch" onClick={() => enter(ide ? 'terminal' : 'ide')}>
        {ide ? <Terminal/> : <PanelsTopLeft/>} Switch to {ide ? 'Terminal' : 'IDE'}
      </button>}
      <span className="branch"><GitBranch/> main</span><span className="version">v1.0.0</span>
    </footer>
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
