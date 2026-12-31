import test from 'node:test'
import assert from 'node:assert/strict'
import { stackGroups } from './diagramLayout.js'

const code = `flowchart TD
  subgraph Up["Upstream"]
    direction LR
    A["Design<br>Rules"]
    B["CMS"]
  end
  subgraph Down
    direction LR
    C["Front"]
    D["CDN"]
  end
  A --> C
  B --> D
  C --> D`

test('chains the boxes of a group that has no links of its own', () => {
  const out = stackGroups(code)
  assert.match(out, /\n {2}A ~~~ B$/)
  assert.doesNotMatch(out, /C ~~~ D/)
  assert.doesNotMatch(out, /direction LR/)
})

test('leaves a diagram without groups alone', () => {
  assert.equal(stackGroups('flowchart LR\n  A --> B'), 'flowchart LR\n  A --> B')
})
