import { Component, lazy, Suspense, useId, useState } from 'react'
import { ArrowUpRight, Globe, Image, Mail } from 'lucide-react'
import { profile, links, skills, projects } from './data'
import ProfilePicture from './ProfilePicture'

export const sections = {
  whoami: 'About', projects: 'Projects', experience: 'Experience',
  skills: 'Skills', contact: 'Contact', resume: 'Resume',
}
const missing = 'Not provided yet'
const ResumePreview = lazy(() => import('./ResumePreview'))
const socialIcons = {
  GitHub: 'M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.16a10.75 10.75 0 0 1 5.62 0c2.15-1.46 3.09-1.16 3.09-1.16.61 1.55.23 2.7.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z',
  LinkedIn: 'M3 2a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H3Zm3.4 3.1a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4ZM5 10h2.8v9H5v-9Zm5 0h2.7v1.2h.04c.38-.7 1.3-1.44 2.67-1.44 2.85 0 3.38 1.88 3.38 4.31V19H16v-4.37c0-1.04-.02-2.38-1.45-2.38-1.46 0-1.68 1.14-1.68 2.3V19H10v-9Z',
  TikTok: 'M16 2h-3.4v13.4a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6.04.9.14V9.35a6.2 6.2 0 1 0 5.3 6.13V8.7a8.4 8.4 0 0 0 5 1.64V7a5 5 0 0 1-5-5Z',
}

function SocialIcon({ label }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={socialIcons[label]}/></svg>
}

function CardLogo({ logo, theme }) {
  const src = import.meta.env.BASE_URL + logo.file
  return <span className={`card-logo card-logo-${theme}`}><img src={src} alt={logo.alt}/></span>
}

function PortfolioCard({ title, subtitle, metadata, illustration, logo, theme, headerLinks, linkNote, description, children, footer }) {
  const titleId = useId()
  return <article className="portfolio-card" data-theme={theme} aria-labelledby={titleId}>
    <div className="card-heading">
      {illustration}
      <div>
        <h2 id={titleId}>{title}</h2>
        {subtitle && <div className="card-subtitle">{subtitle}</div>}
        {metadata && <div className="card-metadata">{metadata}</div>}
        {headerLinks?.length > 0 && <div className="entry-external-links">
          {headerLinks.map(({label, url, icon}) => <a key={url} href={url} target="_blank" rel="noreferrer">
            {icon === 'website' && <Globe aria-hidden="true"/>}
            {icon && icon !== 'website' && <SocialIcon label={icon}/>}
            {label}<ArrowUpRight className="entry-link-arrow" aria-hidden="true"/>
          </a>)}
        </div>}
        {linkNote && <small>{linkNote}</small>}
      </div>
      {logo && <CardLogo logo={logo} theme={theme}/>}
    </div>
    {(description || children) && <div className="card-body">
      {description?.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {children}
    </div>}
    {footer && <div className="card-footer">{footer}</div>}
  </article>
}

function About() {
  return <PortfolioCard title={profile.name} subtitle={profile.studies} metadata={profile.school}
    illustration={<ProfilePicture className="about-avatar"/>} description={profile.bio}
    footer={<ul className="profile-links" aria-label="Contact and social links">
      {['GitHub', 'LinkedIn', 'Email', 'TikTok'].filter(label => links[label]).map(label =>
        <li key={label}>{label === 'Email' ?
          <a href={`mailto:${links.Email}`}><Mail aria-hidden="true"/> {links.Email}</a> :
          <a href={links[label]} target="_blank" rel="noreferrer"><SocialIcon label={label}/> {label}</a>}
        </li>)}
    </ul>}/>
}

function Contact() {
  const [showEmail, setShowEmail] = useState(false)
  const [submission, setSubmission] = useState('idle')
  const sending = submission === 'sending' || submission === 'waiting'
  const sendLabel = {
    idle: 'Send', sending: 'Sending…', waiting: 'Confirming…', submitted: 'Sent',
    failed: 'Send failed · Retry', timeout: 'Unconfirmed · Retry', activation: 'Activation needed',
  }[submission]

  async function sendMessage(event) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const body = new URLSearchParams(new FormData(form))
    body.set('_url', window.location.origin + window.location.pathname)
    const request = new AbortController()
    setSubmission('sending')
    const waitingNotice = window.setTimeout(() => setSubmission('waiting'), 3_000)
    const timeout = window.setTimeout(() => request.abort(), 60_000)
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${links.Email}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
        signal: request.signal,
      })
      const result = await response.json()
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        setSubmission(response.ok && /needs activation/i.test(result.message) ? 'activation' : 'failed')
        return
      }
      form.reset()
      setSubmission('submitted')
    } catch {
      setSubmission(request.signal.aborted ? 'timeout' : 'failed')
    } finally {
      window.clearTimeout(waitingNotice)
      window.clearTimeout(timeout)
    }
  }

  return <>
    <ul className="contact-cards" aria-label="Contact options">
      <li><button type="button" className="contact-card" aria-expanded={showEmail}
        aria-controls="contact-direct" onClick={() => setShowEmail(!showEmail)}>
        <Mail aria-hidden="true"/> Email
      </button></li>
      {Object.keys(socialIcons).map(label => <li key={label}>{links[label] ?
        <a className="contact-card" href={links[label]} target="_blank" rel="noreferrer"><SocialIcon label={label}/>{label}</a> :
        <div className="contact-card contact-card-pending"><SocialIcon label={label}/>{label}<small>{missing}</small></div>}
      </li>)}
    </ul>
    <p className="contact-direct" id="contact-direct" hidden={!showEmail}>
      Email Rizwan directly at <a href={`mailto:${links.Email}`}>{links.Email}</a>.
    </p>
    <form className="contact-form" aria-labelledby="contact-form-title" onSubmit={sendMessage}
      onInput={() => { if (!sending) setSubmission('idle') }}>
      <h3 id="contact-form-title">Message Rizwan</h3>
      <label>Subject<input name="_subject" readOnly={sending} required/></label>
      <label>Your email<input name="email" type="email" autoComplete="email" readOnly={sending} required/></label>
      <label className="contact-message">Message<textarea name="message" rows={4} readOnly={sending} required/></label>
      <button type="submit" aria-live="polite" data-state={submission} disabled={sending || submission === 'submitted'}>
        <Mail aria-hidden="true"/> {sendLabel}
      </button>
    </form>
  </>
}

function Link({ label, url }) {
  return url ? <a href={url} target="_blank" rel="noreferrer">
    {label} <ArrowUpRight/>
  </a> : <div>{label} <small>— {missing}</small></div>
}

class ResumePreviewBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed
      ? <p role="status">The preview could not load. Open the PDF using the resume heading.</p>
      : this.props.children
  }
}

export function ResumeFile({ file }) {
  const title = file.title + ' Resume'
  if (!file.url) return <><h2>{title}</h2><p>Resume — {missing}</p></>
  return <>
    <h2 className="resume-heading"><Link label={title} url={file.url}/></h2>
    <ResumePreviewBoundary key={file.url}>
      <Suspense fallback={<p role="status">Loading resume…</p>}>
        <ResumePreview url={file.url}/>
      </Suspense>
    </ResumePreviewBoundary>
  </>
}

function EntryFacts({ role, technologies, skills, status }) {
  return <dl className="entry-facts">
    {role && <div><dt>My role</dt><dd>{role}</dd></div>}
    {status && <div><dt>Status</dt><dd>{status}</dd></div>}
    {[[technologies?.length === 1 ? 'Technology' : 'Technologies', technologies], ['Skills', skills]]
      .filter(([, items]) => items?.length).map(([label, items]) => <div key={label}>
        <dt>{label}</dt>
        <dd><ul className="entry-technologies">{items.map(name => <li key={name}>{name}</li>)}</ul></dd>
      </div>)}
  </dl>
}

export function ExperienceEntry({ entry, run }) {
  const relatedProjects = (entry.relatedProjects ?? []).map(id => ({
    title: projects[id].title,
    path: `/projects/${projects[id].filename ?? id}`,
  }))
  return <PortfolioCard title={entry.organization} subtitle={entry.role}
    metadata={entry.theme === 'kpmg' ? <>{entry.dates}<br/>{entry.location}</> :
      [entry.dates, entry.location].filter(Boolean).join(' · ')}
    logo={entry.logo} theme={entry.theme} description={entry.description} headerLinks={entry.links}
    footer={<>
      {(entry.technologies?.length > 0 || entry.skills?.length > 0 || entry.status) &&
        <EntryFacts technologies={entry.technologies} skills={entry.skills} status={entry.status}/>}
      {relatedProjects.length > 0 && <div className="entry-project-links">
        <span>Related projects</span>
        <div className="entry-link-actions">
          {relatedProjects.map(({title, path}) => <button key={path} type="button" onClick={() => run(path)}>
            View {title} project <ArrowUpRight className="entry-link-arrow" aria-hidden="true"/>
          </button>)}
        </div>
      </div>}
    </>}>
    {relatedProjects.length > 0 && <p>Want to see how I built these projects? Use the links below, or type{' '}
      {relatedProjects.map(({path}, index) => <span key={path}>
        {index > 0 && ' or '}<code>cd {path}</code>
      </span>)}{' '}at the prompt and press Enter.</p>}
  </PortfolioCard>
}

export function Content({ id }) {
  const project = projects[id]
  let body
  if (id === 'whoami') body = <About/>
  else if (project?.subtitle) body = <PortfolioCard title={project.title} subtitle={project.subtitle}
    logo={project.logo} theme={project.theme} description={project.details}
    headerLinks={project.url ? [{label:project.linkLabel ?? 'Project link', url:project.url,
      icon:project.linkLabel === 'GitHub' ? 'GitHub' : 'website'}] : undefined}
    linkNote={!project.url && project.linkNote}
    footer={(project.role || project.technologies?.length > 0) && <EntryFacts role={project.role} technologies={project.technologies}/>}>
    {project.image && <img src={project.image} alt={project.alt}/>}
  </PortfolioCard>
  else if (project) body = <>
    <h2>{project.title}</h2>
    {project.url && <Link label={project.linkLabel ?? 'Project link'} url={project.url}/>}
    {project.summary && <p>{project.summary}</p>}
    {project.image ? <img src={project.image} alt={project.alt}/> :
      <div className="placeholder"><Image/> Screenshot placeholder</div>}
    <p>{project.details || 'Project details — ' + missing}</p>
  </>
  else if (id === 'contact') body = <Contact/>
  else if (id === 'skills') body = <PortfolioCard title="Skills" theme="skills"
    subtitle="Languages, tools, and technologies I’ve used">
    <div className="skills-grid">
      {skills.map(({category, items}) => <section className="skill-group" key={category}>
        <h3>{category}</h3>
        <ul className="entry-technologies">{items.map(item => <li key={item}>{item}</li>)}</ul>
      </section>)}
    </div>
  </PortfolioCard>
  return <div className="content">
    {sections[id] && id !== 'whoami' && id !== 'skills' && <h2>{sections[id]}</h2>}
    {body}
  </div>
}
