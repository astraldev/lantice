#!/usr/bin/env node
// Lists lines a change added that may break a code-writing rule.
// Usage, from the project: node check.mjs [base commit or branch]
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"

const CODE_FILE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|vue|astro|svelte|css|scss)$/
const BARREL_FILE = /(^|\/)index\.(ts|js|mts)$/
const CONFIG_FILE = /\.config\.[^/]+$/
const EXPORTED_VALUE = /^export (default|const|let|function|async function|class)/gm
const ALLOWED_AS = /\bas const\b|import .* as |\* as |export \{[^}]* as /

const LINE_CHECKS = [
  { name: "any", pattern: /[:<,|(]\s*any\b|\bas any\b|\bany\[\]/ },
  { name: "casts", pattern: /\bas [A-Za-z{([]/, allowed: ALLOWED_AS },
  {
    name: "suppressions",
    pattern: /@ts-(ignore|expect-error|nocheck)|eslint-(disable|enable)/,
  },
  {
    name: "destructured parameters",
    pattern: /(function\s*\w*\s*|=\s*(async\s*)?)\(\s*\{[^)]*\}[^)]*\)\s*(=>|\{)/,
  },
  { name: "forwarding arrows", pattern: /\.(catch|then)\(\w+ => \w+\(\w+\)\)/ },
  { name: "String.raw", pattern: /String\.raw/ },
  { name: "debug output", pattern: /console\.(log|debug|info|trace|dir)\(|debugger\b/ },
  { name: "nested ternaries", pattern: /\?[^;?]*\?|\?[^;]*:[^;]*\?/, ignored: /\?\.|\?\?/g },
  { name: "comments (skip URLs)", pattern: /(^|[^:])\/\/|\/\*|<!--/ },
  { name: "raw colours outside tokens", pattern: /#[0-9a-fA-F]{3,8}\b/ },
  { name: "!important", pattern: /!important/ },
  { name: "arbitrary sizes", pattern: /\b[a-z-]+-\[[0-9.]+(px|rem)\]/ },
  { name: "fixed line heights", pattern: /line-height:\s*[0-9.]+(px|rem|em)/ },
  { name: "unitless 0 in calc", pattern: /calc\(.*[-+] 0\s*\)|calc\(\s*0\s*[-+]/ },
  {
    name: "layout reads (before writes, not per frame)",
    pattern: /scrollWidth|getComputedStyle|getBoundingClientRect/,
  },
  { name: "clickable divs", pattern: /<(div|span)[^>]*(@click|v-on:click|onClick)/ },
  { name: "mocks (edges only)", pattern: /vi\.mock|jest\.mock/ },
  { name: "text selectors (browser tests)", pattern: /getByText|hasText/ },
]

function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  })
}

function listFiles(...args) {
  return git(...args, "-z").split("\0").filter(Boolean)
}

function findBase(requested) {
  if (requested) return git("merge-base", "HEAD", requested).trim()

  for (const branch of ["origin/HEAD", "origin/main"]) {
    try {
      return git("merge-base", "HEAD", branch).trim()
    } catch {
      continue
    }
  }

  return git("rev-parse", "HEAD").trim()
}

function addedToTracked(base, file) {
  const diff = git("diff", "--no-ext-diff", "--no-color", "-U0", base, "--", file)
  const lines = []
  let number = 0

  for (const line of diff.split("\n")) {
    const hunk = line.match(/^@@ -\S+ \+(\d+)/)
    if (hunk) {
      number = Number(hunk[1])
    } else if (number && line.startsWith("+")) {
      lines.push({ file, number, text: line.slice(1) })
      number += 1
    }
  }

  return lines
}

function allLines(file) {
  const lines = readFileSync(file, "utf8").replace(/\n$/, "").split("\n")
  return lines.map((text, index) => ({ file, number: index + 1, text }))
}

function matches(check, text) {
  if (check.allowed?.test(text)) return false
  return check.pattern.test(check.ignored ? text.replace(check.ignored, "") : text)
}

function format(line) {
  return `${line.file}:${line.number}: ${line.text.trim()}`
}

process.chdir(git("rev-parse", "--show-toplevel").trim())

const base = findBase(process.argv[2])
const changed = listFiles("diff", "--name-only", "--diff-filter=d", base)
const created = listFiles("diff", "--name-only", "--diff-filter=A", base)
const untracked = listFiles("ls-files", "--others", "--exclude-standard")
const codeFiles = [...changed, ...untracked].filter(file => {
  return CODE_FILE.test(file) && existsSync(file)
})
const added = codeFiles.flatMap(file => {
  return untracked.includes(file) ? allLines(file) : addedToTracked(base, file)
})

const results = LINE_CHECKS.map(check => {
  const hits = added.filter(line => matches(check, line.text)).map(format)
  return { name: check.name, hits }
})

results.push({
  name: "new barrel files",
  hits: [...created, ...untracked].filter(file => BARREL_FILE.test(file)),
})

const crowdedFiles = codeFiles.flatMap(file => {
  const count = readFileSync(file, "utf8").match(EXPORTED_VALUE)?.length ?? 0
  return count > 2 ? [`${file}: ${count}`] : []
})
results.push({ name: "more than two exports", hits: crowdedFiles })

const configShell = added.filter(line => {
  return CONFIG_FILE.test(line.file) && /execSync|spawnSync|child_process/.test(line.text)
})
results.push({ name: "shell in config", hits: configShell.map(format) })

for (const result of results.filter(entry => entry.hits.length)) {
  console.log(`## ${result.name}\n${result.hits.join("\n")}\n`)
}

const clean = results.filter(entry => !entry.hits.length).map(entry => entry.name)
console.log(`No hits: ${clean.join(", ") || "none"}`)
console.log(`Checked ${added.length} added lines in ${codeFiles.length} code files`)
console.log(`Compared with ${base.slice(0, 9)}`)
console.log(git("diff", "--shortstat", base).trim())
console.log(git("diff", "--no-ext-diff", "--no-color", base, "--", "*package.json").trim())
