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
    description: 'Browse experience entries.',
    selectionLabel: 'an experience',
    aliases: ['experience', 'exp'],
    files: Object.fromEntries(experience.map((entry, index) =>
      [entry.id ?? 'role_' + (index + 1), { title: entry.role, entry }]
    )),
  },
  projects: {
    title: 'Projects',
    description: 'Browse portfolio projects.',
    selectionLabel: 'a project',
    files: Object.fromEntries(Object.entries(projects).map(([id, project]) => [id, {
      title: project.title,
      aliases: project.aliases,
      projectId: id,
    }])),
  },
  resume: { title: 'Resume', description: 'Browse resume versions.', selectionLabel: 'a resume', files: resumes },
}

export const programs = ['whoami', 'skills', 'contact']
const descriptions = {
  help: 'List available commands and folders.',
  'help -l': 'Show a short description for each command.',
  home: 'End this session and return to the opening screen.',
  welcome: 'Print the welcome banner.',
  whoami: 'Read about Rizwan.',
  skills: 'View technical skills.',
  contact: 'Find contact information.',
  ls: 'List the current folder’s contents.',
  pwd: 'Print the current folder path.',
  clear: 'Clear the transcript. Ctrl+L does the same.',
}

export const terminalCommands = [...Object.keys(descriptions), 'cd']
export const helpEntries = [
  ...Object.entries(descriptions).map(([name, description]) => ({ name, description })),
  ...Object.entries(directories).map(([name, { description }]) =>
    ({ name: name + '/', description, directory: true })
  ),
]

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
