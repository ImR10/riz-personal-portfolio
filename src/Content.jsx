import { ArrowUpRight, Image, ChevronRight } from 'lucide-react'
import { profile, links, skills, experience, projects, resumes } from './data'

export const sections = {
  whoami: 'About', projects: 'Projects', experience: 'Experience',
  skills: 'Skills', contact: 'Contact', resume: 'Resume',
}
export const projectList = Object.entries(projects)
const missing = 'Not provided yet'

export function summary(id) {
  switch (id) {
    case 'whoami': return profile
    case 'projects': return projectList.map(([, p]) => p.title)
    case 'skills': return skills.length ? skills : missing
    case 'experience': return experience.length ? experience : missing
    case 'contact': return links
    case 'resume': return resumes
    default: return projects[id]
  }
}

function Link({ label, url }) {
  return url ? <a href={label === 'Email' ? 'mailto:' + url : url} target="_blank" rel="noreferrer">
    {label === 'Email' ? url : label} <ArrowUpRight/>
  </a> : <div>{label} <small>— {missing}</small></div>
}

export function ResumeFile({ file }) {
  return <Link label={file.title + ' resume'} url={file.url}/>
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
    <p>{profile.studies} student at the {profile.school}.</p>
    {profile.bio && <p>{profile.bio}</p>}
    <div className="choices">{['projects', 'contact', 'resume'].map(key =>
      <button key={key} onClick={() => select(key)}>{sections[key]} <ChevronRight/></button>)}</div>
  </>
  else if (id === 'projects') body = projectList.map(([key, item]) =>
    <button key={key} className="project" onClick={() => select(key)}>
      <span><strong>{item.title}</strong><br/>{item.summary || 'Project summary — ' + missing}</span><ChevronRight/>
    </button>)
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
  else if (id === 'resume') body = Object.entries(resumes).map(([id, file]) =>
    <ResumeFile key={id} file={file}/>)
  else if (id === 'experience') body = experience.length ? experience.map((entry, index) =>
    <ExperienceEntry key={entry.id ?? index} entry={entry}/>) : missing
  else if (id === 'skills') body = skills.join(' · ') || missing
  return <div className="content">
    {sections[id] && id !== 'whoami' && <h2>{sections[id]}</h2>}
    {body}
  </div>
}
