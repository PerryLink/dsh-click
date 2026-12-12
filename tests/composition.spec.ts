/**
 * Real Loader composition suite (community five-layer model, layers 4–5):
 * an independent process mounts the Loader over a cordis.yml with real
 * service rows + the plugin row + config, proving module unwrapping, inject
 * resolution, config application, and the registry contributions — paths a
 * hand-built `ctx.plugin` assembly never exercises. The plugin row points at
 * the built `lib/index.js`, so the suite also carries the plain-Node built
 * entry smoke (A1). It also carries the two negative regressions: invalid
 * config must fail loud for the expected reason (U4), and a default export
 * must fail with the missing-inject reason (C2).
 * @module dsh-click/test/composition.spec
 */

import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const runner = join(repositoryRoot, 'scripts', 'loader-runner.mjs')
const builtEntry = join(repositoryRoot, 'lib', 'index.js')

const TOOL_NAMES = ['screen_shot', 'screen_read', 'screen_find', 'click', 'type', 'scroll', 'key', 'app_list', 'app_launch']

/** One cordis.yml: real service rows, then the plugin row with config. */
function configFor(pluginRow: string, configLines: string[] = []): string {
  return [
    // 0.2.3: the session service moved out of `dsh-session` into the store
    // plugin; the persisted data provider is the canonical `ctx.sessionData`
    // service row, and SystemPrompt statically injects `sessionProjections`,
    // so the projection registry must be composed before it.
    "- id: session",
    "  name: '@deepseek-ai/dsh-session-store'",
    "- id: session-data-persisted",
    "  name: '@deepseek-ai/dsh-session-data-persisted'",
    "- name: '@deepseek-ai/dsh-session-projection'",
    "- name: '@deepseek-ai/dsh-system-prompt'",
    "- name: '@deepseek-ai/dsh-tools'",
    // 0.2.3: batch execution is native to `ctx.tools`, but lookups and
    // dispatch resolve through a root registry plugin, so the composed profile
    // must carry the native root row.
    "- name: '@deepseek-ai/dsh-tool-registry-native'",
    // `subprocess` is a hard inject of the plugin (the Windows helper spawns
    // through it), so the composed profile must carry the provider row.
    "- name: '@deepseek-ai/dsh-subprocess-local'",
    `- name: ${JSON.stringify(pluginRow)}`,
    ...(configLines.length > 0 ? ['  config:', ...configLines.map(line => `    ${line}`)] : []),
    '',
  ].join('\n')
}

/**
 * Spawn one runner child and settle with its exit status and captured streams.
 *
 * Async on purpose: a blocking `spawnSync` monopolizes the vitest worker for
 * the whole child lifetime, and once several cold boots queue behind each other
 * that starves the worker's RPC past birpc's 60 s timeout. Vitest then reports
 * an unhandled `Timeout calling "onTaskUpdate"` error (non-zero exit) even when
 * every test passes. Spawning asynchronously keeps the worker responsive while
 * the child imports the host graph.
 * @param configPath - cordis.yml handed to the runner.
 * @returns exit status and captured stdout/stderr.
 */
function runRunner(configPath: string): Promise<{ status: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [runner, configPath], {
      cwd: repositoryRoot,
      env: { ...process.env },
    })
    let stdout = ''
    let stderr = ''
    const timeout = setTimeout(() => child.kill(), 120_000)
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => { stdout += chunk })
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => { stderr += chunk })
    child.on('error', (error) => {
      clearTimeout(timeout)
      reject(error)
    })
    child.on('close', (status) => {
      clearTimeout(timeout)
      resolve({ status, stdout, stderr })
    })
  })
}

const temporaryRoot = mkdtempSync(join(tmpdir(), 'dsh-click-loader-'))

beforeAll(() => {
  // The plugin row points at the built bundle, so the built entry is the real
  // path under test. `shell` is required on Windows to resolve `pnpm` (.cmd).
  const build = spawnSync('pnpm', ['run', 'build'], {
    cwd: repositoryRoot,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    env: { ...process.env },
    timeout: 120_000,
  })
  if (build.status !== 0) {
    throw new Error(`build failed (${String(build.status)}):\n${build.stdout}\n${build.stderr}`)
  }
}, 120_000)

describe('Loader composition (built entry)', () => {
  // 0.3.0: the composed graph (persisted session data provider + projection
  // registry) costs ~10 s per cold boot on this drvfs workspace; the 5 s
  // default is far below the runner's own 120 s spawn budget, so each test
  // budgets its runner spawns explicitly.
  it('mounts the plugin, registers all nine tools, and applies its config', async () => {
    const configPath = join(temporaryRoot, 'valid.yml')
    writeFileSync(configPath, configFor(pathToFileURL(builtEntry).href, ['maxScreenshotSide: 320']))
    const evidence = await runRunner(configPath)
    expect(evidence.status, `stdout:\n${evidence.stdout}\nstderr:\n${evidence.stderr}`).toBe(0)
    const marker = evidence.stdout.match(/DSH_LOADER_RESULT (.+)$/mu)
    expect(marker).not.toBeNull()
    const summary = JSON.parse(marker![1]!) as { tools: string[]; observationId: string; capturedMaxSide: number }
    for (const name of TOOL_NAMES) {
      expect(summary.tools).toContain(name)
    }
    // Config was applied: `maxScreenshotSide: 320` clamped the requested 9999.
    expect(summary.capturedMaxSide).toBe(320)
    expect(summary.observationId).toMatch(/^[0-9a-f]{32}$/u)
  }, 120_000)

  // Three sequential child processes, each importing the full 0.3.0 host graph
  // (tool executor + session projections included); on a drvfs/Windows mount a
  // single cold boot takes ~10 s here, so the 5 s default is below the runner's
  // own 120 s spawn budget and the three boots need a matching total budget.
  it('rejects invalid config through the Loader for the expected reason', async () => {
    const entryUrl = pathToFileURL(builtEntry).href
    const cases = [
      { lines: ['maxScreenshotSide: 100'], reason: /maxScreenshotSide/u },
      { lines: ["focusFallback: 'sometimes'"], reason: /focusFallback/u },
      { lines: ["requireApproval: 'yes'"], reason: /expected boolean|requireApproval/u },
    ]
    for (const entry of cases) {
      const configPath = join(temporaryRoot, 'invalid.yml')
      writeFileSync(configPath, configFor(entryUrl, entry.lines))
      const evidence = await runRunner(configPath)
      expect(evidence.status, `invalid config unexpectedly mounted:\n${entry.lines.join('\n')}`).not.toBe(0)
      expect(evidence.stderr, `failed for the wrong reason:\n${evidence.stderr}`).toMatch(entry.reason)
    }
  }, 180_000)

  it('rejects a default export through the Loader with the missing-inject reason', async () => {
    const wrapper = join(temporaryRoot, 'default-export.mjs')
    const builtUrl = pathToFileURL(builtEntry).href
    writeFileSync(wrapper, [
      `export { name, inject, Config, apply } from ${JSON.stringify(builtUrl)}`,
      `export { apply as default } from ${JSON.stringify(builtUrl)}`,
      '',
    ].join('\n'))
    const configPath = join(temporaryRoot, 'invalid-default.yml')
    writeFileSync(configPath, configFor(pathToFileURL(wrapper).href))
    const evidence = await runRunner(configPath)
    expect(evidence.status).not.toBe(0)
    expect(evidence.stderr, `failed for the wrong reason:\n${evidence.stderr}`).toMatch(/without inject/u)
  }, 120_000)
})

afterAll(() => {
  rmSync(temporaryRoot, { recursive: true, force: true })
})
