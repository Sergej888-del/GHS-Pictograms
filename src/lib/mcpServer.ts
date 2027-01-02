// src/lib/mcpServer.ts - what the page /mcp/ says about the MCP server (s142). The server itself: mcp/.
//
// The directories of Claude and ChatGPT read this page as the documentation of the server. A promise here has to be true
// of the code: the guard `mcp-page` (check-dist) compares the tool names and the address with mcp/src/index.ts.
// The examples were run against the live server on EXAMPLES_DATE. Run them again after a change of the engine.
export const MCP_HREF = '/mcp/'
export const MCP_HOST = 'mcp.ghspictograms.com'
export const MCP_URL = `https://${MCP_HOST}/mcp`
export const EXAMPLES_DATE = '27 December 2026'

export interface McpClient { name: string; status: string; steps: readonly string[]; note: string; acc: string; line: string; soft: string; ink: string }

/** Menu paths come from the help pages of the companies, read on EXAMPLES_DATE. `status` says what we tried ourselves. */
export const MCP_CLIENTS: readonly McpClient[] = [
  {
    name: 'Claude', status: 'Tried by us',
    steps: ['Open Customize, then Connectors.', 'Click Add, then “Add custom connector”, and paste the address.', 'If Claude asks how people sign in, choose “No sign-in”.'],
    note: 'Works on every plan. A free account can hold one custom connector. In a team account, an owner adds it for everyone.',
    acc: '#f97316', line: '#fed7aa', soft: '#fff7ed', ink: '#c2410c',
  },
  {
    name: 'ChatGPT', status: 'Steps from the OpenAI help',
    steps: ['Open chatgpt.com/plugins, click the plus button and choose “Add custom MCP server”.', 'Give it a name, choose a public endpoint and paste the address. The server has no sign-in.', 'Confirm the notice about risks and choose “Create as a plugin”.'],
    note: 'The rules of your account or workspace decide whether you can add a server yourself.',
    acc: '#0d9488', line: '#99f6e4', soft: '#f0fdfa', ink: '#0f766e',
  },
  {
    name: 'Gemini', status: 'Steps from the Google help',
    steps: ['On a computer, open gemini.google.com, then Settings and Connected Apps.', 'Under Custom apps, click “Add a custom app” and paste the address.', 'Click Next and follow the instructions.'],
    note: 'Google offers this to adults in the United States only, with a personal account, in English and with History turned on.',
    acc: '#2563eb', line: '#bfdbfe', soft: '#eff6ff', ink: '#1d4ed8',
  },
]

export interface McpTool { id: string; h: string; asks: string; gives: string; limit: string; acc: string; line: string; soft: string; ink: string }

/** In the order in which the server registers them, which is the order of the work. */
export const MCP_TOOLS: readonly McpTool[] = [
  {
    id: 'find_substance', h: 'Find a substance',
    asks: 'A CAS, EC or index number, or a name.',
    gives: 'The harmonised classification of CLP Annex VI: hazard classes, H codes, specific concentration limits, M-factors and ATE values.',
    limit: 'Annex VI only. No entry does not mean that a substance is safe.',
    acc: '#2563eb', line: '#bfdbfe', soft: '#eff6ff', ink: '#1d4ed8',
  },
  {
    id: 'classify_mixture', h: 'Classify a mixture',
    asks: 'The ingredients with their percentages. The pH and the viscosity, if you know them.',
    gives: 'The hazard classes with H codes, pictograms and signal word, and the rule and the calculation behind every line.',
    limit: 'EU CLP only. Physical hazards need tests. An ingredient with a classification from its supplier has to be entered on the site.',
    acc: '#7c3aed', line: '#ddd6fe', soft: '#f5f3ff', ink: '#6d28d9',
  },
  {
    id: 'select_p_statements', h: 'Choose P-statements',
    asks: 'The hazard classes or the H codes of the product.',
    gives: 'A short set for the label, the statements that move to the safety data sheet, and the reason for each.',
    limit: 'CLP has no fixed procedure for this choice. The answer lists what you have to decide.',
    acc: '#0d9488', line: '#99f6e4', soft: '#f0fdfa', ink: '#0f766e',
  },
  {
    id: 'build_label_link', h: 'Open the label maker',
    asks: 'A CAS number, or the codes of a mixture, with the market and the language.',
    gives: 'A link that opens our label maker with everything filled in. On the page you can add a second language: the H and P statements come in all 24 official EU languages.',
    limit: 'It does not print a label. You check and export it on the site.',
    acc: '#f97316', line: '#fed7aa', soft: '#fff7ed', ink: '#c2410c',
  },
  {
    id: 'search_directory', h: 'Search the directory',
    asks: 'What you need, for example SDS software, label printing or a consultant, and the country or the regulation.',
    gives: 'Entries of our directory with services, regulations covered, country and a link.',
    limit: 'Not a ranking and not complete. Nobody can pay for a place in the answer. Affiliate partners are marked.',
    acc: '#be185d', line: '#fbcfe8', soft: '#fdf2f8', ink: '#be185d',
  },
]

export interface McpExample { ask: string; tool: string; get: string }

export const MCP_EXAMPLES: readonly McpExample[] = [
  { ask: 'What is the harmonised EU classification of methanol, CAS 67-56-1?', tool: 'find_substance',
    get: 'Flam. Liq. 2 (H225), Acute Tox. 3 (H301, H311, H331) and STOT SE 1 (H370), with the concentration limits for H370 and H371.' },
  { ask: 'Classify this liquid under EU CLP: 1 % sodium hydroxide (CAS 1310-73-2), 99 % water, pH 13.5.', tool: 'classify_mixture',
    get: 'Skin irritation 2 (H315) and eye irritation 2 (H319), signal word Warning. The answer explains why the pH does not lead to a stricter category and names what stays open.' },
  { ask: 'Which P-statements belong on a professional label with H314, H318 and H226, signal word Danger?', tool: 'select_p_statements',
    get: 'Six statements: P280, P303+P361+P353, P305+P351+P338, P310, P210 and P260, and the points that you have to decide.' },
  { ask: 'Make me an EU label for acetone in German.', tool: 'build_label_link',
    get: 'A link to the label maker with acetone, EU CLP and German already chosen.' },
  { ask: 'Which companies in Canada write safety data sheets for the United States?', tool: 'search_directory',
    get: 'Canadian providers that cover OSHA HazCom, with their services and links to their entries.' },
]

export const MCP_LIMITS: readonly { h: string; p: string }[] = [
  { h: 'The result is a screening', p: 'The supplier stays responsible for the classification under CLP Article 4. A competent person has to check it before it goes on a label or a safety data sheet.' },
  { h: 'An assistant can shorten an answer', p: 'The server sends its warnings and open points with every result, but the assistant decides what it shows you. For work that counts, open the link in the answer and read the full report on the site.' },
  { h: 'EU CLP only', p: 'The classification and the P-statements follow the EU regulation. The label maker behind the link also covers Great Britain, the United States and Canada.' },
  { h: 'There is a daily limit', p: 'The server is free and shares one limit per day between all its users. When it is reached, the answer says so, and the tools on the site keep working.' },
]

export const MCP_FAQ: readonly { q: string; a: string }[] = [
  { q: 'What does it cost?', a: 'Nothing. There is no account and no key. Your AI service may have limits of its own for connectors.' },
  { q: 'Are these the same calculations as on the site?', a: 'Yes. The server runs the same code with the same tables as the mixture classifier and the P-statement selector. Each classification names the release of the data.' },
  { q: 'The assistant answers without the tools. What can I do?', a: 'Check that the connector is turned on in this chat, and name it in your question: “Use GHS Pictograms to classify this mixture.” An answer from the server has a link to ghspictograms.com.' },
  { q: 'The server does not find my substance. Why?', a: 'Only substances with a harmonised entry in CLP Annex VI are in this table. Try the CAS number: it is safer than a name.' },
  { q: 'The connection fails. What can I do?', a: 'Compare the address with the one on this page. It ends in /mcp. If it is right and the error stays, write to us and tell us which assistant you use and what it says.' },
]
