import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countShared } from './repo.js'

test('a package is shared when two or more other workspaces depend on it (#38)', () => {
  assert.equal(countShared([
    { name: 'web', dependencies: { ui: '1', lint: '1', react: '19' } },
    { name: 'studio', devDependencies: { ui: '1', ui2: '1' } },
    { name: 'ui', devDependencies: { lint: '1' } },
    { name: 'ui2', dependencies: { ui2: '1' } },
    { name: 'lint' },
  ]), 2)
})
