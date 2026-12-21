import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Terminal, Maximize, Minimize, GitBranch, Volume2, VolumeX } from 'lucide-react'
import Welcome from './Welcome'
import { Content, ExperienceEntry, ResumeFile, sections } from './Content'
import { blockText } from './pixelLetters'
import { completionCandidates, directories, directoryCommandTarget, displayPath, findNamedFile, helpEntries, listDirectory, normalizeCommand, programs, resolvePath, suggestCommand, terminalCommands } from './terminalPaths'
import { inject } from '@vercel/analytics'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import './styles.css'

const motionPreference = '(prefers-reduced-motion: reduce)'
const homePath = []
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

function PromptContext({ path = homePath }) {
  return <span className="prompt-context">
    <span className="prompt-path">{displayPath(path)}</span>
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

function HelpOutput({ detailed }) {
  if (detailed) return <dl className="help-details" aria-label="Command descriptions">
    {helpEntries.map(({name, description, directory}) => <div key={name}>
      <dt className={directory ? 'directory-name' : undefined}>{name}</dt>
      <dd>{description}</dd>
    </div>)}
  </dl>

  return <ul className="help-list" aria-label="Available commands">
    {helpEntries.filter(({name}) => name !== 'help -l').map(({name, directory}) =>
      <li key={name} className={directory ? 'directory-name' : undefined}>{name}</li>
    )}
  </ul>
}

function TranscriptEntry({ entry, animateWelcome }) {
  if (entry.cmd === 'welcome') return <TerminalWelcome path={entry.path} animated={animateWelcome}/>
  return <div>
    <CommandEcho path={entry.path} command={entry.echo}/>
    {entry.error && <p className="transcript-error">{entry.error}</p>}
    {(entry.cmd === 'help' || entry.cmd === 'help -l') && <HelpOutput detailed={entry.cmd === 'help -l'}/>}
    {entry.cmd === 'pwd' && <p className="transcript-text">{displayPath(entry.path)}</p>}
    {entry.listing?.length > 0 && <ul className="help-list directory-list" aria-label="Directory contents">
      {entry.listing.map(({name, directory}) =>
        <li key={name} className={directory ? 'directory-name' : undefined}>{name}{directory ? '/' : ''}</li>)}
    </ul>}
    {entry.listing?.length === 0 && <p className="transcript-empty">No files yet.</p>}
  </div>
}

function TerminalWelcome({ path, animated, typeCommand }) {
  return <div className={'terminal-welcome' + (animated ? (typeCommand ? ' terminal-intro' : ' terminal-reprint') : '')}>
    <CommandEcho path={path} command="welcome" className="welcome-command"/>
    <div className="terminal-brand">
      <h2 className="terminal-banner" aria-label="Welcome to Rizwan’s portfolio">
        <BlockWord className="terminal-banner-lead" text={welcomeLead}/>
        <span className="terminal-banner-title" aria-hidden="true">
          <BlockWord text={welcomeName}/>
          <BlockWord text={welcomePortfolio}/>
        </span>
      </h2>
      <p className="terminal-help">Enter <code>'help'</code> to list commands. Add <code>'-l'</code> for short descriptions.</p>
    </div>
  </div>
}

function Transcript({ history, start, playingWelcome, label }) {
  return <div className="terminal-transcript" role="log" aria-label={label}>
    {history.slice(start).map((entry, index) =>
      <TranscriptEntry entry={entry} animateWelcome={playingWelcome === start + index} key={start + index}/>)}
  </div>
}

function TerminalHome({ playingWelcome, history, transcriptStart, showBanner }) {
  return <div className="terminal-home">
    {showBanner && <TerminalWelcome animated={playingWelcome === 'intro'} typeCommand/>}
    <Transcript history={history} start={transcriptStart} playingWelcome={playingWelcome} label="Terminal output"/>
  </div>
}

function TerminalFile({ path, run }) {
  const [directory, id] = path
  const file = directories[directory].files[id]
  if (directory === 'projects') return <Content id={file.projectId}/>
  return <div className="content">
    {directory === 'resume' ? <ResumeFile file={file}/> :
      <ExperienceEntry entry={file.entry} run={run}/>}
  </div>
}

function Shell({ showWelcome }) {
  const [history, setHistory] = useState([])
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [completionOptions, setCompletionOptions] = useState(null)
  const [screen, setScreen] = useState(null)
  const [pending, setPending] = useState(null)
  const [playingWelcome, setPlayingWelcome] = useState(() => matchMedia(motionPreference).matches ? null : 'intro')
  const [clearedAt, setClearedAt] = useState(null)
  const transcriptStart = clearedAt ?? 0
  const path = screen?.path ?? homePath
  const page = screen?.program || path.length === 2 ? screen : null
  const workingDirectory = path.length === 2 ? path.slice(0, 1) : path
  const completionQuery = value.trimStart().replace(/\s+/g, ' ')
  const directory = directories[path[0]]
  const file = path.length === 2 ? directory.files[path[1]] : null
  const selectionLabel = !page && directory?.selectionLabel
  const listedFiles = selectionLabel && history.slice(Math.max(transcriptStart, screen.commandIndex))
    .some(entry => entry.listing?.length > 0)
  const canOpenFile = listedFiles || screen?.returnedToDirectory
  const directoryHint = canOpenFile ? 'Enter a filename to open it.' : 'Use ls to list files.'
  const placeholder = selectionLabel
    ? (canOpenFile ? 'Enter a filename to open it, or press Enter or type cd .. to go back.' : directoryHint)
    : page ? 'Press Enter or cd .. to go back' : 'Type a command and press Enter'
  const viewport = useRef(null)
  const commandArea = useRef(null)
  const input = useRef(null)
  const screenFocus = useRef(null)
  const draft = useRef('')
  const animatingWelcome = playingWelcome !== null

  useEffect(() => {
    if (animatingWelcome) return
    if (matchMedia('(pointer:fine)').matches) input.current?.focus({preventScroll:true})
    else if (page && document.activeElement !== input.current) screenFocus.current?.focus({preventScroll:true})
  }, [animatingWelcome, page])

  useEffect(() => {
    if (!animatingWelcome) return
    const preference = matchMedia(motionPreference)
    const finishIfReduced = event => { if (event.matches) setPlayingWelcome(null) }
    const timer = setTimeout(() => setPlayingWelcome(null), playingWelcome === 'intro' ? 1300 : 720)
    preference.addEventListener('change', finishIfReduced)
    return () => {
      clearTimeout(timer)
      preference.removeEventListener('change', finishIfReduced)
    }
  }, [animatingWelcome, playingWelcome])

  useEffect(() => {
    if (!pending) return
    const preference = matchMedia(motionPreference)
    function finishIfReduced() {
      if (!preference.matches) return
      setScreen(pending)
      setPending(null)
    }
    finishIfReduced()
    preference.addEventListener('change', finishIfReduced)
    return () => preference.removeEventListener('change', finishIfReduced)
  }, [pending])

  useLayoutEffect(() => {
    if (pending || playingWelcome === 'intro') return
    const firstEntry = page ? page.commandIndex + 1 : transcriptStart
    if (history.length <= firstEntry) viewport.current.scrollTop = 0
    if (!page || history.length > firstEntry) scrollToPrompt({ keepLatestEntry: true })
  }, [history, playingWelcome, page, pending, transcriptStart])

  useLayoutEffect(() => {
    if (completionOptions) scrollToPrompt()
  }, [completionOptions])

  function scrollToPrompt({ keepLatestEntry = false } = {}) {
    const terminal = viewport.current
    const prompt = commandArea.current
    if (!terminal || !prompt) return

    const view = terminal.getBoundingClientRect()
    const command = prompt.getBoundingClientRect()
    const edgeBuffer = Math.min(40, view.height * .1)
    let nextScroll = terminal.scrollTop
    if (command.bottom > view.bottom - edgeBuffer || command.top < view.top) {
      // Advance in batches so the next few prompts can move down before we scroll again.
      nextScroll += command.bottom - (view.top + view.height * .72)
    }

    if (keepLatestEntry) {
      const latest = terminal.querySelector('.terminal-transcript')?.lastElementChild
      if (latest) {
        const entryTop = latest.getBoundingClientRect().top
        // Keep the submitted command visible even if the output extends below the viewport.
        nextScroll = Math.min(nextScroll, terminal.scrollTop + entryTop - view.top - 16)
      }
    }
    if (nextScroll !== terminal.scrollTop) terminal.scrollTop = Math.max(0, nextScroll)
  }

  function openScreen(destination) {
    if (!page && !destination.program && destination.path.length < 2) {
      setScreen({ ...destination, reveal: screen?.reveal })
      return
    }
    const returnedToDirectory = Boolean(page && !destination.program && destination.path.length === 1 &&
      destination.path[0] === workingDirectory[0])
    const nextScreen = { ...destination, reveal: true, returnedToDirectory }
    if (matchMedia(motionPreference).matches) setScreen(nextScreen)
    else setPending(nextScreen)
  }

  function parentPath() {
    return page?.program ? path : path.slice(0, -1)
  }

  function run(raw) {
    const entered = raw.trim()
    const cmd = normalizeCommand(entered)
    if (!cmd || pending || animatingWelcome) return
    if (cmd === 'home') {
      showWelcome()
      return
    }
    let destination
    let failure
    let listing
    const cdTarget = directoryCommandTarget(cmd)
    if (cdTarget !== null) {
      const target = cdTarget || '/'
      const next = target === '..' || target === '../' ? parentPath() : resolvePath(target, workingDirectory)
      if (!next) failure = 'no such directory'
      else destination = { path: next }
    } else if (programs.includes(cmd)) {
      destination = { path, program: cmd }
    } else if (cmd === 'ls') {
      listing = listDirectory(workingDirectory)
    } else if (!terminalCommands.includes(cmd)) {
      const rootDirectory = resolvePath(cmd, homePath)
      const next = rootDirectory?.length === 1 ? rootDirectory : resolvePath(cmd, workingDirectory) ?? findNamedFile(cmd)
      if (next?.length === 2) destination = { path: next }
      else if (next) {
        destination = { path: next }
        listing = listDirectory(next)
      }
      else failure = 'command not found'
    }
    const suggestion = failure === 'command not found' ? suggestCommand(cmd, workingDirectory) : null
    const error = failure ? `error '${entered}': ${failure}.${suggestion ? ` Try '${suggestion}'.` : ''}` : null
    setValue('')
    setCompletionOptions(null)
    setIndex(history.length + 1)
    setHistory([...history, {cmd, echo: error ? entered : cmd, error, path: workingDirectory, listing}])
    if (error) {
      input.current?.focus()
      return
    }
    if (cmd === 'welcome' && !matchMedia(motionPreference).matches) {
      setPlayingWelcome(history.length)
    }
    if (cmd === 'clear') {
      clearTranscript(history.length + 1)
      return
    }
    if (destination) {
      openScreen({ ...destination, commandIndex: history.length })
    }
  }

  function clearTranscript(start) {
    setClearedAt(start)
    setCompletionOptions(null)
    viewport.current.scrollTop = 0
    input.current?.focus({preventScroll:true})
  }

  function completeCommand(event) {
    const field = event.currentTarget
    if (event.nativeEvent.isComposing ||
        field.selectionStart !== value.length || field.selectionEnd !== value.length || pending) return

    const query = completionQuery
    if (!query) return
    const target = directoryCommandTarget(query) ?? ''
    const directoryPath = target ? resolvePath(target, workingDirectory) : null
    const partialWithSlash = target.endsWith('/') && !directoryPath
    const prefixQuery = partialWithSlash ? query.slice(0, -1) : query
    const matches = completionCandidates(prefixQuery, workingDirectory).filter(cmd => cmd.startsWith(prefixQuery))

    let prefix = matches[0] ?? prefixQuery
    while (!matches.every(cmd => cmd.startsWith(prefix))) prefix = prefix.slice(0, -1)
    const completion = partialWithSlash ? prefix + '/' : prefix
    if (matches.length && completion !== value) {
      setValue(completion)
      setCompletionOptions(null)
    } else if (directoryPath && directoryPath.length < 2 && !completionOptions) {
      const entries = listDirectory(directoryPath)
      if (entries.length === 1 && !entries[0].directory) {
        const directoryPrefix = target.endsWith('/') ? target : target + '/'
        const commandPrefix = query.startsWith('cd/') ? 'cd' : 'cd '
        setValue(commandPrefix + directoryPrefix + entries[0].name)
      } else {
        setCompletionOptions(entries)
      }
    } else if (matches.length > 1 && !completionOptions) {
      setCompletionOptions(matches.map(cmd => {
        const cdTarget = directoryCommandTarget(cmd)
        const name = cdTarget ?? cmd
        return {name, directory: resolvePath(name, workingDirectory)?.length === 1}
      }))
    }
  }

  function handleCommandKey(event) {
    if (event.key === 'Tab') {
      if (!event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault()
        completeCommand(event)
      }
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
    scrollToPrompt()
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
    aria-busy={Boolean(pending)}
    onClick={event => {
      if (animatingWelcome) return
      if (event.target.closest('a, button, input, textarea, select, [contenteditable], .resume-preview, .contact-form')) return
      if (window.getSelection()?.isCollapsed === false) return
      input.current?.focus({preventScroll: true})
      scrollToPrompt()
    }}
    onKeyDown={event => {
    if (animatingWelcome) return
    if (event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey &&
        event.key.toLowerCase() === 'l' && !pending) {
      event.preventDefault()
      if (!event.repeat) clearTranscript(history.length)
      return
    }
    if (event.key === 'Escape' && (page || path.length)) {
      backToPrompt()
    }
    if (event.key === 'Enter' && page && !value.trim() && !pending && !event.repeat &&
        !event.target.closest('button, a, input, textarea, select, [contenteditable]')) {
      event.preventDefault()
      backToPrompt()
    }
  }}>
    <div className={'terminal-frame' + (pending ? ' leaving' : screen?.reveal ? ' arriving' : '')}
      onAnimationEnd={event => {
        if (event.target !== event.currentTarget || event.animationName !== 'terminal-cover' || !pending) return
        setScreen(pending)
        setPending(null)
      }}>
      <div className="terminal-surface" ref={viewport}>
        {page ?
          <section className="terminal-page" key={page.program ?? displayPath(path)} ref={screenFocus} tabIndex={-1}
            aria-label={sections[page.program] ?? file?.title ?? directory?.title}>
            {page.program ? <Content id={page.program}/> : <TerminalFile path={path} run={run}/>}
            <Transcript history={history} start={Math.max(transcriptStart, page.commandIndex + 1)}
              playingWelcome={playingWelcome} label="Program output"/>
          </section>
        :
          <TerminalHome playingWelcome={playingWelcome} history={history} transcriptStart={transcriptStart}
            showBanner={clearedAt === null}/>
        }
        <div className={'terminal-command' + (animatingWelcome ? ' terminal-command-hidden' : '')} ref={commandArea}>
          <form onSubmit={submitCommand} className={selectionLabel ? 'directory-prompt' : undefined}>
            <PromptContext path={workingDirectory}/>
            <label htmlFor="input" aria-hidden="true">$</label>
            <input ref={input} id="input" value={value} onChange={event => {
              setValue(event.target.value)
              setCompletionOptions(null)
              scrollToPrompt()
            }} onBlur={() => setCompletionOptions(null)} onKeyDown={handleCommandKey}
              autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="enter"
              aria-label="Terminal command"
              aria-description={`Current directory ${displayPath(workingDirectory)}.${selectionLabel ? ' ' + directoryHint : ''}${page || path.length ? ' Press Enter on an empty line or type cd .. to go back.' : ''}`}
              placeholder={placeholder}/>
            {selectionLabel && <span className="directory-input-hint" aria-hidden="true">{placeholder}</span>}
          </form>
          {completionOptions &&
            <div role="status" aria-label="Command matches" className="command-matches">
              {completionOptions.length === 0 && 'No files yet.'}
              {completionOptions.map(({name, directory}) =>
                <span key={name} className={directory ? 'directory-name' : undefined}>
                  {directory && !name.endsWith('/') ? name + '/' : name}
                </span>)}
            </div>}
        </div>
      </div>
      {(screen?.reveal || pending) && <div className="command-sweep" aria-hidden="true"/>}
    </div>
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
  const [sound, setSound] = useState(false)
  const [large, expand] = useState(false)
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
      {mode === 'terminal' ? <Shell showWelcome={() => enter('welcome')}/> : <Welcome enter={enter}/>}
      <div className="sweep" key={mode}/>
    </div>
    <footer>
      <span className="branch"><GitBranch/> main</span>
    </footer>
  </div>
}

inject()
createRoot(document.getElementById('root')).render(<App/>)
