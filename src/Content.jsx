import { lazy, Suspense } from 'react'
import { ArrowUpRight, Image, ChevronRight } from 'lucide-react'
import { profile, links, linkPlaceholders, skills, projects } from './data'

export const sections = {
  whoami: 'About', projects: 'Projects', experience: 'Experience',
  skills: 'Skills', contact: 'Contact', resume: 'Resume',
}
const missing = 'Not provided yet'
const ResumePreview = lazy(() => import('./ResumePreview'))
const aboutLinks = ['GitHub', 'LinkedIn', 'X', 'TikTok']

function Link({ label, url }) {
  return url ? <a href={label === 'Email' ? 'mailto:' + url : url} target="_blank" rel="noreferrer">
    {label === 'Email' ? url : label} <ArrowUpRight/>
  </a> : <div>{label} <small>— {linkPlaceholders[label] ?? missing}</small></div>
}

export function ResumeFile({ file }) {
  const title = file.title + ' Resume'
  if (!file.url) return <><h2>{title}</h2><p>Resume — {missing}</p></>
  return <>
    <h2 className="resume-heading"><Link label={title} url={file.url}/></h2>
    <Suspense fallback={<p role="status">Loading resume…</p>}>
      <ResumePreview key={file.url} url={file.url}/>
    </Suspense>
  </>
}

export function ExperienceEntry({ entry }) {
  return <article>
    <strong>{entry.role} · {entry.organization}</strong><br/>{entry.dates}
    <p>{entry.description}</p>
  </article>
}

export function Content({ id, select }) {
  const project = projects[id]
  let body
  if (id === 'whoami') body = <>
    <h2>{profile.name}</h2>
    {profile.bio ? profile.bio.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>) :
      <p>{profile.studies} student at the {profile.school}.</p>}
    <ul className="profile-links" aria-label="Social links">
      {aboutLinks.map(label => <li key={label}><Link label={label} url={links[label]}/></li>)}
    </ul>
    <div className="choices">{['projects', 'contact', 'resume'].map(key =>
      <button key={key} onClick={() => select(key)}>{sections[key]} <ChevronRight/></button>)}</div>
  </>
  else if (project) body = <>
    <h2>{project.title}</h2>
    {project.summary && <p>{project.summary}</p>}
    {project.image ? <img src={project.image} alt={project.alt}/> :
      <div className="placeholder"><Image/> Screenshot placeholder</div>}
    <p>{project.details || 'Project details — ' + missing}</p>
    <Link label="Project link" url={project.url}/>
  </>
  else if (id === 'contact') body = Object.entries(links).map(([label, url]) =>
    <Link key={label} label={label} url={url}/>)
  else if (id === 'skills') body = skills.join(' · ') || missing
  return <div className="content">
    {sections[id] && id !== 'whoami' && <h2>{sections[id]}</h2>}
    {body}
  </div>
}
