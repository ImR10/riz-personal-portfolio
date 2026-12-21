import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Terminal, PanelsTopLeft, Maximize, Minimize, GitBranch, Volume2, VolumeX, FileCode2, Eye, Folder, FolderOpen } from 'lucide-react'
import Welcome from './Welcome'
import { Content, commands, sections, projectList, summary } from './Content'
import { blockText } from './pixelLetters'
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

const normalizeCommand = value => value.trim().toLowerCase().replace(/\s+/g, ' ')
const projectsByName = new Map(projectList.flatMap(([id, project]) =>
  [id, ...(project.aliases ?? []), project.title].map(name => [normalizeCommand(name), id])
))
const projectNames = projectList.flatMap(([id, project]) => [id, ...(project.aliases ?? [])])
const availableCommands = [...commands, '<project>', 'open <project>', 'ide']
const completableCommands = [...commands, ...projectNames.map(name => 'open ' + name), ...projectNames, 'ide']
const motionPreference = '(prefers-reduced-motion: reduce)'
const promptScreen = { id: null }
const welcomeLead = blockText('WELCOME TO')
const welcomeName = blockText("RIZWAN'S")
const welcomePortfolio = blockText('PORTFOLIO')

function BlockWord({ text, className }) {
  return <span className={className} aria-hidden="true">
    {text.split('\n').map((row, rowIndex) =>
      <span className="block-row" key={rowIndex}>
        {row.match(/ +|█+/g).map((run, runIndex) => run.startsWith(' ')
          ? <span className="block-gap" key={runIndex}>{'█'.repeat(run.length)}</span>
          : run)}
      </span>)}
  </span>
}

function PromptPrefix() {
  return <span className="prompt-prefix">$ <span className="prompt-env">(main)</span></span>
}

function TranscriptEntry({ entry }) {
  return <div>
    <div className="prompt"><PromptPrefix/> <span>{entry.echo}</span></div>
    {entry.error && <p className="transcript-error">{entry.error}</p>}
    {entry.cmd === 'help' && <ul className="help-list" aria-label="Available commands">
      {availableCommands.map(command => <li key={command}>{command}</li>)}
    </ul>}
  </div>
}

function TerminalHome({ intro, history, transcriptStart }) {
  const output = useRef(null)

  useEffect(() => {
    const terminal = output.current
    terminal.scrollTop = history.length > transcriptStart ? terminal.scrollHeight : 0
  }, [history, transcriptStart])

  return <div ref={output} className={'terminal-home' + (intro ? ' terminal-intro' : '')}>
    <div className="prompt"><PromptPrefix/> <span className="welcome-command">welcome</span></div>
    <h2 className="terminal-banner" aria-label="Welcome to Rizwan’s portfolio">
      <BlockWord className="terminal-banner-lead" text={welcomeLead}/>
      <span className="terminal-banner-title" aria-hidden="true">
        <BlockWord text={welcomeName}/>
        <BlockWord text={welcomePortfolio}/>
      </span>
    </h2>
    <p className="terminal-help">Enter <code>'help'</code> to see available commands.</p>
    <div className="terminal-transcript" role="log" aria-label="Terminal output">
      {history.slice(transcriptStart).map((entry, index) =>
        <TranscriptEntry entry={entry} key={transcriptStart + index}/>)}
    </div>
  </div>
}

function ProjectDirectory() {
  return <div className="content project-directory">
    <h2>Projects</h2>
    <p>Enter a project to view it.</p>
    <ul aria-label="Project directory">
      {projectList.map(([id, project]) => <li key={id}>
        <Folder aria-hidden="true"/>
        <span>{project.directoryTitle ?? project.title}</span>
      </li>)}
    </ul>
  </div>
}

function Shell({ enter, select, active }) {
  const [history, setHistory] = useState([])
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [completionOptions, setCompletionOptions] = useState([])
  const [screen, setScreen] = useState(null)
  const [pending, setPending] = useState(null)
  const [intro, setIntro] = useState(() => !matchMedia(motionPreference).matches)
  const [transcriptStart, setTranscriptStart] = useState(0)
  const page = screen?.id ? screen : null
  const input = useRef(null)
  const screenFocus = useRef(null)
  const draft = useRef('')

  useEffect(() => {
    if (!active) return
    if (matchMedia('(pointer:fine)').matches) input.current?.focus()
    else if (page && document.activeElement !== input.current) screenFocus.current?.focus()
  }, [active, page])

  useEffect(() => {
    if (!active || !intro) return
    const timer = setTimeout(() => setIntro(false), 1300)
    return () => clearTimeout(timer)
  }, [active, intro])

  useEffect(() => {
    if (!active || !pending) return
    const preference = matchMedia(motionPreference)
    function finishIfReduced() {
      if (!preference.matches) return
      setScreen(pending)
      setPending(null)
    }
    finishIfReduced()
    preference.addEventListener('change', finishIfReduced)
    return () => preference.removeEventListener('change', finishIfReduced)
  }, [active, pending])

  useEffect(() => {
    if (page) select(page.id)
  }, [page, select])

  useEffect(() => {
    const result = screenFocus.current
    if (page && result && history.length > page.commandIndex + 1 && history.at(-1)?.error) {
      result.scrollTop = result.scrollHeight
    }
  }, [history, page])

  function openScreen(destination) {
    if (matchMedia(motionPreference).matches) setScreen(destination)
    else setPending(destination)
  }

  function run(raw) {
    const entered = raw.trim()
    const cmd = normalizeCommand(entered)
    if (!cmd || pending) return
    const project = projectsByName.get(cmd.startsWith('open ') ? cmd.slice(5) : cmd)
    const error = commands.includes(cmd) || cmd === 'ide' || project ? null : `error '${entered}': command not found.`
    setValue('')
    setCompletionOptions([])
    setIndex(history.length + 1)
    setHistory([...history, {cmd, echo: error ? entered : cmd, error}])
    if (error) {
      input.current?.focus()
      return
    }
    if (cmd === 'help') {
      if (page) openScreen(promptScreen)
      return
    }
    if (cmd === 'clear') {
      setTranscriptStart(history.length + 1)
      setScreen(null)
      input.current?.focus()
      return
    }
    if (cmd === 'ide') {
      enter('ide')
      return
    }
    const id = Object.hasOwn(sections, cmd) ? cmd : project
    openScreen({ cmd, id, commandIndex: history.length })
  }

  function completeCommand(event) {
    const field = event.currentTarget
    if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || event.nativeEvent.isComposing ||
        field.selectionStart !== value.length || field.selectionEnd !== value.length || pending) return

    const query = value.trimStart().toLowerCase().replace(/\s+/g, ' ')
    if (!query) return
    const matches = completableCommands.filter(cmd => cmd.startsWith(query))
    if (!matches.length) return

    let prefix = matches[0]
    while (!matches.every(cmd => cmd.startsWith(prefix))) prefix = prefix.slice(0, -1)
    if (prefix !== value) {
      event.preventDefault()
      setValue(prefix)
      setCompletionOptions([])
    } else if (matches.length > 1 && !completionOptions.length) {
      event.preventDefault()
      setCompletionOptions(matches)
    }
  }

  function handleCommandKey(event) {
    if (event.key === 'Tab') {
      completeCommand(event)
      return
    }
    if (event.key === 'Enter' && event.repeat) event.preventDefault()
    if (!['ArrowUp','ArrowDown'].includes(event.key)) return
    event.preventDefault()
    if (index === history.length) draft.current = value
    const next = Math.max(0, Math.min(history.length, index + (event.key === 'ArrowUp' ? -1 : 1)))
    setIndex(next)
    setValue(history[next]?.cmd ?? draft.current)
    setCompletionOptions([])
  }
  function backToPrompt() {
    if (pending) return
    setValue('')
    setCompletionOptions([])
    setIndex(history.length)
    openScreen(promptScreen)
  }

  function submitCommand(event) {
    event.preventDefault()
    if (page && !value.trim()) backToPrompt()
    else run(value)
  }

  return <main className="shell"
    hidden={!active} aria-busy={Boolean(pending)} onKeyDown={event => {
    if (event.key === 'Escape' && (page || pending)) {
      backToPrompt()
    }
    if (event.key === 'Enter' && page && !value.trim() && !pending && !event.repeat &&
        !event.target.closest('button, a, input, textarea, select, [contenteditable]')) {
      event.preventDefault()
      backToPrompt()
    }
  }}>
    {active && <><div className={'terminal-frame' + (pending ? ' leaving' : screen ? ' arriving' : '')}
      onAnimationEnd={event => {
        if (event.target !== event.currentTarget || event.animationName !== 'terminal-cover' || !pending) return
        setScreen(pending)
        setPending(null)
      }}>
      <div className="terminal-surface">
        {page ?
          <section className="terminal-page" key={page.cmd} ref={screenFocus} tabIndex={-1} aria-label={sections[page.id] || page.cmd}>
            <div className="prompt"><PromptPrefix/> <span>{page.cmd}</span></div>
            {page.id === 'projects' ? <ProjectDirectory/> :
              <Content id={page.id} select={id => run(Object.hasOwn(sections, id) ? id : 'open ' + id)}/>}
            <div className="terminal-transcript" role="log" aria-label="Program output">
              {history.slice(page.commandIndex + 1).map((entry, index) =>
                entry.error && <TranscriptEntry entry={entry} key={index}/>)}
            </div>
          </section>
        :
          <TerminalHome intro={intro} history={history} transcriptStart={transcriptStart}/>
        }
      </div>
      {(screen || pending) && <div className="command-sweep" aria-hidden="true"/>}
    </div>
    <div className="terminal-command">
      {completionOptions.length > 0 &&
        <div role="status" aria-label="Command matches" className="command-matches">
          {completionOptions.map(cmd => <span key={cmd}>{cmd}</span>)}
        </div>}
      <form onSubmit={submitCommand}>
        <label htmlFor="input" aria-hidden="true"><PromptPrefix/></label>
        <input ref={input} id="input" value={value} onChange={event => {
          setValue(event.target.value)
          setCompletionOptions([])
        }} onBlur={() => setCompletionOptions([])} onKeyDown={handleCommandKey}
          autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="enter"
          aria-label="Terminal command"
          aria-description={page ? 'Press Enter on an empty line to go back, or type another command.' : undefined}
          placeholder={page?.id === 'projects' ? 'Enter a project name' : page ? 'Press Enter to go back' : 'Type a command and press Enter'}/>
      </form>
    </div></>}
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
      <span className="branch"><GitBranch/> main</span>
    </footer>
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
