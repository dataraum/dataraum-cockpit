#!/usr/bin/env node
// Sync the engine REST contract from dataraum-api.
//
// Reads contracts.lock (a single commit SHA pointing at dataraum-api),
// fetches openapi.yaml from that exact SHA, runs openapi-typescript to
// regenerate src/api/types.ts. Commit the result alongside the SHA bump.
//
// To bump the contract:
//   1. Edit contracts.lock with the new dataraum-api SHA
//   2. Run `pnpm sync-contracts`
//   3. Commit contracts.lock + src/api/types.ts together
//
// CI in dataraum-context publishes new openapi.yaml versions to
// dataraum-api on diff (PR 3c of the v1 plan).

import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'

const REPO = 'dataraum/dataraum-api'
const FILE = 'openapi.yaml'
const CONTRACTS_DIR = '.contracts'
const OUTPUT_TYPES = 'src/api/types.ts'

const sha = readFileSync('contracts.lock', 'utf8').trim()
if (!/^[0-9a-f]{40}$/.test(sha)) {
  console.error(
    `contracts.lock must contain a 40-char git SHA. Got: ${JSON.stringify(sha)}`,
  )
  process.exit(1)
}

const url = `https://raw.githubusercontent.com/${REPO}/${sha}/${FILE}`
const yamlPath = `${CONTRACTS_DIR}/${FILE}`

console.log(`Fetching ${REPO}/${FILE} @ ${sha.slice(0, 7)}`)
mkdirSync(CONTRACTS_DIR, { recursive: true })
execSync(`curl -fsSL ${url} -o ${yamlPath}`, { stdio: 'inherit' })

console.log(`Generating ${OUTPUT_TYPES}`)
execSync(`pnpm exec openapi-typescript ${yamlPath} -o ${OUTPUT_TYPES}`, {
  stdio: 'inherit',
})

console.log(`Done. Pinned SHA: ${sha}`)
