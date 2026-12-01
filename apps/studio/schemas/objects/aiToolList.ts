/**
 * The aiTool options, shared by the aiImageFields schema and AiGeneratedInput (ST-204), so the
 * confirm dialog names the tool the way the dropdown does. scripts/ai-provenance/label-spec.json
 * `tools` holds the same values; test_stamp.py test_lists_agree checks that pair.
 */
export const AI_TOOL_OPTIONS = [
  {title: 'ChatGPT', value: 'chatgpt'},
  {title: 'Claude', value: 'claude'},
  {title: 'Claude Code', value: 'claude-code'},
  {title: 'Gemini', value: 'gemini'},
  {title: 'Adobe Firefly', value: 'adobe-firefly'},
  {title: 'Photoshop Generative Fill', value: 'photoshop-generative-fill'},
  {title: 'Canva AI', value: 'canva-ai'},
  {title: 'Microsoft Copilot', value: 'microsoft-copilot'},
  {title: 'Stable Diffusion', value: 'stable-diffusion'},
  {title: 'Other', value: 'other'},
]

export const AI_TOOL_TITLES: Record<string, string> = Object.fromEntries(AI_TOOL_OPTIONS.map((o) => [o.value, o.title]))

/** label-spec.json shareSize, as the confirm dialog words it. */
export const SHARE_RENDITION = '1200 × 630'

/** After this long with no result, the input shows Failed. */
export const STAMP_TIMEOUT_MS = 5 * 60 * 1000
