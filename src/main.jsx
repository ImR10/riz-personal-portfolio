import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Terminal, PanelsTopLeft, Maximize, Minimize, GitBranch, Volume2, VolumeX, FileCode2, Eye, FolderOpen } from 'lucide-react'
import Welcome from './Welcome'
import { Content, ExperienceEntry, ResumeFile, sections, projectList, summary } from './Content'
import { blockText } from './pixelLetters'
import { completionCandidates, directories, displayPath, findNamedFile, listDirectory, normalizeCommand, programs, resolvePath, terminalCommands } from './terminalPaths'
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

const motionPreference = '(prefers-reduced-motion: reduce)'
const homePath = []
const homeLabel = displayPath(homePath)
const helpDirectories = listDirectory(homePath)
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

function PromptContext({ path = homePath, onHome }) {
  const label = displayPath(path)
  return <span className="prompt-context">
    <span className="prompt-path">
      {onHome ? <>
        <button className="prompt-home" type="button" aria-label="Go to Terminal home" onClick={onHome}>{homeLabel}</button>
        {label.slice(homeLabel.length)}
      </> : label}
    </span>
    {' '}<span className="prompt-env">(main)</span>
  </span>
}

function CommandEcho({ path, command, className }) {
  return <div className="prompt">
    <PromptContext path={path}/>{' '}
    <span className="prompt-dollar">$</span>{' '}
    <span className={className}>{command}</span>
  </div>
}

function TranscriptEntry({ entry }) {
  return <div>
    <CommandEcho path={entry.path} command={entry.echo}/>
    {entry.error && <p className="transcript-error">{entry.error}</p>}
    {entry.cmd === 'help' && <ul className="help-list" aria-label="Available commands">
      {terminalCommands.filter(command => command !== 'cd').map(command => <li key={command}>{command}</li>)}
      {helpDirectories.map(({name}) => <li key={name} className="directory-name">{name}/</li>)}
    </ul>}
    {entry.listing?.length > 0 && <ul className="help-list directory-list" aria-label="Directory contents">
      {entry.listing.map(({name, directory}) =>
        <li key={name} className={directory ? 'directory-name' : undefined}>{name}{directory ? '/' : ''}</li>)}
    </ul>}
    {entry.listing?.length === 0 && <p className="transcript-empty">No files yet.</p>}
  </div>
}

function TerminalHome({ intro, history, transcriptStart, replayAt }) {
  const output = useRef(null)

  useEffect(() => {
    const terminal = output.current
    terminal.scrollTop = history.length > Math.max(transcriptStart, replayAt) ? terminal.scrollHeight : 0
  }, [history, transcriptStart, replayAt])

  return <div ref={output} className={'terminal-home' + (intro ? ' terminal-intro' : '')}>
    <CommandEcho command="welcome" className="welcome-command"/>
    <div className="terminal-brand">
      <h2 className="terminal-banner" aria-label="Welcome to Rizwan’s portfolio">
        <BlockWord className="terminal-banner-lead" text={welcomeLead}/>
        <span className="terminal-banner-title" aria-hidden="true">
          <BlockWord text={welcomeName}/>
          <BlockWord text={welcomePortfolio}/>
        </span>
      </h2>
      <p className="terminal-help">Enter <code>'help'</code> to see available commands.</p>
    </div>
    <div className="terminal-transcript" role="log" aria-label="Terminal output">
      {history.slice(transcriptStart).map((entry, index) =>
        <TranscriptEntry entry={entry} key={transcriptStart + index}/>)}
    </div>
  </div>
}

function TerminalFile({ path }) {
  const [directory, id] = path
  const file = directories[directory].files[id]
  if (directory === 'projects') return <Content id={file.projectId}/>
  return <div className="content">
    <h2>{file.title}</h2>
    {directory === 'resume' ? <ResumeFile file={file}/> : <ExperienceEntry entry={file.entry}/>}
  </div>
}

function Shell({ enter, select, active }) {
  const [history, setHistory] = useState([])
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [completionOptions, setCompletionOptions] = useState(null)
  const [screen, setScreen] = useState(null)
  const [pending, setPending] = useState(null)
  const [intro, setIntro] = useState(() => !matchMedia(motionPreference).matches)
  const [welcomeReplayAt, setWelcomeReplayAt] = useState(0)
  const [transcriptStart, setTranscriptStart] = useState(0)
  const path = screen?.path ?? homePath
  const page = screen?.program || path.length === 2 ? screen : null
  const workingDirectory = path.length === 2 ? path.slice(0, 1) : path
  const completionQuery = value.trimStart().toLowerCase().replace(/\s+/g, ' ')
  const directory = directories[path[0]]
  const file = path.length === 2 ? directory.files[path[1]] : null
  const input = useRef(null)
  const screenFocus = useRef(null)
  const draft = useRef('')

  useEffect(() => {
    if (!active) return
    if (matchMedia('(pointer:fine)').matches) input.current?.focus()
    else if (page && document.activeElement !== input.current) screenFocus.current?.focus()
  }, [active, page])

  useEffect(() => {
    if (!active || page || !intro) return
    const timer = setTimeout(() => setIntro(false), 1300)
    return () => clearTimeout(timer)
  }, [active, intro, page, welcomeReplayAt])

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
    if (!page) return
    const id = page.program ?? file?.projectId ?? directory?.sectionId ?? page.path[0]
    if (id) select(id)
  }, [page, file, directory, select])

  useEffect(() => {
    const result = screenFocus.current
    if (page && result && history.length > page.commandIndex + 1) {
      result.scrollTop = result.scrollHeight
    }
  }, [history, page])

  function openScreen(destination) {
    if (!page && !destination.program && destination.path.length < 2) {
      setScreen({ ...destination, reveal: screen?.reveal })
      return
    }
    const nextScreen = { ...destination, reveal: true }
    if (matchMedia(motionPreference).matches) setScreen(nextScreen)
    else setPending(nextScreen)
  }

  function parentPath() {
    return page?.program ? path : path.slice(0, -1)
  }

  function run(raw) {
    const entered = raw.trim()
    const cmd = normalizeCommand(entered)
    if (!cmd || pending) return
    let destination
    let failure
    let listing
    if (cmd === 'cd' || cmd.startsWith('cd ')) {
      const target = cmd.slice(2).trim() || '/'
      const next = target === '..' || target === '../' ? parentPath() : resolvePath(target, workingDirectory)
      if (!next) failure = 'no such directory'
      else if (next.length > 1 && target !== '..' && target !== '../') failure = 'not a directory'
      else destination = { path: next }
    } else if (programs.includes(cmd)) {
      destination = { path, program: cmd }
    } else if (cmd === 'ls') {
      listing = listDirectory(workingDirectory)
    } else if (!terminalCommands.includes(cmd)) {
      const rootDirectory = resolvePath(cmd, homePath)
      const next = rootDirectory?.length === 1 ? rootDirectory : resolvePath(cmd, workingDirectory) ?? findNamedFile(cmd)
      if (next?.length === 2) destination = { path: next }
      else if (next) listing = listDirectory(next)
      else failure = 'command not found'
    }
    const error = failure ? `error '${entered}': ${failure}.` : null
    setValue('')
    setCompletionOptions(null)
    setIndex(history.length + 1)
    setHistory([...history, {cmd, echo: error ? entered : cmd, error, path: workingDirectory, listing}])
    if (error) {
      input.current?.focus()
      return
    }
    if (cmd === 'welcome') {
      setWelcomeReplayAt(history.length + 1)
      setIntro(!matchMedia(motionPreference).matches)
      if (page || path.length) openScreen({ path: homePath, commandIndex: history.length })
      return
    }
    if (cmd === 'clear') {
      setTranscriptStart(history.length + 1)
      input.current?.focus()
      return
    }
    if (cmd === 'switch') {
      enter('ide')
      return
    }
    if (destination) {
      openScreen({ ...destination, cmd, fromPath: workingDirectory, commandIndex: history.length })
    }
  }

  function completeCommand(event) {
    const field = event.currentTarget
    if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || event.nativeEvent.isComposing ||
        field.selectionStart !== value.length || field.selectionEnd !== value.length || pending) return

    const query = completionQuery
    if (!query) return
    const target = query.startsWith('cd ') ? query.slice(3) : ''
    const directoryPath = target ? resolvePath(target, workingDirectory) : null
    const partialWithSlash = target.endsWith('/') && !directoryPath
    const prefixQuery = partialWithSlash ? query.slice(0, -1) : query
    const matches = completionCandidates(prefixQuery, workingDirectory).filter(cmd => cmd.startsWith(prefixQuery))

    let prefix = matches[0] ?? prefixQuery
    while (!matches.every(cmd => cmd.startsWith(prefix))) prefix = prefix.slice(0, -1)
    const completion = partialWithSlash ? prefix + '/' : prefix
    if (matches.length && completion !== value) {
      event.preventDefault()
      setValue(completion)
      setCompletionOptions(null)
    } else if (directoryPath && directoryPath.length < 2 && !completionOptions) {
      event.preventDefault()
      setCompletionOptions(listDirectory(directoryPath))
    } else if (matches.length > 1 && !completionOptions) {
      event.preventDefault()
      setCompletionOptions(matches.map(cmd => {
        const isDirectoryCommand = cmd.startsWith('cd ')
        const name = isDirectoryCommand ? cmd.slice(3) : cmd
        return {name, directory: isDirectoryCommand || resolvePath(name, workingDirectory)?.length === 1}
      }))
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
    setCompletionOptions(null)
  }
  function navigateBack(path) {
    if (pending) return
    setValue('')
    setCompletionOptions(null)
    setIndex(history.length)
    openScreen({ path, commandIndex: history.length - 1 })
  }

  function backToPrompt() {
    navigateBack(parentPath())
  }

  function submitCommand(event) {
    event.preventDefault()
    if ((page || path.length) && !value.trim()) backToPrompt()
    else run(value)
  }

  return <main className="shell"
    hidden={!active} aria-busy={Boolean(pending)}
    onClick={event => {
      if (event.target.closest('a, button, input, textarea, select, [contenteditable]')) return
      if (window.getSelection()?.isCollapsed === false) return
      input.current?.focus({preventScroll: true})
    }}
    onKeyDown={event => {
    if (event.key === 'Escape' && (page || path.length)) {
      backToPrompt()
    }
    if (event.key === 'Enter' && page && !value.trim() && !pending && !event.repeat &&
        !event.target.closest('button, a, input, textarea, select, [contenteditable]')) {
      event.preventDefault()
      backToPrompt()
    }
  }}>
    {active && <><div className={'terminal-frame' + (pending ? ' leaving' : screen?.reveal ? ' arriving' : '')}
      onAnimationEnd={event => {
        if (event.target !== event.currentTarget || event.animationName !== 'terminal-cover' || !pending) return
        setScreen(pending)
        setPending(null)
      }}>
      <div className="terminal-surface">
        {page ?
          <section className="terminal-page" key={page.program ?? displayPath(path)} ref={screenFocus} tabIndex={-1}
            aria-label={sections[page.program] ?? file?.title ?? directory?.title}>
            {page.cmd && <CommandEcho path={page.fromPath} command={page.cmd}/>}
            {page.program ? <Content id={page.program} select={run}/> : <TerminalFile path={path}/>}
            <div className="terminal-transcript" role="log" aria-label="Program output">
              {history.slice(Math.max(transcriptStart, page.commandIndex + 1)).map((entry, index) =>
                <TranscriptEntry entry={entry} key={index}/>)}
            </div>
          </section>
        :
          <TerminalHome key={welcomeReplayAt} intro={intro} history={history}
            transcriptStart={transcriptStart} replayAt={welcomeReplayAt}/>
        }
      </div>
      {(screen?.reveal || pending) && <div className="command-sweep" aria-hidden="true"/>}
    </div>
    <div className="terminal-command">
      {completionOptions &&
        <div role="status" aria-label="Command matches" className="command-matches">
          {completionOptions.length === 0 && 'No files yet.'}
          {completionOptions.map(({name, directory}) =>
            <span key={name} className={directory ? 'directory-name' : undefined}>
              {directory && !name.endsWith('/') ? name + '/' : name}
            </span>)}
        </div>}
      <form onSubmit={submitCommand}>
        <PromptContext path={workingDirectory} onHome={page || path.length ? () => {
          navigateBack(homePath)
          input.current?.focus({preventScroll:true})
        } : undefined}/>
        <label htmlFor="input" aria-hidden="true">$</label>
        <input ref={input} id="input" value={value} onChange={event => {
          setValue(event.target.value)
          setCompletionOptions(null)
        }} onBlur={() => setCompletionOptions(null)} onKeyDown={handleCommandKey}
          autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="enter"
          aria-label="Terminal command"
          aria-description={`Current directory ${displayPath(workingDirectory)}.${page ? ' Press Enter on an empty line to go back.' : ''}`}
          aria-describedby={!page && path.length ? 'terminal-navigation-hint' : undefined}
          placeholder={page ? 'Press Enter to go back' : 'Type a command and press Enter'}/>
      </form>
      {!page && path.length > 0 && <p className="terminal-navigation-hint" id="terminal-navigation-hint">
        Press Enter on an empty line to go back, or type a folder name to list its files.
      </p>}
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
      <button className="path" onClick={() => enter('welcome')} aria-label="Return to welcome screen">
        <Terminal/> {displayPath(homePath)}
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
      {mode !== 'welcome' && <button className="switch" tabIndex={ide ? 0 : -1} onClick={() => enter(ide ? 'terminal' : 'ide')}>
        {ide ? <Terminal/> : <PanelsTopLeft/>} Switch to {ide ? 'Terminal' : 'IDE'}
      </button>}
      <span className="branch"><GitBranch/> main</span>
    </footer>
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
