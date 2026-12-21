import { experience, projects, resumes } from './data'

const rootPath = '~/rizwan/portfolio'

export const normalizeCommand = value => value.trim().replace(/\s+/g, ' ')

export function directoryCommandTarget(command) {
  if (command === 'cd' || command.startsWith('cd ') || command.startsWith('cd/')) {
    return command.slice(2).trimStart()
  }
  return null
}

export const directories = {
  experiences: {
    title: 'Experience',
    selectionLabel: 'an experience',
    aliases: ['experience', 'exp'],
    files: Object.fromEntries(experience.map((entry, index) =>
      [entry.id ?? 'role_' + (index + 1), { title: entry.role, entry }]
    )),
  },
  projects: {
    title: 'Projects',
    selectionLabel: 'a project',
    files: Object.fromEntries(Object.entries(projects).map(([id, project]) => [id, {
      title: project.title,
      aliases: project.aliases,
      projectId: id,
    }])),
  },
  resume: { title: 'Resume', selectionLabel: 'a resume', files: resumes },
}

export const programs = ['whoami', 'skills', 'contact']
export const terminalCommands = ['help', 'home', 'welcome', ...programs, 'cd', 'ls', 'clear']

function children(path) {
  if (path.length === 0) return directories
  if (path.length === 1) return directories[path[0]].files
  return {}
}

function matchesName(input, name, node) {
  return name === input || (node.aliases ?? []).includes(input)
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
  return Object.keys(children(path)).map(name => ({ name, directory: path.length === 0 }))
}

export function completionCandidates(query, base) {
  const cdTarget = directoryCommandTarget(query)
  const changingDirectory = cdTarget !== null
  const commandPrefix = changingDirectory ? (query.startsWith('cd/') ? 'cd' : 'cd ') : ''
  const target = cdTarget ?? query
  const separator = target.lastIndexOf('/')
  const prefix = target.slice(0, separator + 1)
  const parent = resolvePath(prefix, base)
  if (!parent) return []
  const roots = Object.keys(directories)
  if (!changingDirectory && !prefix) {
    const files = Object.values(directories).flatMap(({files}) =>
      Object.entries(files).flatMap(([id, node]) => {
        const aliases = (node.aliases ?? []).map(normalizeCommand).filter(alias => !id.startsWith(alias))
        return [id, ...aliases]
      })
    ).filter(name => resolvePath(name, base)?.length === 2 || findNamedFile(name))
    return [...new Set([...terminalCommands, ...roots, ...files])]
  }
  if (changingDirectory && parent.length) {
    return !prefix ? ['cd ..', 'cd /'] : []
  }
  return Object.keys(children(parent)).map(name => commandPrefix + prefix + name)
}

export function displayPath(path) {
  return [rootPath, ...path].join('/')
}
