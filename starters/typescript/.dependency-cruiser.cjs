// Import direction from docs/ARCHITECTURE.md: app -> adapters -> domains -> shared.
const internals = '^src/domains/[^/]+/.+'
const publicSurface = '^src/domains/[^/]+/index\\.ts$'

module.exports = {
  forbidden: [
    { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'only-app-imports-app',
      severity: 'error',
      from: { path: '^src/(domains|adapters|shared)/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'domains-do-not-import-adapters',
      severity: 'error',
      from: { path: '^src/(domains|shared)/' },
      to: { path: '^src/adapters/' },
    },
    {
      name: 'shared-imports-nothing-in-src',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/(app|domains|adapters)/' },
    },
    {
      name: 'use-a-domain-through-its-index',
      severity: 'error',
      from: { path: '^src/(app|adapters)/' },
      to: { path: internals, pathNot: publicSurface },
    },
    {
      name: 'domains-use-each-other-through-index',
      severity: 'error',
      from: { path: '^src/domains/([^/]+)/' },
      to: { path: internals, pathNot: ['^src/domains/$1/', publicSurface] },
    },
    {
      name: 'domains-do-no-io',
      comment: 'Network, file and process access belongs in adapters or app.',
      severity: 'error',
      from: { path: '^src/domains/' },
      to: {
        dependencyTypes: ['core'],
        path: '^(node:)?(http|https|http2|net|dgram|fs|fs/promises|child_process)$',
      },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
