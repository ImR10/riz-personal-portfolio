import { experience, projects, resumes } from './data'

const rootPath = '~/rizwan/portfolio'

export const normalizeCommand = value => value.trim().toLowerCase().replace(/\s+/g, ' ')

export const directories = {
  experiences: {
    title: 'Experience',
    aliases: ['experience'],
    sectionId: 'experience',
    files: Object.fromEntries(experience.map((entry, index) =>
      [entry.id ?? 'role-' + (index + 1), { title: entry.role, entry }]
    )),
  },
  projects: {
    title: 'Projects',
    files: Object.fromEntries(Object.entries(projects).map(([id, project]) => [id, {
      title: project.directoryTitle ?? project.title,
      aliases: [project.title, ...(project.aliases ?? [])],
      projectId: id,
    }])),
  },
  resume: { title: 'Resume', files: resumes },
}

export const programs = ['whoami', 'skills', 'contact']
export const terminalCommands = ['help', 'welcome', ...programs, 'cd', 'ls', 'clear', 'switch']

function children(path) {
  if (path.length === 0) return directories
  if (path.length === 1) return directories[path[0]].files
  return {}
}

function matchesName(input, name, node) {
  return [name, node.title, ...(node.aliases ?? [])].some(alias => normalizeCommand(alias) === input)
}

export function findNamedFile(input) {
  const matches = Object.entries(directories).flatMap(([directory, {files}]) =>
    Object.entries(files).filter(([name, node]) => matchesName(input, name, node))
      .map(([name]) => [directory, name])
  )
  return matches.length === 1 ? matches[0] : null
}

export function resolvePath(target, base) {
  const startsAtRoot = target === rootPath || target.startsWith(rootPath + '/')
  const absolute = startsAtRoot || /^(\/|~(?:\/|$))/.test(target)
  const path = absolute ? [] : [...base]
  const relativeTarget = startsAtRoot ? target.slice(rootPath.length) : target.replace(/^~(?=\/|$)/, '')
  for (const part of relativeTarget.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') {
      path.pop()
      continue
    }
    const match = Object.entries(children(path)).find(([name, node]) => matchesName(part, name, node))
    if (!match) return null
    path.push(match[0])
  }
  return path
}

export function listDirectory(path) {
  return Object.entries(children(path)).map(([id, node]) =>
    path.length ? { name: node.title, directory: false } : { name: id, directory: true }
  )
}

export function completionCandidates(query, base) {
  const changingDirectory = query.startsWith('cd ')
  const target = changingDirectory ? query.slice(3) : query
  const separator = target.lastIndexOf('/')
  const prefix = target.slice(0, separator + 1)
  const parent = resolvePath(prefix, base)
  if (!parent) return []
  const roots = Object.keys(directories)
  if (!changingDirectory && !prefix) {
    const files = Object.values(directories).flatMap(({files}) =>
      Object.entries(files).flatMap(([id, node]) => [id, ...(node.aliases ?? []).map(normalizeCommand)])
    ).filter(name => resolvePath(name, base)?.length === 2 || findNamedFile(name))
    return [...new Set([...terminalCommands, ...roots, ...files])]
  }
  if (changingDirectory && parent.length) {
    return !prefix ? ['cd ..', 'cd /'] : []
  }
  return Object.keys(children(parent)).map(name => (changingDirectory ? 'cd ' : '') + prefix + name)
}

export function displayPath(path) {
  return [rootPath, ...path].join('/')
}
