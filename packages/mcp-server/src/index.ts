#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

import { checkBoundary, checkBoundaryInputSchema } from './tools/boundary.js'
import { getChangelog, getChangelogInputSchema } from './tools/changelog.js'
import { getComponent, getComponentInputSchema } from './tools/component.js'
import { getEpic, getEpicInputSchema } from './tools/epic.js'
import { getRule, getRuleInputSchema, validateField, validateFieldInputSchema } from './tools/governance.js'
import { getOntology, getOntologyInputSchema } from './tools/ontology.js'
import { getSchema, getSchemaInputSchema, listDocTypes } from './tools/schema.js'
import { getTokens, getTokensInputSchema } from './tools/tokens.js'

const READ_ONLY = { readOnlyHint: true, destructiveHint: false } as const

const server = new McpServer({ name: 'sugartown-mcp-server', version: '0.2.0' })

function ok(data: unknown): CallToolResult {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] }
}

function err(error: unknown): CallToolResult {
  const message = error instanceof Error ? error.message : String(error)
  return { content: [{ type: 'text', text: message }], isError: true }
}

server.registerTool(
  'sugartown_get_schema',
  {
    title: 'Get Sanity schema',
    description: 'Returns the field, type and validation data for a Sanity document, object or section type, read from apps/studio/schemas/ by AST parsing, with imported constants and spread fields resolved.',
    inputSchema: getSchemaInputSchema,
    annotations: READ_ONLY,
  },
  async ({ docType }) => {
    try {
      return ok(getSchema(docType))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_get_tokens',
  {
    title: 'Get design tokens',
    description: 'Returns design tokens from tokens/source/tokens.json (optionally filtered by tier or name substring), with per-theme overrides, and reports drift between the source and the two generated tokens.css copies.',
    inputSchema: getTokensInputSchema,
    annotations: READ_ONLY,
  },
  async (input) => {
    try {
      return ok(getTokens(input))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_get_component',
  {
    title: 'Get design system component',
    description: 'Finds a component in every layer: packages/design-system, the web adapter (apps/web/src/design-system) and app components (apps/web/src/components). Returns each match with its layer, path and Storybook story count, plus the text of its contract (`<Name>.contract.md`: meaning, use for, not for, variants, forbidden combinations) when it has one, or not_found with nearest-name suggestions.',
    inputSchema: getComponentInputSchema,
    annotations: READ_ONLY,
  },
  async ({ name }) => {
    try {
      return ok(getComponent(name))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_check_boundary',
  {
    title: 'Check architectural import boundary',
    description: 'Checks whether an import from one repo-relative path to another is permitted under packages/eslint-config/boundaries.js.',
    inputSchema: checkBoundaryInputSchema,
    annotations: READ_ONLY,
  },
  async ({ from, to }) => {
    try {
      return ok(checkBoundary(from, to))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_get_rule',
  {
    title: 'Get governance rule',
    description: 'Returns a rule section, read at call time from CLAUDE.md, .claude/rules/*.md or docs/epic-template.md by heading. Pass "list" for every rule name.',
    inputSchema: getRuleInputSchema,
    annotations: READ_ONLY,
  },
  async ({ ruleName }) => {
    try {
      return ok(getRule(ruleName))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_validate_field',
  {
    title: 'Validate field name',
    description: 'Checks a Sanity field name against every field the Studio schemas mark deprecated (documents, objects, sections), optionally on one schema type.',
    inputSchema: validateFieldInputSchema,
    annotations: READ_ONLY,
  },
  async ({ fieldName, schema }) => {
    try {
      return ok(validateField(fieldName, schema))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_get_epic',
  {
    title: 'Get active epic',
    description: 'With an ID, returns that epic doc from docs/backlog/. With no ID, returns the issues In Progress on the GitHub project board, each with its backlog doc when one exists; if the board cannot be read, falls back to the most recently edited backlog doc and says so.',
    inputSchema: getEpicInputSchema,
    annotations: READ_ONLY,
  },
  async ({ id }) => {
    try {
      return ok(await getEpic(id))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_get_changelog',
  {
    title: 'Get changelog entries',
    description: 'Returns the last N CHANGELOG.md entries, counting [Unreleased] as the first entry when it has content.',
    inputSchema: getChangelogInputSchema,
    annotations: READ_ONLY,
  },
  async ({ n }) => {
    try {
      return ok(getChangelog(n))
    } catch (e) {
      return err(e)
    }
  }
)

server.registerTool(
  'sugartown_get_ontology',
  {
    title: 'Get ontology entry',
    description: 'Looks up one name in the content ontology: a content type (with its references in both directions), a reference field such as "article.tags" (with its targets and coverage tier: does any query follow it), or a published glossary term (with its definition, read from Sanity). Returns "not found" for anything else. Pass "list" for every type and reference name.',
    inputSchema: getOntologyInputSchema,
    annotations: { ...READ_ONLY, openWorldHint: true },
  },
  async ({ name }) => {
    try {
      return ok(await getOntology(name))
    } catch (e) {
      return err(e)
    }
  }
)

async function main() {
  // Fail fast and loud if the schema source directory can't be found — every other
  // tool depends on the same repo-root resolution succeeding.
  listDocTypes()

  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('sugartown-mcp-server running on stdio')
}

main().catch((error) => {
  console.error('sugartown-mcp-server failed to start:', error)
  process.exit(1)
})
