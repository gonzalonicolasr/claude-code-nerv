import { expect, test, mock } from 'claude-code/testing'
import { CHAT_ROWS, cardAt, chatLines, chatScroll, effortShownIn, g0nShownIn, liveChat, liveViewers, wrapCells, acctFor, cpamSig, cxCalls, cxEvent, cxHits, cxPromptKey, cxTally, cxTool, liveBattery, liveDc, liveLens, mdlDim, mdlFilter, mdlGroups, masiaQuota, mdlLaunchCmd, mdlSplit, keepFlags, promptDraft, pngSource, missionNotify, missionWindow, cpamPick, acctOptions, transcriptPath, cpamContexts, acctBadge, cpamAutoAcct, ctxTotal, ctxGauge, shortModel, fitSegs, cellWidth, kfmt, eddParse, eddStory, eddCounts, eddActiveSlug, eddBacklog, sidePrompt, sideLines, orqParse, orqLive, orqPath, orqPulse, orqBar, orqResumen, orqDraw, orqVista, orqModelosParse, orqModelosSet, orqMdlCuentas, orqMdlError, orqPerfilesParse, orqPerfilArgv, orqPerfilLibre, orqPerfilGrupos, orqMdlRapidos, orqMdlCuentaComun, orqModelosSetUno, olimpoWsNum, olimpoMapaParse, olimpoTareasParse, olimpoTareasFiltrar, olimpoTareasCuentas, olimpoTareasVacio, olimpoTokens, olimpoHace, olimpoCosto, olimpoEstadoInfo, ytCells, ytClip, ytVideoLua, ytWinRect } from './register'

const state = async ($: any) => {
  const r = await $.command.run({ command: 'nerv', args: 'debug' })
  return JSON.parse(r.text.replace(/^nerv debug: /, '').replace(/ panes=.*$/, ''))
}

test('editar marca archivos sin verificar y correr un comando los limpia', async ($, on) => {
  on('tool.call', { tool: 'Write' }, () => ({ result: { type: 'create' } }))
  on('tool.call', { tool: 'Bash' }, () => ({ result: { stdout: 'ok', stderr: '', interrupted: false } }))
  await $.tool.call({ tool: 'Write', file_path: '/tmp/a.txt', content: 'x' })
  await $.tool.call({ tool: 'Write', file_path: '/tmp/b.txt', content: 'y' })
  expect((await state($)).unverified).toBe(2)
  await $.tool.call({ tool: 'Bash', command: 'npm test' })
  expect((await state($)).unverified).toBe(0)
})

test('el mismo error tres veces seguidas prende PATTERN BLUE', async ($, on) => {
  on('tool.call', { tool: 'Bash' }, () => ({ isError: true, result: 'cat: /nerv-no-existe: No such file', text: 'cat: /nerv-no-existe: No such file' }))
  for (let i = 0; i < 3; i++) await $.tool.call({ tool: 'Bash', command: 'cat /nerv-no-existe' })
  expect((await state($)).patternBlue).toBeGreaterThanOrEqual(3)
})

test('un comando que fallaba y ahora pasa tira confeti', async ($, on) => {
  const f = '/tmp/nerv-flag'
  let exists = false
  on('tool.call', { tool: 'Bash' }, (_$: any, e: any) => {
    if (e.command.startsWith('touch')) exists = true
    return exists ? { result: { stdout: '', stderr: '', interrupted: false } } : { isError: true, result: 'exit 1', text: 'Exit code 1' }
  })
  await $.tool.call({ tool: 'Bash', command: `test -f ${f}` })
  expect((await state($)).confetti).toBe(false)
  await $.tool.call({ tool: 'Bash', command: `touch ${f} && test -f ${f}` })
  await $.tool.call({ tool: 'Bash', command: `test -f ${f}` })
  expect((await state($)).confetti).toBe(true)
})

test('la barra dibuja la tríada MAGI, las pestañas y el medidor de effort abajo', async ($) => {
  const m: any = await ($ as any).ui.mount({
    plugin: 'nerv',
    surface: 'terminal',
    component: 'Pane',
    requestId: 'nerv',
    props: { title: 'NERV', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 40, contentRows: 40 }, view: {} },
  })
  const text = JSON.stringify(await m.drawn())
  expect(text).toContain('メルキオール')
  expect(text).toContain('EFFORT')
  expect(text).toContain('MAGI')
  expect(await m.find({ key: 'effort-foot' })).toBeDefined()
  await m.press({ key: 'tab-hw' })
  expect(JSON.stringify(await m.drawn())).toContain('◆ HW')
})

const PANE_PROPS = { title: 'NERV', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 60, contentRows: 60 }, view: {} }

test('/nerv tema cambia la paleta del dibujo y la deja en theme.json', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const files: Record<string, string> = {}
  on('fs.write', async (_$: any, e: any) => {
    files[e.path] = e.text
    return { value: undefined }
  })
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const bad: any = await $.command.run({ command: 'nerv', args: 'tema eva99' })
  expect(bad.text).toContain('uso: /nerv tema')
  const ok: any = await $.command.run({ command: 'nerv', args: 'tema eva02' })
  expect(ok.text).toBe('NERV: unidad EVA-02')
  expect(JSON.parse(files['/h/.local/state/nerv/theme.json']).colors.purple).toBe('#ef4444')
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('#ef4444')
  expect(drawn).not.toContain('#8b5cf6')
  await m.press({ key: 'theme-eva00' })
  expect(JSON.parse(files['/h/.local/state/nerv/theme.json']).theme).toBe('eva00')
  expect(JSON.stringify(await m.drawn())).toContain('#3b82f6')
})

test('la pestaña FORGE dibuja el run y sus botones mandan /forge', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const state = {
    profile: 'barato',
    profiles: { barato: { builtin: true, source: 'forge' }, turbo: { builtin: true, source: 'forge' }, 'zero:solo-gemini': { builtin: true, source: 'zero-pi' } },
    efforts: { explore: 'low', plan: 'medium', build: 'medium', veredicto: 'high' },
    effortLevels: ['auto', 'off', 'minimal', 'low', 'medium', 'high', 'xhigh'],
    effortNotes: { explore: '', plan: '', build: '', veredicto: '' },
    labels: { 'ag3/gemini-3.7-flash-high': 'Gemini 3.7 Flash', 'prolite/gpt-6-luna': 'GPT 6.0 Luna' },
    groupLabels: { claude: 'Claude Code (tu plan)', ag3: 'ag3 · Gemini', prolite: 'prolite · GPT' },
    models: { explore: 'ag3/gemini-3.7-flash-high', plan: 'ag3/gemini-3.7-flash-high', build: 'personal/claude-sonnet-5-5', veredicto: 'prolite/gpt-5.6-terra' },
    mode: 'automatic',
    cap: 3,
    catalog: { claude: ['haiku', 'sonnet', 'opus'], ag3: ['ag3/gemini-3.7-flash-high'], prolite: ['prolite/gpt-5.6-terra', 'prolite/gpt-6-luna'] },
    run: {
      status: 'running',
      request: 'agregá suma',
      slug: 'agrega-suma',
      round: 1,
      cap: 3,
      phase: 'build',
      startedAt: 0,
      phases: [
        { name: 'explore', status: 'done', model: 'ag3/gemini-3.7-flash-high', responded: 'gemini-3.7-flash', ms: 1000, tokensIn: 1200, tokensOut: 300, steps: 4 },
        { name: 'plan', status: 'done', model: 'ag3/gemini-3.7-flash-high', responded: 'gemini-3.7-flash', ms: 2000, tokensIn: 1, tokensOut: 1, steps: 2 },
        { name: 'build', status: 'running', model: 'ag3/gemini-3.7-flash-high', responded: '', ms: 0, startedAt: 0, tokensIn: 0, tokensOut: 0, steps: 0 },
        { name: 'veredicto', status: 'pending', model: 'prolite/gpt-5.6-terra', responded: '', ms: 0, tokensIn: 0, tokensOut: 0, steps: 0 },
      ],
      verdicts: [],
    },
    others: [{ slug: 'mejoras-de-fps', project: 'ascii-rpg', status: 'running' }],
  }
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.local/state/forge/state-sesion.json' ? JSON.stringify(state) : '' }))
  on('session.id', async () => ({ value: 'sesion' }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  const sent: string[] = []
  on('command.run', { command: 'forge' }, async (_$: any, e: any) => {
    sent.push(e.args)
    return {}
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'forge' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  for (const s of ['ENTRY PLUG', 'EXPLORE', 'VEREDICTO', 'OPERANDO', 'R 1/3', 'Gemini 3.7 Flash · ag3', 'Claude Sonnet 5.5 ▾', 'personal', 'otros: ', '1 corriendo (ascii-rpg)']) expect(drawn).toContain(s)
  await m.press({ key: 'profile-turbo' })
  expect(drawn).not.toContain('ddp-fmodel-veredicto-')
  await m.press({ key: 'ddh-fmodel-veredicto' })
  const opened = JSON.stringify(await m.drawn())
  const luna = opened.match(/"key":"(ddp-fmodel-veredicto-\d+)","label":"GPT 6.0 Luna"/)?.[1]
  expect(luna).toBeDefined()
  await m.press({ key: luna })
  expect(JSON.stringify(await m.drawn())).not.toContain('ddp-fmodel-veredicto-')
  await m.press({ key: 'ddh-fmodel-plan' })
  expect(JSON.stringify(await m.drawn())).toContain('ddp-fmodel-plan-')
  expect(JSON.stringify(await m.drawn())).toContain('cuentas · ag3 · Gemini')
  await m.press({ key: 'ddg-back-plan' })
  expect(JSON.stringify(await m.drawn())).toContain('ddg-fmodel-plan-')
  await m.press({ key: 'ddh-fmodel-plan' })
  expect(JSON.stringify(await m.drawn())).not.toContain('ddg-fmodel-plan-')
  await m.press({ key: 'ddh-feffort-explore' })
  await m.press({ key: 'fe-explore-high' })
  await m.press({ key: 'profile-zero:solo-gemini' })
  await m.press({ key: 'fcap-up' })
  await m.press({ key: 'fstop' })
  expect(sent).toEqual(['profile turbo', 'model veredicto prolite/gpt-6-luna', 'effort explore high', 'profile zero:solo-gemini', 'cap 4', 'stop'])
})

test('FORGE dice si edita la config de esta sesión o el default, y la fija como default', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const state: any = {
    profile: 'barato',
    configScope: 'default',
    profiles: { barato: { builtin: true, source: 'forge' } },
    models: { explore: 'opus', plan: 'opus', build: 'opus', veredicto: 'opus' },
    mode: 'automatic',
    cap: 3,
    catalog: { claude: ['opus'] },
    run: null,
  }
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.local/state/forge/state-sesion.json' ? JSON.stringify(state) : '' }))
  on('session.id', async () => ({ value: 'sesion' }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  const sent: string[] = []
  on('command.run', { command: 'forge' }, async (_$: any, e: any) => {
    sent.push(e.args)
    return { text: 'ok' }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'forge' })
  let m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  let drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('PERFIL (default)')
  expect(drawn).not.toContain('fp-default')
  await m.unmount()
  state.configScope = 'session'
  await $.command.run({ command: 'nerv', args: 'forge' })
  m = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('PERFIL (esta sesión)')
  await m.press({ key: 'fp-default' })
  await m.press({ key: 'fp-undo' })
  expect(sent).toEqual(['config save-default', 'config reset'])
})

test('FORGE no muestra el run de otra sesión que quedó en el state.json compartido', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const shared = {
    profile: 'barato',
    profiles: { barato: { builtin: true, source: 'forge' } },
    models: { explore: 'opus', plan: 'opus', build: 'opus', veredicto: 'opus' },
    mode: 'automatic',
    cap: 3,
    catalog: { claude: ['opus'] },
    run: { status: 'running', request: 'mejoras de fps', slug: 'mejoras-de-fps', round: 1, cap: 3, phase: 'build', startedAt: 0, phases: [], verdicts: [] },
  }
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.local/state/forge/state.json' ? JSON.stringify(shared) : '' }))
  on('session.id', async () => ({ value: 'otra' }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'forge' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('EN ESPERA')
  for (const x of ['OPERANDO', 'R 1/3', 'mejoras de fps']) expect(drawn).not.toContain(x)
})

test('FORGE separa fábrica, míos y zero-pi, y sus botones crean, restauran y borran perfiles', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const state: any = {
    profile: 'barato',
    profiles: {
      barato: { builtin: true, modified: true, source: 'forge' },
      turbo: { builtin: true, modified: false, source: 'forge' },
      mio: { builtin: false, modified: false, source: 'forge' },
      'zero:solo-claude': { builtin: false, modified: false, source: 'zero-pi' },
      'zero:puro-codex': { builtin: false, modified: false, source: 'zero-pi' },
      'zero:mix-adversarial': { builtin: false, modified: false, source: 'zero-pi' },
      'zero:rev-ds-revisa-codex': { builtin: false, modified: false, source: 'zero-pi' },
    },
    efforts: {},
    effortLevels: ['auto', 'low', 'high'],
    effortNotes: {},
    models: { explore: 'ag3/gemini-3.7-flash-high', plan: 'opus', build: 'opus', veredicto: 'opus' },
    phaseOrder: ['explore', 'plan', 'build', 'veredicto'],
    mode: 'automatic',
    cap: 3,
    catalog: { claude: ['haiku', 'sonnet', 'opus', 'fable'] },
    run: null,
  }
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.local/state/forge/state.json' ? JSON.stringify(state) : '' }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  const asked: string[] = []
  const answers = ['Prueba X', 'Cancelar', 'Borrar']
  on('tool.call', { tool: 'AskUserQuestion' }, async (_$: any, e: any) => {
    asked.push(e.questions[0].question)
    const a = answers.shift()
    return { result: { questions: e.questions, answers: { [e.questions[0].question]: a } } }
  })
  const sent: string[] = []
  on('command.run', { command: 'forge' }, async (_$: any, e: any) => {
    sent.push(e.args)
    return { text: 'ok' }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'forge' })
  for (const props of [PANE_PROPS, { ...PANE_PROPS, placement: 'band', scroll: { offset: 0, bodyRows: 0, contentRows: 0 } }]) {
    const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props })
    const drawn = JSON.stringify(await m.drawn())
    const at = (x: string) => drawn.indexOf(x)
    for (const x of ['FÁBRICA', 'MÍOS', 'ZERO-PI · UN MODELO', '★ modificado', '● barato ★', '"label":"turbo"', '+ nuevo', '↺ restaurar']) expect(drawn).toContain(x)
    expect(at('FÁBRICA') < at('MÍOS') && at('MÍOS') < at('ZERO-PI')).toBe(true)
    expect(at('"label":"mio"') > at('MÍOS') && at('"label":"mio"') < at('ZERO-PI')).toBe(true)
    // los perfiles puro-*/mix-* de zero.json tienen su sección; mix-adversarial no cae en REVISIÓN
    // y el label no repite el prefijo de la categoría
    expect(at('ZERO-PI · PUROS') < at('"label":"codex"') && at('"label":"codex"') < at('ZERO-PI · MEZCLADOS')).toBe(true)
    expect(at('ZERO-PI · MEZCLADOS') < at('"label":"adversarial"') && at('"label":"adversarial"') < at('ZERO-PI · REVISIÓN')).toBe(true)
    expect(at('ZERO-PI · REVISIÓN') < at('"label":"ds revisa codex"') && at('"label":"ds revisa codex"') < at('ZERO-PI · UN MODELO')).toBe(true)
    expect(drawn).not.toContain('fp-delete')
    await m.unmount()
  }
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'fp-reset' })
  await m.press({ key: 'fp-new' })
  await m.press({ key: 'fp-new' })
  state.profile = 'mio'
  await m.press({ key: 'profile-mio' })
  const mine = JSON.stringify(await m.drawn())
  expect(mine).toContain('perfil tuyo')
  expect(mine).not.toContain('fp-reset')
  await m.press({ key: 'fp-delete' })
  expect(asked.length).toBe(3)
  expect(asked[2]).toContain('¿Borrar el perfil mio?')
  expect(sent).toEqual(['profile reset barato', 'profile new Prueba X', 'profile mio', 'profile delete mio'])
  state.profile = 'zero:solo-claude'
  await m.press({ key: 'profile-zero:solo-claude' })
  expect(JSON.stringify(await m.drawn())).toContain('~/.pi/zero.json')
  state.profile = 'custom'
  await m.press({ key: 'profile-turbo' })
  const none = JSON.stringify(await m.drawn())
  expect(none).toContain('sin perfil')
  expect(none).toContain('fp-new-top')
})

test('la pestaña NODD muestra el estado del mod y sus botones mandan /nodd', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const state = {
    version: '0.1.0',
    enabled: true,
    gates: [
      { id: 'classify', enabled: true, enforcedInClaudeCode: true },
      { id: 'promotion', enabled: false, enforcedInClaudeCode: false },
    ],
    declaration: { slug: 'chau-txt', intent: 'change', route: 'inline' },
    lastRefusal: { gate: 'classify', reason: 'nodd/classify: no hay declaración', at: '2026-10-03T05:00:00Z' },
    counters: { toolCalls: 3, filesRead: 0, filesWritten: 1, delegations: 0, refusals: 1, agents: 0 },
  }
  on('session.id', async () => ({ value: 's1' }))
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.local/state/nodd/sessions/s1.json' ? JSON.stringify(state) : '' }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  const sent: string[] = []
  on('command.run', { command: 'nodd' }, async (_$: any, e: any) => {
    sent.push(e.args)
    return {}
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'nodd' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  for (const x of ['PRENDIDO', 'chau-txt', 'classify', 'sólo en pi', '3 calls']) expect(drawn).toContain(x)
  await m.press({ key: 'nodd-off' })
  await m.press({ key: 'ngate-promotion' })
  await m.press({ key: 'ngate-classify' })
  expect(sent).toEqual(['off', 'gate promotion on', 'gate classify off'])
})

test('clickear un nivel del medidor fija ese effort y clickearlo de nuevo lo suelta', async ($) => {
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'eff-low' })
  const fixed = JSON.stringify(await m.drawn())
  expect(fixed).toContain('fijado')
  expect(fixed).toContain(' LOW ')
  await m.press({ key: 'eff-low' })
  expect(JSON.stringify(await m.drawn())).not.toContain('fijado')
})

test('el cierre del turno y los avisos de recarga se dibujan cortos', async ($) => {
  const turn: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'TurnDuration', requestId: 't', props: { word: 'Churned', durationMs: 188000 } })
  const t = JSON.stringify(await turn.drawn())
  expect(t).toContain('完了')
  expect(t).toContain('3 min 8 s')
  const note: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'InfoNotice', requestId: 'n', props: { text: 'forge: plugin.json changed — reloaded (11 hooks: session.start)', command: null } })
  expect(JSON.stringify(await note.drawn())).toContain('↻ forge recargado')
})

test('las respuestas abren con un rombo del tema y conservan su markdown', async ($) => {
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'AssistantMessage', requestId: 'a', props: { text: '**hola** y `código`', isFirstOfReply: true } })
  const d = JSON.stringify(await m.drawn())
  expect(d).toContain('◆')
  expect(d).toContain('**hola** y `código`')
})

test('las tools se dibujan con los glifos del tema y el grupo resume en castellano', async ($) => {
  const bash: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'ToolUse', requestId: 'b', props: { tool: 'Bash', input: { command: 'echo uno', description: 'Probar eco' }, isRunning: false, isErrored: false, isInterrupted: false } })
  const b = JSON.stringify(await bash.drawn())
  for (const x of ['◇ ', 'Probar eco', '$ echo uno']) expect(b).toContain(x)
  const bad: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'ToolUse', requestId: 'r', props: { tool: 'Read', input: { file_path: '/x/a.md' }, isRunning: false, isErrored: true, isInterrupted: false } })
  expect(JSON.stringify(await bad.drawn())).toContain('✖ ')
  const group: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'ToolGroup', requestId: 'g', props: { isActive: false, isExpanded: false, calls: [{ tool: 'Read', input: {}, isRunning: false, isErrored: false, isInterrupted: false }, { tool: 'Read', input: {}, isRunning: false, isErrored: false, isInterrupted: false }, { tool: 'Bash', input: {}, isRunning: false, isErrored: false, isInterrupted: false }] } })
  expect(JSON.stringify(await group.drawn())).toContain('2 lecturas · 1 comando')
})

test('la notificacion de escritorio lleva icono, colores del tema y escapa el proyecto', async () => {
  const c = { orange: '#ff7a1a', amber: '#f59e0b', lime: '#a3e635' }
  const pend = missionNotify('/m', 'a<b>&c', '2:31', 2, c)
  expect(pend.slice(0, 6)).toEqual(['notify-send', '-a', 'NERV', '-i', '/m/assets/mission-complete.png', 'MISSION COMPLETE'])
  expect(pend[6]).toContain('<b>a&lt;b&gt;&amp;c</b>')
  expect(pend[6]).toContain('<font color="#ff7a1a">⏱ 2:31</font>')
  expect(pend[6]).toContain('<font color="#f59e0b"><b>⚠ 2 sin verificar</b></font>')
  expect(missionNotify('/m', 'auno', '0:45', 0, c)[6]).toContain('<font color="#a3e635">✓ verificado</font>')
})

test('la ventana de MISSION COMPLETE se abre por el shell de Omarchy con el resumen en JSON', () => {
  const argv = missionWindow('eco', '4:12', 2)
  expect(argv.slice(0, 4)).toEqual(['omarchy-shell', 'shell', 'summon', 'gon.nerv-mission'])
  expect(JSON.parse(argv[4])).toEqual({ project: 'eco', took: '4:12', unverified: 2 })
})

test('sin foco en herdr la barra se duerme y al volver el foco despierta', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1' })
  mock.store(on)
  const clock = mock.clock(on)
  let focused = false
  const asked: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] !== 'herdr') return { value: { exitCode: 1, stdout: '', stderr: '' } }
    asked.push(e.argv)
    return { value: { exitCode: 0, stdout: JSON.stringify({ result: { pane: { pane_id: 'w1:p1', focused } } }), stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  expect((await state($)).away).toBe(false)
  await clock.advance(2000)
  expect(asked.some((a) => a.join(' ') === 'herdr pane get w1:p1')).toBe(true)
  expect((await state($)).away).toBe(true)
  focused = true
  await clock.advance(2000)
  expect((await state($)).away).toBe(false)
})

test('la cuenta de Cortex separa los workspaces', () => {
  const hint = cxEvent({ ts: '2026-10-09T10:52:35', kind: 'hint', workspace: 'personal', session: 's1', ids: [406, 3113, 7], titles: ['Mouse/cursor frizado en Hyprland con NVIDIA', 'Otra'] })
  const tally = cxTally([
    hint,
    cxEvent({ kind: 'context', workspace: 'wibond', ids: [1, 2] }),
    cxEvent({ kind: 'tool', tool: 'mcp__cortex__memoria_search', ids: [] }),
    cxEvent({ kind: 'tool', tool: 'memoria_update', ids: [5] }),
    cxEvent({ kind: 'nudge', workspace: 'wibond', tools: 30 }),
  ])
  expect(tally.personal).toEqual({ brought: 3, reads: 1, saves: 1, nudges: 0 })
  expect(tally.wibond).toEqual({ brought: 2, reads: 0, saves: 0, nudges: 1 })
})

test('CORTEX lee el registro de cortex-recall en tandas y no tira toasts', async ($, on) => {
  mock.env(on, { HOME: '/h', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  mock.store(on)
  const clock = mock.clock(on)
  const toasts: string[] = []
  on('ui.toast', async (_$: any, e: any) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  on('session.id', async () => ({ value: 's1' }))
  const line = (o: any) => JSON.stringify({ ts: '2026-10-09T10:50:00', workspace: 'personal', project: 'nerv', session: 's1', ...o })
  let size = 200
  let out = ['2026-10-09', `1\t${line({ kind: 'context', ids: [1, 2, 3], titles: ['a', 'b', 'c'] })}`, `2\t${line({ kind: 'tool', tool: 'memoria_search', ids: [], title: 'algo' })}`, '2']
  const awk: string[][] = []
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path !== '/x/events.jsonl') throw new Error('ENOENT')
    return { value: { kind: 'file', size, mtimeMs: size, isLink: false } }
  })
  on('fs.read', async () => ({ value: '' }))
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] !== 'sh' || e.argv.at(-1) !== '/x/events.jsonl') return { value: { exitCode: 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
    awk.push(e.argv.slice(3))
    return { value: { exitCode: 0, stdout: out.join('\n') + '\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  expect(awk[0]).toEqual(['sh', '1', '1', '/x/events.jsonl'])
  expect(toasts.filter((x) => x.includes('CORTEX'))).toEqual([])
  size = 500
  out = [
    '2026-10-09',
    `3\t${line({ ts: '2026-10-09T10:52:35', kind: 'hint', ids: [406, 3113], titles: ['Mouse/cursor frizado', 'Otra cosa'] })}`,
    `4\t${line({ ts: '2026-10-09T10:53:00', kind: 'tool', tool: 'memoria_save', session: 'otra', ids: [4001], title: 'De otra sesión' })}`,
    `5\t${line({ ts: '2026-10-09T10:54:00', kind: 'tool', tool: 'memoria_save', workspace: 'wibond', ids: [4002], title: 'Gotcha de Delta' })}`,
    `6\t{"ts": "2026-10-09T10:5`,
    '6',
  ]
  await clock.advance(3000)
  expect(awk.at(-1)).toEqual(['sh', '3', '0', '/x/events.jsonl'])
  expect(toasts.filter((x) => x.includes('CORTEX'))).toEqual([])
  size = 600
  out = ['2026-10-09', '6']
  await clock.advance(3000)
  expect(awk.at(-1)).toEqual(['sh', '6', '0', '/x/events.jsonl'])
  await $.command.run({ command: 'nerv', args: 'cortex' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('ACTIVIDAD · HOY')
  expect(drawn).toContain('WIBOND')
  expect(drawn).toContain('LO ÚLTIMO')
  expect(drawn).toContain('#4002')
  expect(drawn).toContain('Gotcha de Delta')
})

test('Cortex reconoce sus tools, las líneas del hook y las memorias de cada salida', () => {
  expect(cxTool('mcp__cortex__memoria_search')).toBe('memoria_search')
  expect(cxTool('mcp__cortex-wibond__memoria_get')).toBe('memoria_get')
  expect(cxTool('mcp__eco__search')).toBeUndefined()
  expect(cxPromptKey('que es\n  muonline ?')).toBe('que es muonline ?')
  const search = '🔎 Cortex · 2 resultados · "muonline"\n\n⚙️ #868 · config · gon · 2026-07-11 · kw\n   OlympusMU desplegado en hosting del cliente\n   Desplegué…\n\n📋 #3365 · session_summary · gon · 2026-10-08 · kw+sem .85\n   Contexto de la ultima compactacion (gon)'
  expect(cxHits(search)).toEqual([
    { id: 868, type: 'config', project: 'gon', workspace: '', title: 'OlympusMU desplegado en hosting del cliente' },
    { id: 3365, type: 'session_summary', project: 'gon', workspace: '', title: 'Contexto de la ultima compactacion (gon)' },
  ])
  expect(cxHits('🎯 Cortex · 1 caso parecido\n\n🐛 #4012 [wibond] · bug_fix · balance-investment-v2 · 2026-09-20 · kw+sem .88\n   CashIn duplicado por reintento')).toEqual([{ id: 4012, type: 'bug_fix', project: 'balance-investment-v2', workspace: 'wibond', title: 'CashIn duplicado por reintento' }])
  expect(cxHits([{ type: 'text', text: '⚙️ #868 · config · gon · 2026-07-11\ntitle: OlympusMU desplegado\nwhat: x' }])).toEqual([{ id: 868, type: 'config', project: 'gon', workspace: '', title: 'OlympusMU desplegado' }])
  expect(cxHits('⚡ Cortex · 2 hints\n💡 #925 Entrega de premios MU rota: web usa GremoryCase (0.39) · kw\n📋 #3365 [telecom] Contexto de la ultima compactacion (gon) (0.42) · kw+sem .86')).toEqual([
    { id: 925, type: 'discovery', project: '', workspace: '', title: 'Entrega de premios MU rota: web usa GremoryCase' },
    { id: 3365, type: 'session_summary', project: '', workspace: 'telecom', title: 'Contexto de la ultima compactacion (gon)' },
  ])
  const got = cxCalls([
    { tool: 'mcp__cortex__memoria_search', input: { query: 'muonline' }, output: search },
    { tool: 'mcp__cortex__memoria_search', input: { query: 'muonline' }, output: search },
    { tool: 'mcp__cortex__memoria_projects', input: {}, output: '📁 Cortex · 134 proyectos' },
    { tool: 'mcp__cortex__memoria_save', input: { title: 'Webhook WhatsApp', type: 'lesson', project: 'nerv' }, output: [{ type: 'text', text: '✅ Cortex saved #4107 · 🎓 lesson · nerv' }] },
    { tool: 'Read', input: { file_path: '/x' } },
  ])
  expect(got.verbs).toEqual(['buscó «muonline» ×2', 'listó proyectos', 'guardó en nerv'])
  expect(got.read.map((h) => h.id)).toEqual([868, 3365])
  expect(got.saved).toEqual([{ id: 4107, type: 'lesson', project: 'nerv', workspace: '', title: 'Webhook WhatsApp' }])
})

test('el chat dibuja la actividad de Cortex como tarjeta NERV', async ($, on) => {
  on('ui.render', { component: 'UserMessage' }, (_$: any, e: any) => _$.ui.resolve(e).Text({ children: [String(e.props.text)] }))
  mock.env(on, { HOME: '/h', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  mock.store(on)
  on('session.id', async () => ({ value: 's1' }))
  const line = (o: any) => JSON.stringify({ ts: '2026-10-09T11:40:00', workspace: 'personal', project: 'gon', session: 's1', ...o })
  const out = [
    '2026-10-09',
    `1\t${line({ kind: 'context', ids: [3365, 3983, 1, 2, 3, 4, 5], titles: ['Contexto de la ultima compactacion', 'DroidCam no llega a la PC', 'c', 'd', 'e', 'f', 'g'], types: ['session_summary', 'bug_fix'], projects: ['gon', 'gon'] })}`,
    `2\t${line({ ts: '2026-10-09T11:41:00', kind: 'hint', ids: [925, 4012], titles: ['Entrega de premios MU rota', 'CashIn duplicado'], types: ['discovery', 'bug_fix'], projects: ['sourceathenas', 'balance-investment-v2'], workspaces: ['', 'wibond'], prompt: 'que es muonline ?' })}`,
    '2',
  ]
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path !== '/x/events.jsonl') throw new Error('ENOENT')
    return { value: { kind: 'file', size: 300, mtimeMs: 300, isLink: false } }
  })
  on('fs.read', async () => ({ value: '' }))
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] !== 'sh' || e.argv.at(-1) !== '/x/events.jsonl') return { value: { exitCode: 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
    return { value: { exitCode: 0, stdout: out.join('\n') + '\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  let n = 0
  const mount = async (component: string, props: any) => JSON.stringify(await (await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component, requestId: `${component}-${++n}`, props })).drawn())
  const first = await mount('UserMessage', { text: 'que es\nmuonline ?', origin: 'user', isExpanded: false })
  expect(first).toContain('cargó 7 memorias de gon')
  expect(first).toContain('DroidCam no llega a la PC')
  expect(first).toContain('+ 2 más')
  expect(first).toContain('trajo 2 memorias para este pedido')
  expect(first).toContain('[wibond]')
  expect(first).toContain('Entrega de premios MU rota')
  expect(first).toContain('sourceathenas')
  expect(first).toContain('round')
  const second = await mount('UserMessage', { text: 'otra cosa', origin: 'user', isExpanded: false })
  expect(second).toContain('otra cosa')
  expect(second).not.toContain('CORTEX')
  const group = await mount('ToolGroup', {
    isActive: false,
    isExpanded: false,
    calls: [
      { tool_use_id: 't1', tool: 'ToolSearch', input: { query: 'select:mcp__cortex__memoria_search' }, isRunning: false, isErrored: false, isInterrupted: false },
      { tool_use_id: 't2', tool: 'mcp__cortex__memoria_search', input: { query: 'muonline' }, isRunning: false, isErrored: false, isInterrupted: false, output: [{ type: 'text', text: '⚙️ #868 · config · gon · 2026-07-11 · kw\n   OlympusMU desplegado' }] },
    ],
  })
  expect(group).toContain('1 tool cargada')
  expect(group).toContain('buscó «muonline»')
  expect(group).toContain('OlympusMU desplegado')
})

test('EN VIVO muestra GO LIVE, el chat y las dos cámaras, sin micrófono ni EFFORT, y sus botones lanzan los overlays', async ($, on) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  const launched: string[][] = []
  const clock = mock.clock(on)
  on('process.run', async (_$: any, e: any) => {
    const argv: string[] = e.argv
    if (argv[0] === 'setsid') launched.push(argv.slice(2))
    if (argv[0] === 'bash' && argv.includes('nerv-live'))
      return {
        value: {
          exitCode: 0,
          stderr: '',
          stdout: [
          'cam\ton\t1920\t1080\t30.000\t12.5',
          'ip\ton\t1024\t768\t29.97\t8',
          'ipstate\tcamera\tcafe\t1',
          'text\twww.cortexmem.com',
          'dc\t' + JSON.stringify({ ch: 'general', g: 'NERV HQ', n: 12, m: [{ name: 'gon', self: true, speaking: true, mute: false, deaf: false, streaming: true }, { name: 'rei', self: false, speaking: false, mute: true, deaf: false, streaming: false }], live: true, vc: 9, v: ['asuka', 'shinji'] }),
          'discord\t1',
          'ipapi\t"iPhone de Gon"\t{"level":87,"charging":true}\t{"active":1,"cameras":["Wide","Ultrawide"]}',
          ].join('\n'),
        },
      }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/r/nerv-discord.json' ? JSON.stringify({ chat: { ch: '1', m: [{ a: 'asuka', t: 'hola desde el canal', ts: 1, self: false }, { a: 'gon', t: 'buenas', ts: 2, self: true }] } }) : '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 200, contentRows: 200 } } })
  const drawn = JSON.stringify(await m.drawn())
  for (const x of ['EN VIVO', 'STREAMCAM · en vivo', '30 fps', 'cpu 13%', 'IPHONE · tapado (cafe)', 'Ultrawide', '87%', 'GO LIVE · 9 mirándote', 'asuka, shinji +7 más', 'CHAT DEL CANAL', 'hola desde el canal', 'buenas']) expect(drawn).toContain(x)
  for (const x of ['gon (vos)', 'rei', 'mudo', 'en el canal', 'NERV HQ', 'DISCORD', 'g0n-img', 'SILENCIADO', 'AL AIRE', 'live-mic', 'effort-foot', 'EFFORT']) expect(drawn).not.toContain(x)
  expect(drawn.indexOf('GO LIVE')).toBeLessThan(drawn.indexOf('CHAT DEL CANAL'))
  expect(drawn.indexOf('CHAT DEL CANAL')).toBeLessThan(drawn.indexOf('STREAMCAM'))
  expect(drawn.indexOf('hola desde el canal')).toBeLessThan(drawn.indexOf('buenas'))
  await m.press({ key: 'live-cam-tg' })
  await m.press({ key: 'live-ip-priv' })
  await clock.advance(2000)
  expect(launched).toContainEqual(['/h/.local/bin/camoverlay'])
  expect(launched).toContainEqual(['/h/.local/bin/iphonecam', '--scene', 'cafe'])
})

test('EN VIVO entiende la batería y el lente que manda DroidCam en varias formas', () => {
  expect(liveBattery('{"level":87,"charging":true}')).toEqual({ bat: 87, charging: true })
  expect(liveBattery('{"battery":0.42}')).toEqual({ bat: 42, charging: false })
  expect(liveBattery('basura')).toEqual({ bat: -1, charging: false })
  expect(liveLens('{"active":1,"cameras":[{"name":"Wide"},{"name":"Ultrawide"}]}')).toBe('Ultrawide')
  expect(liveLens('{"active":3}')).toBe('lente 3')
  expect(liveLens('')).toBe('')
})

test('YOUTUBE: el + sin nada sonando pone sólo ese tema, una vez, con un solo reproductor', async ($, on) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  const clock = mock.clock(on)
  const launched: string[][] = []
  const sent: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const argv: string[] = e.argv
    if (argv[0] === 'setsid') launched.push(argv.slice(2))
    if (argv[0] === 'socat') sent.push(String(e.stdin || ''))
    if (argv[0] === 'yt-dlp' && argv.includes('--flat-playlist'))
      return { value: { exitCode: 0, stderr: '', stdout: JSON.stringify({ entries: ['aaaaaaa', 'bbbbbbb', 'ccccccc'].map((id) => ({ id, title: 'tema ' + id, duration: 60 })) }) } }
    if (argv[0] === 'yt-dlp' && argv.includes('-g')) return { value: { exitCode: 0, stderr: '', stdout: 'https://direct/' + argv[argv.length - 1].slice(-7) + '\n' } }
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'yt algo' })
  await clock.advance(500)
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.drawn()
  await m.press({ key: 'yt-add-bbbbbbb' })
  await m.press({ key: 'yt-add-bbbbbbb' })
  await clock.advance(20000)
  const players = launched.filter((a) => a[0] === 'mpv')
  expect(players.length).toBe(1)
  expect(players[0]).toContain('https://direct/bbbbbbb')
  expect(launched.some((a) => a.includes('nerv-yt-fill'))).toBe(false)
  expect(sent.join('').match(/loadfile/g) || []).toHaveLength(0)
})

test('la chinche fija la pestaña, una sesión nueva arranca ahí y tocarla de nuevo la suelta', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const files: Record<string, string> = {}
  on('fs.write', async (_$: any, e: any) => {
    files[e.path] = e.text
    return { value: undefined }
  })
  on('fs.rename', async (_$: any, e: any) => ((files[e.to] = files[e.from]!), delete files[e.from], { value: undefined }))
  on('fs.read', async (_$: any, e: any) => ({ value: files[e.path] ?? '' }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'tab-live' })
  await m.press({ key: 'tab-pin' })
  expect(JSON.parse(files['/h/.local/state/nerv/prefs.json']).pinned).toBe('live')
  expect(JSON.stringify(await m.drawn())).toContain('📌 fijada')
  await m.press({ key: 'tab-magi' })
  expect(JSON.stringify(await m.drawn())).toContain('📌 fijar')
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  expect(JSON.stringify(await m.drawn())).toContain('◆ EN VIVO')
  await m.press({ key: 'tab-pin' })
  expect(JSON.parse(files['/h/.local/state/nerv/prefs.json']).pinned).toBeNull()
})

test('si otra sesión fija una pestaña, la barra abierta salta a esa pestaña', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const clock = mock.clock(on)
  const files: Record<string, string> = {}
  let stamp = 1
  on('fs.write', async (_$: any, e: any) => {
    files[e.path] = e.text
    stamp++
    return { value: undefined }
  })
  on('fs.rename', async (_$: any, e: any) => ((files[e.to] = files[e.from]!), delete files[e.from], { value: undefined }))
  on('fs.read', async (_$: any, e: any) => ({ value: files[e.path] ?? '' }))
  on('fs.stat', async (_$: any, e: any) => {
    if (!(e.path in files)) throw new Error('ENOENT')
    return { value: { kind: 'file', size: files[e.path].length, mtimeMs: stamp, isLink: false } }
  })
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'tab-forge' })
  expect(JSON.stringify(await m.drawn())).toContain('◆ FORGE')
  files['/h/.local/state/nerv/prefs.json'] = JSON.stringify({ pinned: 'live' })
  stamp++
  await clock.advance(1500)
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('◆ EN VIVO')
  expect(drawn).toContain('📌 fijada')
  await m.press({ key: 'tab-magi' })
  await clock.advance(1500)
  expect(JSON.stringify(await m.drawn())).toContain('◆ MAGI')
})

test('en la terminal angosta del celu la barra junta encabezado, pestañas y effort en una fila cada uno', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, bodyColumns: 40, placement: 'inline', scroll: { offset: 0, bodyRows: 17, contentRows: 40 } } })
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('tabrow-narrow')
  expect(drawn).toContain('◆ EN VIVO')
  expect(drawn).not.toContain('ネルフ')
  expect(drawn).not.toContain('メ·')
  await m.press({ key: 'tab-yt' })
  expect(JSON.stringify(await m.drawn())).toContain('◆ YOUTUBE')
})

test('la tarjeta de Discord dice falta Vencord sin el archivo y entiende el canal vacío', () => {
  expect(liveDc('')).toBeUndefined()
  expect(liveDc('{"ch":"x"')).toBeUndefined()
  expect(liveDc('{"ch":null,"n":0,"m":[],"live":null,"vc":null,"v":[]}')).toBeNull()
  const d = liveDc('{"ch":"general","g":"g","n":3,"m":[{"name":"a","speaking":true}],"live":false,"vc":0,"v":[]}')!
  expect(d.n).toBe(3)
  expect(d.m[0]).toEqual({ name: 'a', self: false, speaking: true, mute: false, deaf: false, streaming: false })
  expect(d.live).toBe(false)
})

test('EN VIVO sin nerv-discord.json no muestra nada de Discord, sólo las cámaras', async ($, on) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] === 'bash' && e.argv.includes('nerv-live')) return { value: { exitCode: 0, stderr: '', stdout: 'dc\t\ncam\toff\nip\toff\ndiscord\t1\n' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  for (const x of ['STREAMCAM', 'IPHONE']) expect(drawn).toContain(x)
  for (const x of ['falta Vencord', 'DISCORD', 'live-dc', 'CHAT DEL CANAL']) expect(drawn).not.toContain(x)
})

test('el cartel g0n se dibuja arriba de NERV con el cuadro del tema, también en la terminal angosta', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toMatch(/assets\/g0n\/eva01\/\d\d\.png/)
  expect(drawn.indexOf('g0n-img')).toBeLessThan(drawn.indexOf(' NERV '))
  await m.unmount()
  const n: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, bodyColumns: 40, placement: 'inline', scroll: { offset: 0, bodyRows: 17, contentRows: 40 } } })
  expect(JSON.stringify(await n.drawn())).toContain('g0n-img')
})

test('MODELOS: el prefijo del id del CPAM se separa del nombre', () => {
  expect(mdlSplit('nan/qwen3.8-flash')).toEqual({ prefix: 'nan', name: 'qwen3.8-flash' })
  expect(mdlSplit('ag3/gemini-3-flash')).toEqual({ prefix: 'ag3', name: 'gemini-3-flash' })
  expect(mdlSplit('claude-opus-5-5')).toEqual({ prefix: '', name: 'claude-opus-5-5' })
})

test('MODELOS: agrupa por prefijo con etiqueta legible, NaN primero y Wibond al final', () => {
  const ids = ['wibond/claude-opus-5-5', 'claude-sonnet-5', 'gpt-6-sol', 'ag2/gemini-3-flash', 'ag/gemini-3-flash', 'ag10/x', 'nan/gemma4', 'nan/deepseek-v4-flash', 'glm-5.2', 'codex-auto-review']
  const g = mdlGroups(ids, { ag: 'gonn.nicolas@gmail.com', ag2: 'gnicolasrocca@gmail.com' })
  expect(g.map((x) => x.label)).toEqual(['NaN', 'Claude', 'Codex/GPT', 'GLM', 'Google ag · gonn.nicolas', 'Google ag2 · gnicolasrocca', 'Google ag10', 'Wibond (trabajo)'])
  expect(g[0]!.models).toEqual(['nan/deepseek-v4-flash', 'nan/gemma4'])
  expect(g.find((x) => x.key === 'gpt')!.models).toEqual(['codex-auto-review', 'gpt-6-sol'])
})

test('MODELOS: las claves de la API de Gemini salen con nombre claro (paga y gratis)', () => {
  const g = mdlGroups(['gemini-pago/gemini-4-neon', 'gapi/gemini-3.5-flash-lite'])
  expect(g.map((x) => x.label).sort()).toEqual(['Gemini API (gratis)', 'Gemini API (paga)'])
  expect(mdlFilter(g, 'paga').flatMap((x) => x.models)).toEqual(['gemini-pago/gemini-4-neon'])
})

test('MODELOS: el filtro busca en id y etiqueta y marca los rotos conocidos', () => {
  const g = mdlGroups(['nan/gemma4', 'nan/qwen3.6', 'ag3/claude-sonnet-4-6', 'claude-opus-5-5'], { ag3: 'gonzalonicolas.dev@gmail.com' })
  expect(mdlFilter(g, 'sonnet').map((x) => x.key)).toEqual(['ag3'])
  expect(mdlFilter(g, 'gonzalonicolas').flatMap((x) => x.models)).toEqual(['ag3/claude-sonnet-4-6'])
  expect(mdlFilter(g, '').length).toBe(g.length)
  expect(mdlDim('nan/qwen3.6')).toBe('timeout')
  expect(mdlDim('gpt-image-2')).toBe('no chat')
  expect(mdlDim('nan/qwen3.8-flash')).toBe('')
  expect(mdlDim('refuseless/glm-5.3-flash-abliterated')).toBe('503')
  expect(mdlGroups(['refuseless/glm-5.3-abliterated'])[0]!.label).toBe('Refuseless (abliterated)')
})

test('MODELOS: MásIA (clave de trabajo) va con las cuentas de trabajo, justo antes de Wibond', () => {
  const g = mdlGroups(['wibond/claude-opus-5-5', 'masia/claude-opus-5.5', 'masia/gemini-4-neon', 'ds/deepseek-flash'])
  expect(g.map((x) => x.label)).toEqual(['DeepSeek (API oficial)', 'MásIA (trabajo)', 'Wibond (trabajo)'])
  expect(g[1]!.models).toEqual(['masia/claude-opus-5.5', 'masia/gemini-4-neon'])
})

test('MODELOS: la cuota de MásIA sale de la cache de la barra de cuotas', () => {
  const cache = { claude: { at: 1, rows: [['Semana', 58, null]] }, másia: { at: 2, rows: [['Saldo 37.50/50.00', 25, '2026-12-01T12:00:00+00:00']] } }
  expect(masiaQuota(cache)).toEqual({ left: 37.5, top: 50, pct: 25, reset: '1/12' })
  expect(masiaQuota({ másia: { rows: [['Saldo 0.00/50.00', 140, null]] } })).toEqual({ left: 0, top: 50, pct: 100, reset: '' })
  expect(masiaQuota({ deepseek: { rows: [['Saldo 41.83', 57, null]] } })).toBeUndefined()
  expect(masiaQuota(undefined)).toBeUndefined()
})

test('MODELOS: el relanzado reanuda en fork por el CPAM sin la key, o vuelve a Anthropic', () => {
  const sid = '0b7c1d2e-1111-2222-3333-444455556666'
  const cpam = mdlLaunchCmd({ id: 'nan/qwen3.8-flash', sid, keyHelper: '/h/.local/bin/claude-go-key' })
  expect(cpam).toContain('ANTHROPIC_BASE_URL=http://127.0.0.1:8317')
  expect(cpam).toContain(`--resume ${sid} --fork-session --model nan/qwen3.8-flash`)
  expect(cpam).toContain('"apiKeyHelper":"/h/.local/bin/claude-go-key"')
  const back = mdlLaunchCmd({ sid, keyHelper: '/h/k', configDir: '/h/.claude-secundaria' })
  expect(back).toContain('env -u ANTHROPIC_BASE_URL')
  expect(back).toContain('CLAUDE_CONFIG_DIR=/h/.claude-secundaria')
  expect(back).not.toContain('--model')
  expect(mdlLaunchCmd({ id: 'x; rm -rf ~', sid, keyHelper: '/h/k' })).toBe('')
  // Conversación sin transcript todavía: sesión nueva con el modelo, sin --resume.
  const fresh = mdlLaunchCmd({ id: 'nan/deepseek-v4-flash', keyHelper: '/h/k' })
  expect(fresh).not.toContain('--resume')
  expect(fresh).toContain('--model nan/deepseek-v4-flash')
  expect(mdlLaunchCmd({ id: 'nan/deepseek-v4-flash', keyHelper: '/h/k', ctx: 1048576 })).toContain('CLAUDE_CODE_MAX_CONTEXT_TOKENS=1048576 ANTHROPIC_BASE_URL=')
  const yaml = 'openai-compatibility:\n  - name: "nan"\n    prefix: "nan"\n    api-key-entries:\n      - api-key: "sk-x"\n    models:\n      - { name: "deepseek-v4-flash", alias: "deepseek-v4-flash", max-context-length: 1048576 }\n      - { name: "gemma4", alias: "gemma4", max-context-length: 262144 }\n'
  expect(cpamContexts(yaml)).toEqual({ 'nan/deepseek-v4-flash': 1048576, 'nan/gemma4': 262144 })
  expect(transcriptPath('/home/gonza/.claude', '/home/gonza/projects/my.app', sid)).toBe(`/home/gonza/.claude/projects/-home-gonza-projects-my-app/${sid}.jsonl`)
})

test('MODELOS: la pestaña lista los grupos y elegir wibond avisa que es la cuenta de trabajo', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('process.run', async (_$: any, e: any) =>
    e.argv[0] === 'sh' && e.argv[2].includes('/v1/models')
      ? { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }, { id: 'wibond/claude-opus-5-5' }, { id: 'claude-sonnet-5' }] }), stderr: '' } }
      : { value: { exitCode: 1, stdout: '', stderr: '' } },
  )
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  let text = JSON.stringify(await m.drawn())
  expect(text).toContain('◆ MODELOS')
  expect(text).toContain('Wibond (trabajo)')
  expect(text).toContain('qwen3.8-flash')
  await m.press({ key: 'mdl-wibond/claude-opus-5-5' })
  text = JSON.stringify(await m.drawn())
  expect(text).toContain('cuenta de TRABAJO')
  expect(text).toContain('cambiar acá')
  expect(text).toContain('en tab nueva')
  // Las acciones quedan dentro del grupo del modelo elegido (el último), no arriba de todo.
  expect(text.indexOf('"mdl-swap"')).toBeGreaterThan(text.indexOf('Wibond (trabajo)'))
  expect(text.indexOf('"mdl-swap"')).toBeGreaterThan(text.indexOf('qwen3.8-flash'))
  // Tocar de nuevo el elegido lo suelta.
  await m.press({ key: 'mdl-wibond/claude-opus-5-5' })
  expect(JSON.stringify(await m.drawn())).not.toContain('"mdl-swap"')
})

test('MODELOS: el grupo MásIA muestra la cuota de la clave y avisa que es de trabajo', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('process.run', async (_$: any, e: any) => {
    const cmd = e.argv[0] === 'sh' ? String(e.argv[2]) : ''
    if (cmd.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'masia/claude-opus-5.5' }, { id: 'claude-sonnet-5' }] }), stderr: '' } }
    if (cmd.includes('waybar-ai-usage-cache.json')) return { value: { exitCode: 0, stdout: JSON.stringify({ másia: { at: 1, rows: [['Saldo 37.50/50.00', 25, '2026-12-01T12:00:00+00:00']] } }), stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  let text = JSON.stringify(await m.drawn())
  expect(text).toContain('MásIA (trabajo)')
  expect(text).toContain('US$ 37.50 de 50')
  expect(text).toContain('se reinicia el 1/12')
  await m.press({ key: 'mdl-masia/claude-opus-5.5' })
  text = JSON.stringify(await m.drawn())
  expect(text).toContain('clave de TRABAJO: tope')
})

test('MODELOS: elegir un modelo muestra sus acciones justo debajo de su grupo, antes del siguiente', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('process.run', async (_$: any, e: any) =>
    e.argv[0] === 'sh' && e.argv[2].includes('/v1/models')
      ? { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }, { id: 'ds/deepseek-v4-pro' }, { id: 'claude-sonnet-5' }, { id: 'ag3/gemini-3.8-flash' }] }), stderr: '' } }
      : { value: { exitCode: 1, stdout: '', stderr: '' } },
  )
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.drawn()
  await m.press({ key: 'mdl-claude-sonnet-5' })
  const text = JSON.stringify(await m.drawn())
  expect(text).not.toContain('"mdl-pick"')
  const act = text.indexOf('"mdl-swap"')
  expect(act).toBeGreaterThan(text.indexOf('claude-sonnet-5'))
  expect(act).toBeLessThan(text.indexOf('Google ag3'))
  expect(text).toContain('DeepSeek (API oficial)')
})

test('MODELOS: "cambiar acá" cierra este Claude y un ayudante retoma la misma conversación en el pane', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  let screen = 'algo\n❯\xa0Try "fix typecheck errors"      │ NERV\n'
  const spawned: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: screen, stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude', '--permission-mode', 'bypassPermissions', '--resume', 'viejo', '--model', 'opus'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.drawn()
  // Con texto escrito en el prompt no cierra nada y lo avisa ahí mismo.
  screen = 'algo\n❯\xa0un pedido a medio escribir   │ NERV\n'
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  for (let i = 0; i < 30 && !JSON.stringify(await m.drawn()).includes('texto en el prompt'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(JSON.stringify(await m.drawn())).toContain('texto en el prompt')
  expect(exits).toEqual([])
  screen = 'algo\n❯\xa0Try "fix typecheck errors"      │ NERV\n'
  await m.press({ key: 'mdl-swap' })
  for (let i = 0; i < 50 && !exits.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(exits).toEqual([1])
  expect(spawned.length).toBe(1)
  const [, , , , pane, cmd] = spawned[0]!
  expect(pane).toBe('w1:p1')
  expect(cmd).toContain('--resume s1 --model nan/qwen3.8-flash')
  expect(cmd).not.toContain('--fork-session')
  expect(cmd).toContain("'--permission-mode' 'bypassPermissions'")
  expect(cmd).not.toContain('viejo')
})

test('MODELOS: "cambiar acá" también anda en la Herdr app (sin HERDR_PANE_ID, con hc)', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't3h' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  const spawned: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'hc' && a[1] === 'read' && a[2] === 't3h') return { value: { exitCode: 0, stdout: 'algo\n❯\xa0\n', stderr: '' } }
    if (a[0] === 'hc' && a[1] === 'get' && a[2] === 't3h')
      return { value: { exitCode: 0, stdout: JSON.stringify({ address: 't3h', labels: {}, foreground: { name: 'claude', argv: ['/x/claude', '--permission-mode', 'bypassPermissions', '--resume', 'viejo', '--model', 'fable'] } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.drawn()
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  for (let i = 0; i < 50 && !exits.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(JSON.stringify(await m.drawn())).not.toContain('sólo se puede dentro de herdr')
  expect(exits).toEqual([1])
  expect(spawned.length).toBe(1)
  const [, , , py, term, cmd, via] = spawned[0]!
  expect(term).toBe('t3h')
  expect(via).toBe('hc')
  // El ayudante espera la shell y tipea con hc (en la app no hay `herdr pane`).
  expect(py).toContain("['hc','get',pane,'--json']")
  expect(py).toContain("['hc','send',pane,cmd]")
  expect(cmd).toContain('--resume s1 --model nan/qwen3.8-flash')
  expect(cmd).toContain("'--permission-mode' 'bypassPermissions'")
  expect(cmd).not.toContain('viejo')
})

test('MAGI: cambiar de cuenta retoma la misma conversación en el mismo pane aunque la carpeta haya cambiado', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.model', async () => ({ value: 'gon/claude-opus-5-5' }))
  // Arrancó en /h (el transcript está en projects/-h/s1.jsonl) y ahora trabaja en /h/proj.
  on('session.cwd', async () => ({ value: '/h/proj' }))
  const spawned: string[][] = []
  const lookups: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: '❯\xa0Try "x"   │ NERV\n', stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude', '--permission-mode', 'bypassPermissions'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) {
      lookups.push(a)
      const found = a.join(' ').includes('/h/.claude') && a.includes('s1') && !a.join(' ').includes('-h-proj')
      return { value: { exitCode: found ? 0 : 1, stdout: '', stderr: '' } }
    }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/h/proj', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  for (let i = 0; i < 50 && !JSON.stringify(await m.drawn()).includes('"acct-menu"'); i++) await new Promise((r) => setTimeout(r, 10))
  await m.press({ key: 'acct-menu' })
  expect(await m.find({ key: 'acct-go-priv8' })).toBeUndefined()
  await m.press({ key: 'acct-go-personal' })
  for (let i = 0; i < 50 && !exits.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(lookups.length).toBeGreaterThan(0)
  expect(exits).toEqual([1])
  expect(spawned.length).toBe(1)
  const [, , , , pane, cmd] = spawned[0]!
  expect(pane).toBe('w1:p1')
  expect(cmd).toContain('-u ANTHROPIC_BASE_URL')
  expect(cmd).toContain('--resume s1')
  expect(cmd).not.toContain('--fork-session')
  expect(cmd).toContain("'--permission-mode' 'bypassPermissions'")
})

test('MODELOS: flags que se repiten al reabrir y prompt vacío leído de la pantalla', () => {
  expect(keepFlags(['claude', '--plugin-dir', '/a b', '--resume', 'x', '--fork-session', '--model', 'opus', '--settings', '{}', '-c', "--append-system-prompt=it's"])).toBe("'--plugin-dir' '/a b' '--append-system-prompt=it\\'s'")
  expect(promptDraft('x\n❯\xa0Try "fix typecheck errors"   │ NERV\n')).toBe('')
  expect(promptDraft('x\n❯\xa0\n')).toBe('')
  expect(promptDraft('❯ hola mundo      │ ◇ NERV')).toBe('hola mundo')
  expect(promptDraft('sin prompt a la vista')).toBe('?')
  const sid = '0b7c1d2e-1111-2222-3333-444455556666'
  const here = mdlLaunchCmd({ id: 'nan/qwen3.8-flash', sid, keyHelper: '/h/k', fork: false, extra: "'--permission-mode' 'bypassPermissions'" })
  expect(here).toContain(`'--permission-mode' 'bypassPermissions' --resume ${sid} --model nan/qwen3.8-flash`)
  expect(here).not.toContain('--fork-session')
  expect(mdlLaunchCmd({ sid, keyHelper: '/h/k', fork: false })).toContain('-u CLAUDE_CODE_MAX_CONTEXT_TOKENS')
  expect(mdlGroups(['ds/deepseek-v4-pro', 'nan/deepseek-v4-flash']).map((g) => g.label)).toEqual(['NaN', 'DeepSeek (API oficial)'])
})

// En reposo `$.command.run({command:'model'})` se rechaza ("the session was stopped and nobody has
// sent in"): "usar acá" manda /model al prompt del pane (con hc en la Herdr app). Se manda DESACOPLADO
// (setsid -f): tipeándolo desde el hook, `hc send` espera al loop de Claude —que corre el hook— y se
// cuelga aunque el /model igual se entregue (de ahí el falso "no pude mandar"). Un loop diferido lee
// el modelo para confirmar y devuelve el default que /model guarda (un id del CPAM ahí rompe las
// sesiones directas a Anthropic).
test('MODELOS: por el CPAM "usar acá" manda /model al prompt desacoplado (hc) y devuelve el default', async ($, on) => {
  mock.env(on, { HOME: '/h', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317', HC_TERMINAL_ID: 't3h' })
  mock.store(on)
  let settings = JSON.stringify({ effortLevel: 'high' }, null, 2) + '\n'
  let modelNow = 'gon/claude-opus-5-5'
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.claude/settings.json' ? settings : '' }))
  on('fs.write', async (_$: any, e: any) => {
    if (e.path === '/h/.claude/settings.json') settings = e.text
    return { value: undefined }
  })
  on('session.model', async () => ({ value: modelNow }))
  const sent: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && String(a[2]).startsWith('setsid')) {
      // El /model va como $0 del setsid; /model cambia el modelo vivo y lo guarda como default.
      sent.push(String(a[3]))
      modelNow = 'nan/qwen3.8-flash'
      settings = JSON.stringify({ ...JSON.parse(settings), model: 'nan/qwen3.8-flash' }, null, 2) + '\n'
      return { value: { exitCode: 0, stdout: '', stderr: '' } }
    }
    if (a[0] === 'sh') return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'hc' && a[1] === 'read') return { value: { exitCode: 0, stdout: 'algo\n❯\xa0\n', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  const asked: string[] = []
  on('command.run', { command: 'model' }, async (_$: any, e: any) => (asked.push(e.args), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  expect(JSON.stringify(await m.drawn())).toContain('CPAM 8317')
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 120 && !JSON.stringify(await m.drawn()).includes('✓'); i++) await new Promise((r) => setTimeout(r, 10))
  // Nunca pasa por $.command.run: lo tipea en el prompt, con --force y desacoplado.
  expect(asked).toEqual([])
  expect(sent).toEqual(["hc send --force 't3h' '/model nan/qwen3.8-flash'"])
  // El default vuelve a lo que había (sin model), el effort queda.
  expect(JSON.parse(settings).model).toBeUndefined()
  expect(JSON.parse(settings).effortLevel).toBe('high')
})

test('MODELOS: "usar acá" por el CPAM no pisa un borrador escrito en el prompt', async ($, on) => {
  mock.env(on, { HOME: '/h', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317', HC_TERMINAL_ID: 't3h' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  const sent: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && String(a[2]).startsWith('setsid')) return (sent.push(String(a[3])), { value: { exitCode: 0, stdout: '', stderr: '' } })
    if (a[0] === 'sh') return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'hc' && a[1] === 'read') return { value: { exitCode: 0, stdout: 'algo\n❯\xa0un pedido a medio escribir\n', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.drawn()
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 50 && !JSON.stringify(await m.drawn()).includes('texto en el prompt'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(JSON.stringify(await m.drawn())).toContain('texto en el prompt')
  expect(sent).toEqual([])
})

test('CUENTA: personal directo, gon (o priv8) por el CPAM, y Wibond u otro prefijo sin menú', () => {
  const h = '/h'
  expect(acctFor({ configDir: '', home: h, cpam: false, model: 'claude-opus-5-5' })).toBe('personal')
  expect(acctFor({ configDir: '/h/.claude', home: h, cpam: true, model: 'gon/claude-opus-5-5' })).toBe('gon')
  expect(acctFor({ configDir: '', home: h, cpam: true, model: 'priv8/claude-opus-5-5' })).toBe('priv8')
  expect(acctFor({ configDir: '', home: h, cpam: true, model: 'ag/claude-opus-5-5' })).toBe('')
  expect(acctFor({ configDir: '', home: h, cpam: true, model: 'ds/deepseek-v4-pro' })).toBe('')
  expect(acctFor({ configDir: '/h/.claude-wibond', home: h, cpam: false, model: 'claude-opus-5-5' })).toBe('')
  expect(acctFor({ configDir: '/h/.claude-wibond', home: h, cpam: true, model: 'gon/claude-opus-5-5' })).toBe('')
})

test('CUENTA: gon usa el mismo Claude si lo tiene, si no el mismo tipo, si no el opus más nuevo', () => {
  const ids = ['ag/claude-opus-5-5', 'gon/claude-opus-4-7', 'gon/claude-opus-5-5', 'gon/claude-sonnet-4-6', 'gon/claude-sonnet-5', 'priv8/claude-haiku-4-5']
  expect(cpamPick(ids, 'gon', 'claude-opus-5-5')).toBe('gon/claude-opus-5-5')
  expect(cpamPick(ids, 'gon', 'claude-opus-4-7[1m]')).toBe('gon/claude-opus-4-7')
  expect(cpamPick(ids, 'gon', 'sonnet')).toBe('gon/claude-sonnet-5')
  expect(cpamPick(ids, 'gon', 'claude-haiku-4-5')).toBe('gon/claude-opus-5-5')
  expect(cpamPick(ids, 'gon', '')).toBe('gon/claude-opus-5-5')
  expect(cpamPick(['ag/claude-opus-5-5', 'nan/qwen3.6'], 'gon', 'claude-opus-5-5')).toBe('')
  // Desde priv8/ se pasa a gon/ con el mismo modelo, sin arrastrar el prefijo viejo.
  expect(cpamPick(ids, 'gon', 'priv8/claude-sonnet-4-6')).toBe('gon/claude-sonnet-4-6')
})

test('CUENTA: el menú ofrece personal y gon; priv8 (pausada) sólo si el CPAM expone priv8/', () => {
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id)
  const sinPriv8 = ['gon/claude-opus-5-5', 'wibond/claude-opus-5-5', 'ds/deepseek-v4-pro']
  expect(ids(acctOptions('personal', sinPriv8))).toEqual(['gon'])
  expect(ids(acctOptions('gon', sinPriv8))).toEqual(['personal'])
  expect(ids(acctOptions('personal', []))).toEqual(['gon'])
  expect(ids(acctOptions('personal', [...sinPriv8, 'priv8/claude-opus-5-5']))).toEqual(['gon', 'priv8'])
  expect(ids(acctOptions('priv8', [...sinPriv8, 'priv8/claude-opus-5-5']))).toEqual(['personal', 'gon'])
  // Una sesión que quedó en priv8/ con la cuenta pausada igual puede volver a personal o a gon.
  expect(ids(acctOptions('priv8', sinPriv8))).toEqual(['personal', 'gon'])
})

// Sesión personal (directo a Anthropic, sin ANTHROPIC_BASE_URL) dentro de herdr, con el CPAM
// exponiendo `cpamIds`. Devuelve los ayudantes lanzados (el comando con el que se reabre).
const personalEnHerdr = async ($: any, on: any, cpamIds: string[]) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.model', async () => ({ value: 'claude-sonnet-5-5' }))
  on('session.cwd', async () => ({ value: '/h/proj' }))
  const spawned: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: cpamIds.map((id) => ({ id })) }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'process-info') return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude'] }] } } }), stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a[5]!)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('command.run', { command: 'exit' }, async () => ({ text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/h/proj', surface: null, isInteractive: false })
  return spawned
}

test('CUENTA: /nerv cuenta gon retoma con gon/<el mismo Claude>, nunca con priv8/ aunque el CPAM la exponga', async ($, on) => {
  const spawned = await personalEnHerdr($, on, ['gon/claude-opus-5-5', 'gon/claude-sonnet-5-5', 'priv8/claude-sonnet-5-5'])
  await $.command.run({ command: 'nerv', args: 'cuenta gon' })
  expect(spawned.length).toBe(1)
  expect(spawned[0]).toContain('ANTHROPIC_BASE_URL=http://127.0.0.1:8317')
  expect(spawned[0]).toContain('--model gon/claude-sonnet-5-5')
  expect(spawned[0]).not.toContain('priv8')
})

test('CUENTA: /nerv cuenta sólo acepta las cuentas ofrecidas y el aviso nombra el prefijo pedido', async ($, on) => {
  // El CPAM no expone gon/ ni priv8/ (pausada).
  const spawned = await personalEnHerdr($, on, ['nan/qwen3.8-flash'])
  for (const id of ['priv8', 'wibond', 'personal', '']) {
    const r: any = await $.command.run({ command: 'nerv', args: `cuenta ${id}`.trim() })
    expect(r.text).toBe('uso: /nerv cuenta <gon> · ahora: personal')
  }
  const r: any = await $.command.run({ command: 'nerv', args: 'cuenta gon' })
  expect(r.text).toBe('NERV: el CPAM no expone gon/ — falta el prefix')
  expect(spawned).toEqual([])
})

test('CUENTA: el menú de la banda ofrece gon sin priv8 pausada, y tocarlo retoma con gon/', async ($, on) => {
  const spawned = await personalEnHerdr($, on, ['gon/claude-opus-5-5', 'gon/claude-sonnet-5-5'])
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'AbovePrompt', requestId: 'nerv', props: { hasSurvey: false } })
  await m.press({ key: 'band-acct' })
  expect(await m.find({ key: 'band-go-gon' })).toBeDefined()
  expect(await m.find({ key: 'band-go-priv8' })).toBeUndefined()
  expect(await m.find({ key: 'band-go-personal' })).toBeUndefined()
  await m.press({ key: 'band-go-gon' })
  for (let i = 0; i < 50 && !spawned.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(spawned.length).toBe(1)
  expect(spawned[0]).toContain('--model gon/claude-sonnet-5-5')
})

test('CPAM: la firma cambia al sumar un prefix o tocar el config.yaml, no por el orden de los archivos', () => {
  const a: { name: string; prefix?: string }[] = [{ name: 'claude-a.json', prefix: 'ag' }, { name: 'claude-b.json' }]
  const conf = { mtimeMs: 1, size: 10 }
  expect(cpamSig(a, conf)).toBe(cpamSig([...a].reverse(), conf))
  expect(cpamSig([a[0]!, { name: 'claude-b.json', prefix: 'gon' }], conf)).not.toBe(cpamSig(a, conf))
  expect(cpamSig(a, { mtimeMs: 2, size: 10 })).not.toBe(cpamSig(a, conf))
  expect(cpamSig(a)).toBe('claude-a.json=ag,claude-b.json=|0:0')
})

test('línea bajo el prompt: la cuenta sale del prefijo del modelo por el CPAM y del config dir directo', () => {
  const emails = { ag3: 'gon.ag3@example.com', wibond: 'x@wibond.test' }
  const base = { cpam: true, configDir: '', home: '/h', emails }
  expect(acctBadge({ ...base, model: 'ag3/claude-opus-5-5' })).toEqual({ who: 'ag3·gon.ag3', tag: 'CPAM', warn: false })
  expect(acctBadge({ ...base, model: 'wibond/claude-sonnet-4-6' })).toEqual({ who: 'wibond·x', tag: 'CPAM', warn: true })
  expect(acctBadge({ ...base, model: 'nan/glm-5' }).who).toBe('nan')
  expect(acctBadge({ ...base, model: 'claude-opus-5-5' }).who).toBe('default')
  const direct = { cpam: false, home: '/h', emails, model: 'claude-opus-5-5' }
  expect(acctBadge({ ...direct, configDir: '' })).toEqual({ who: 'personal', tag: 'ANTHROPIC', warn: false })
  expect(acctBadge({ ...direct, configDir: '/h/.claude/' }).who).toBe('personal')
  expect(acctBadge({ ...direct, configDir: '/h/.claude-wibond', directEmail: 'x@wibond.test' })).toEqual({ who: 'wibond·x', tag: 'ANTHROPIC', warn: true })
})

test('línea bajo el prompt: con un Claude sin prefijo el CPAM usa la cuenta claude viva de mayor priority que tenga el modelo', () => {
  const gon = { name: 'claude-a.json', type: 'claude', prefix: 'gon', email: 'gonn.nicolas@example.com', priority: 100, status: 'active' }
  const wib = { name: 'claude-b.json', type: 'claude', prefix: 'wibond', email: 'grocca@wibond.test', priority: 1, status: 'active' }
  const priv = { name: 'claude-c.json', type: 'claude', prefix: 'priv8', email: 'p@example.com', priority: 500, disabled: true, status: 'disabled' }
  const ag = { name: 'antigravity-a.json', type: 'antigravity', prefix: 'ag', email: 'x@example.com', priority: 900, status: 'active' }
  const files = [ag, priv, wib, gon]
  expect(cpamAutoAcct(files, 'claude-opus-5-5')).toEqual({ prefix: 'gon', email: 'gonn.nicolas@example.com' })
  expect(cpamAutoAcct(files, 'claude-fable-5-2[1m]')?.prefix).toBe('gon')
  // Otro proveedor sin prefijo, o sin cuentas vivas: no se infiere nada.
  expect(cpamAutoAcct(files, 'glm-5')).toBeUndefined()
  expect(cpamAutoAcct([priv, ag], 'claude-opus-5-5')).toBeUndefined()
  // La de mayor priority no tiene el modelo, está no disponible o en cooldown: sigue la próxima.
  expect(cpamAutoAcct(files, 'claude-opus-5-5', { 'claude-a.json': ['claude-sonnet-5'], 'claude-b.json': ['claude-opus-5-5'] })?.prefix).toBe('wibond')
  expect(cpamAutoAcct([wib, { ...gon, unavailable: true }], 'claude-opus-5-5')?.prefix).toBe('wibond')
  const at = Date.parse('2026-11-22T12:00:00Z')
  expect(cpamAutoAcct([wib, { ...gon, cooldowns: [{ model: 'claude-opus-5-5', cooldown_until: '2026-11-22T13:00:00Z' }] }], 'claude-opus-5-5', {}, at)?.prefix).toBe('wibond')
  expect(cpamAutoAcct([wib, { ...gon, cooldowns: [{ model: 'claude-opus-5-5', cooldown_until: '2026-11-22T11:00:00Z' }] }], 'claude-opus-5-5', {}, at)?.prefix).toBe('gon')
  expect(cpamAutoAcct([wib, { ...gon, cooldowns: [{ model: 'claude-sonnet-5' }] }], 'claude-opus-5-5', {}, at)?.prefix).toBe('gon')
  // En la banda va con → (inferida); con prefijo en el modelo manda el prefijo.
  const base = { cpam: true, configDir: '', home: '/h', emails: { gon: 'gonn.nicolas@example.com' } }
  expect(acctBadge({ ...base, model: 'claude-opus-5-5', auto: { prefix: 'gon', email: 'gonn.nicolas@example.com' } })).toEqual({ who: '→gon·gonn.nicolas', tag: 'CPAM', warn: false })
  expect(acctBadge({ ...base, model: 'claude-opus-5-5', auto: { prefix: 'wibond', email: 'grocca@wibond.test' } })).toEqual({ who: '→wibond·grocca', tag: 'CPAM', warn: true })
  expect(acctBadge({ ...base, model: 'claude-opus-5-5', auto: { prefix: '', email: 'solo@example.com' } }).who).toBe('→solo')
  expect(acctBadge({ ...base, model: 'gon/claude-opus-5-5', auto: { prefix: 'wibond', email: 'grocca@wibond.test' } }).who).toBe('gon·gonn.nicolas')
})

test('línea bajo el prompt: por el CPAM sin prefijo muestra la cuenta inferida, consulta el management sin key en argv y cachea 30 s', async ($, on) => {
  on('ui.render', { component: 'PromptHint' }, (_$: any, e: any) => _$.ui.resolve(e).Text({ children: [String(e.props.hint)] }))
  mock.env(on, { HOME: '/h', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317' })
  mock.store(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.model', async () => ({ value: 'claude-opus-5-5' }))
  on('session.cwd', async () => ({ value: '/h' }))
  const files = [
    { name: 'claude-a.json', type: 'claude', prefix: 'gon', email: 'gonn.nicolas@example.com', priority: 100, status: 'active' },
    { name: 'claude-b.json', type: 'claude', prefix: 'wibond', email: 'grocca@wibond.test', priority: 1, status: 'active' },
  ]
  const mgmt: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && String(a[2]).includes('mg auth-files')) return mgmt.push(a), { value: { exitCode: 0, stdout: JSON.stringify({ files }), stderr: '' } }
    if (a[0] === 'sh' && String(a[2]).includes('auth-files/models')) return mgmt.push(a), { value: { exitCode: 0, stdout: a.slice(4).map(() => JSON.stringify({ models: [{ id: 'claude-opus-5-5' }] })).join('\n') + '\n', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/h', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'PromptHint', props: { isDraft: false, isWorking: false, hint: '?' } })
  await m.drawn()
  await new Promise((r) => setTimeout(r, 50))
  const text = JSON.stringify(await m.drawn())
  expect(text).toContain('→gon·gonn.nicolas')
  expect(text).toContain('CPAM')
  expect(text).toContain('OPUS 5.5')
  expect(mgmt.length).toBe(2)
  expect(mgmt[1]!.slice(4)).toEqual(['claude-a.json', 'claude-b.json'])
  for (const a of mgmt) expect(a.join(' ')).not.toMatch(/Bearer [^%]/)
  await m.drawn()
  expect(mgmt.length).toBe(2)
})

test('línea bajo el prompt: ventana de contexto, barra y umbrales', () => {
  expect(ctxTotal({ env: '1000000', window: 200000 })).toBe(1000000)
  expect(ctxTotal({ env: '', window: 200000, cpam: 400000 })).toBe(200000)
  expect(ctxTotal({ cpam: 400000 })).toBe(400000)
  expect(ctxTotal({})).toBe(200000)
  expect(kfmt(84321)).toBe('84K')
  expect(kfmt(1200000)).toBe('1.2M')
  expect(kfmt(1000000)).toBe('1M')
  expect(ctxGauge(undefined, 200000)).toEqual({ bar: '▱▱▱▱▱', pct: undefined, level: 'idle', text: '–/200K' })
  expect(ctxGauge(40000, 200000)).toEqual({ bar: '▰▱▱▱▱', pct: 20, level: 'ok', text: '40K/200K 20%' })
  expect(ctxGauge(130000, 200000).level).toBe('warn')
  expect(ctxGauge(170000, 200000)).toEqual({ bar: '▰▰▰▰▰', pct: 85, level: 'hot', text: '170K/200K 85%' })
  expect(shortModel('claude-opus-5-5')).toBe('OPUS 5.5')
  expect(shortModel('ag3/claude-sonnet-4-5-20250929[1m]')).toBe('SONNET 4.5 [1M]')
  expect(shortModel('nan/glm-5')).toBe('glm-5')
})

test('línea bajo el prompt: en terminal angosta se caen primero los de menor prioridad', () => {
  expect(cellWidth('ネルフ')).toBe(6)
  const segs = [
    { id: 'nerv', prio: 9, parts: [['ネルフ', '#fff']] as [string, string][] },
    { id: 'acct', prio: 8, parts: [['◆ personal ANTHROPIC', '#fff']] as [string, string][] },
    { id: 'git', prio: 3, parts: [['⎇ main', '#fff']] as [string, string][] },
    { id: 'cost', prio: 1, parts: [['$1.23', '#fff']] as [string, string][] },
  ]
  expect(fitSegs(segs, 200).map((s) => s.id)).toEqual(['nerv', 'acct', 'git', 'cost'])
  expect(fitSegs(segs, 40).map((s) => s.id)).toEqual(['nerv', 'acct', 'git'])
  expect(fitSegs(segs, 30).map((s) => s.id)).toEqual(['nerv', 'acct'])
  expect(fitSegs(segs, 5).map((s) => s.id)).toEqual(['nerv'])
})

test('la línea NERV se dibuja bajo el hint del prompt y conserva la línea del engine', async ($, on) => {
  on('ui.render', { component: 'PromptHint' }, (_$: any, e: any) => _$.ui.resolve(e).Text({ children: [String(e.props.hint)] }))
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'PromptHint', props: { isDraft: false, isWorking: true, hint: 'esc to interrupt' } })
  const text = JSON.stringify(await m.drawn())
  expect(text).toContain('esc to interrupt')
  expect(text).toContain('ネルフ')
  expect(text).toContain('ANTHROPIC')
  expect(text).toContain('SYNC')
})

test('EN VIVO: de Discord sólo se muestran los que miran, con "+N más" para el resto', () => {
  const dc = { ch: 'general', g: 'g', n: 12, m: [{ name: 'a', self: true, speaking: false, mute: false, deaf: false, streaming: true }], live: true, vc: 9, v: ['x', 'y'] }
  expect(liveViewers(dc)).toEqual({ names: ['x', 'y'], more: 7 })
  expect(liveViewers({ ...dc, vc: 0, v: [] })).toEqual({ names: [], more: 0 })
})

test('EN VIVO: sin Go Live no hay tarjeta de Discord, pero el chat y las cámaras siguen', async ($, on) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] === 'bash' && e.argv.includes('nerv-live'))
      return {
        value: {
          exitCode: 0,
          stderr: '',
          stdout: ['cam\ton\t1920\t1080\t30\t5', 'ip\ton\t1280\t720\t30\t5', 'ipstate\tcamera\t\t0', 'dc\t' + JSON.stringify({ ch: 'general', g: 'NERV HQ', n: 3, m: [{ name: 'rei', self: false, speaking: true, mute: false, deaf: false, streaming: false }, { name: 'gon', self: true, speaking: false, mute: true, deaf: false, streaming: false }], live: false, vc: 0, v: [] }), 'discord\t1'].join('\n'),
        },
      }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/r/nerv-discord.json' ? JSON.stringify({ chat: { ch: '1', m: [{ a: 'asuka', t: 'hola desde el canal', ts: 1, self: false }] } }) : '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 200, contentRows: 200 } } })
  const drawn = JSON.stringify(await m.drawn())
  for (const x of ['CHAT DEL CANAL', 'hola desde el canal', 'STREAMCAM', 'IPHONE']) expect(drawn).toContain(x)
  for (const x of ['DISCORD', 'GO LIVE', 'MIRAN', 'en el canal', 'general', 'NERV HQ', 'rei', 'gon (vos)', 'mudo', 'live-dc']) expect(drawn).not.toContain(x)
})

test('EN VIVO: el cartel g0n y el EFFORT se ocultan sólo en la pestaña EN VIVO', async ($, on) => {
  expect(g0nShownIn('live')).toBe(false)
  expect(effortShownIn('live')).toBe(false)
  for (const id of ['magi', 'git', 'hw', 'forge', 'nodd', 'cortex', 'yt', 'models']) {
    expect(g0nShownIn(id)).toBe(true)
    expect(effortShownIn(id)).toBe(true)
  }
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const magi = JSON.stringify(await m.drawn())
  expect(magi).toContain('effort-foot')
  expect(magi).toContain('g0n-img')
  await m.press({ key: 'tab-live' })
  const vivo = JSON.stringify(await m.drawn())
  expect(vivo).not.toContain('effort-foot')
  expect(vivo).not.toContain('g0n-img')
  await m.press({ key: 'tab-magi' })
  expect(JSON.stringify(await m.drawn())).toContain('effort-foot')
})

test('chat: sin campo chat pide recargar, con lista vacía no hay mensajes, y se queda con los últimos 8', () => {
  expect(liveChat('')).toBeUndefined()
  expect(liveChat('{"channel":null}')).toBeUndefined()
  expect(liveChat('{"chat":{"ch":null,"m":[]}}')).toEqual([])
  const many = { chat: { ch: '1', m: Array.from({ length: 12 }, (_, i) => ({ a: 'u' + i, t: ` hola\n  ${i} `, ts: i, self: i === 11 })) } }
  const c = liveChat(JSON.stringify(many))!
  expect(c.length).toBe(8)
  expect(c[0]).toEqual({ a: 'u4', t: 'hola 4', ts: 4, self: false })
  expect(c[7].self).toBe(true)
})

test('chat: corta por palabras y por ancho de celdas, y parte palabras largas', () => {
  expect(wrapCells('hola que tal', 20)).toEqual(['hola que tal'])
  expect(wrapCells('hola que tal', 8)).toEqual(['hola que', 'tal'])
  expect(wrapCells('uno dos tres', 3, 8)).toEqual(['uno', 'dos tres'])
  expect(wrapCells('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij'])
  expect(wrapCells('ネルフネルフ', 4)).toEqual(['ネル', 'フネ', 'ルフ'])
  expect(wrapCells('', 5)).toEqual([''])
  for (const l of wrapCells('una frase bastante larga para partir en varias líneas', 10)) expect(cellWidth(l)).toBeLessThanOrEqual(10)
})

test('chat: lo más nuevo abajo, mensajes enteros y el último recortado si no entra solo', () => {
  const msgs = [
    { a: 'rei', t: 'primero', ts: 1, self: false },
    { a: 'asuka', t: 'uno dos tres cuatro cinco seis', ts: 2, self: false },
    { a: 'gon', t: 'ok', ts: 3, self: true },
  ]
  const all = chatLines(msgs, 20, 10)
  expect(all.map((l) => l.text)).toEqual(['primero', 'uno dos tres', '  cuatro cinco seis', 'ok'])
  expect(all[0].author).toBe('rei')
  expect(all[2].author).toBeUndefined()
  expect(all[3]).toMatchObject({ author: 'gon', self: true })
  expect(chatLines(msgs, 20, 3).map((l) => l.text)).toEqual(['uno dos tres', '  cuatro cinco seis', 'ok'])
  expect(chatLines(msgs, 20, 2).map((l) => l.text)).toEqual(['ok'])
  const cut = chatLines([{ a: 'asuka', t: 'uno dos tres cuatro cinco seis siete ocho', ts: 1, self: false }], 20, 1)
  expect(cut.length).toBe(1)
  expect(cut[0].text.endsWith('…')).toBe(true)
  expect(chatLines([], 20, 4)).toEqual([])
})

test('EN VIVO: con el NervLive viejo el chat pide recargar Discord, y sin mensajes lo dice', async ($, on) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  let file = JSON.stringify({ channel: { name: 'general' } })
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] === 'bash' && e.argv.includes('nerv-live'))
      return { value: { exitCode: 0, stderr: '', stdout: 'dc\t{"ch":"general","g":"g","n":1,"m":[],"live":false,"vc":0,"v":[]}\ncam\toff\nip\toff\ndiscord\t1\n' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/r/nerv-discord.json' ? file : '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  expect(JSON.stringify(await m.drawn())).toContain('recargá Discord (Ctrl+R)')
  await m.unmount()
  file = JSON.stringify({ chat: { ch: '1', m: [] } })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const n: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  expect(JSON.stringify(await n.drawn())).toContain('sin mensajes todavía')
})

test('chat: el scroll de adentro queda anclado al último mensaje salvo que hayas subido', () => {
  expect(chatScroll(undefined, 0, 4)).toBe(4)
  expect(chatScroll(4, 4, 6)).toBe(6)
  expect(chatScroll(1, 4, 6)).toBe(1)
  expect(chatScroll(5, 4, 2)).toBe(2)
  expect(chatScroll(0, 0, 0)).toBe(0)
})

test('rueda: mueve la tarjeta de abajo del puntero, sólo en la parte que se ve, y al llegar a la punta sigue al cuerpo', () => {
  // cuerpo visible en las filas 10-29; PERFIL arranca tapada por la cabecera (filas 4-15), MODELOS abajo (16-35)
  const hits = [
    { key: 'perfil', top: 4, bottom: 16 },
    { key: 'modelos', top: 16, bottom: 36 },
  ]
  const win = { top: 10, bottom: 30 }
  const max = { perfil: 6, modelos: 4 }
  expect(cardAt(hits, win, 12, 1, { perfil: 2 }, max)).toEqual({ key: 'perfil', offset: 3 })
  expect(cardAt(hits, win, 20, -1, { modelos: 2 }, max)).toEqual({ key: 'modelos', offset: 1 })
  // la parte de PERFIL tapada por las pestañas y la de MODELOS tapada por el pie del EFFORT no cuentan
  expect(cardAt(hits, win, 6, 1, { perfil: 2 }, max)).toBeUndefined()
  expect(cardAt(hits, win, 32, 1, { modelos: 2 }, max)).toBeUndefined()
  // en la punta, la rueda pasa al cuerpo
  expect(cardAt(hits, win, 12, 1, { perfil: 6 }, max)).toBeUndefined()
  expect(cardAt(hits, win, 20, -1, { modelos: 0 }, max)).toBeUndefined()
  expect(cardAt(hits, win, undefined, 1, {}, max)).toBeUndefined()
})

test('EN VIVO: el chat tiene alto fijo con scroll adentro y las cámaras entran en la misma vista', async ($, on) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  const msgs = Array.from({ length: 8 }, (_, i) => ({ a: 'piloto' + i, t: `mensaje número ${i} con algo de texto para que ocupe una línea larga o dos en la tarjeta`, ts: i, self: false }))
  on('process.run', async (_$: any, e: any) => {
    if (e.argv[0] === 'bash' && e.argv.includes('nerv-live'))
      return {
        value: {
          exitCode: 0,
          stderr: '',
          stdout: ['cam\ton\t1920\t1080\t30\t5', 'ip\ton\t1280\t720\t30\t5', 'ipstate\tcamera\t\t0', 'dc\t' + JSON.stringify({ ch: 'general', g: 'g', n: 5, m: [], live: true, vc: 2, v: ['asuka', 'rei'] }), 'discord\t1'].join('\n'),
        },
      }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/r/nerv-discord.json' ? JSON.stringify({ chat: { ch: '1', m: msgs } }) : '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'vivo' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 50, contentRows: 50 } } })
  const drawn = JSON.stringify(await m.drawn())
  expect(CHAT_ROWS).toBeLessThanOrEqual(7)
  expect(drawn).toContain('live-chat-win')
  expect(drawn).toContain(`"height":${CHAT_ROWS}`)
  expect(drawn).toContain('piloto7')
  for (const x of ['STREAMCAM', 'IPHONE', 'MIRAN', 'asuka, rei']) expect(drawn).toContain(x)
  expect(drawn).not.toContain('body-bar')
})


test('eddStory arma el progreso de la historia y las decisiones pendientes', () => {
  const entries = [
    { type: 'story_opened', presence: 'async', payload: { n: 1, text: 'login con token', storyIndex: 1 } },
    { type: 'pact_proposed', payload: { tests: [{ name: 'rechaza token vencido', level: 'endpoint' }, { name: 'acepta token válido', level: 'endpoint' }], demo: [] } },
    { type: 'pact_approved', payload: {} },
    { type: 'test_sealed', payload: { name: 'rechaza token vencido', file: 'a.test.ts', sha256: 'x' } },
    { type: 'step_opened', payload: { test: 'rechaza token vencido' } },
    { type: 'step_closed', payload: { test: 'rechaza token vencido' } },
    { type: 'test_sealed', payload: { name: 'acepta token válido', file: 'a.test.ts', sha256: 'y' } },
    { type: 'step_opened', payload: { test: 'acepta token válido' } },
    { type: 'decision_queued', payload: { id: 'd1', kind: 'dependency', question: '¿sumo jsonwebtoken?', suggested: 'sí' } },
    { type: 'demo_run', payload: { exit: 0 } },
    { type: 'perito_report', payload: { findings: [{}], seals_ok: true, suite: { green: true } } },
  ]
  const v = eddStory(entries)
  expect(v.title).toBe('login con token')
  expect(v.n).toBe(1)
  expect(v.approved).toBe(true)
  expect(v.open).toBe(true)
  expect(v.tests).toEqual({ total: 2, green: 1, sealed: 1, pending: 0 })
  expect(v.openStep).toBe('acepta token válido')
  expect(v.decisions.map((d) => d.id)).toEqual(['d1'])
  expect(v.demo).toBe(0)
  expect(v.perito).toEqual({ findings: 1, sealsOk: true, green: true })
  expect(v.presence).toBe('async')
})

test('eddStory: una decisión respondida sale de pendientes y sin pacto da totales en cero', () => {
  const v = eddStory([
    { type: 'story_opened', payload: { text: 's' } },
    { type: 'decision_queued', payload: { id: 'd1', kind: 'size', question: '¿waiver?' } },
    { type: 'decision_answered', payload: { id: 'd1', answer: 'allow' } },
    { type: 'story_closed', payload: {} },
  ])
  expect(v.decisions).toEqual([])
  expect(v.open).toBe(false)
  expect(v.tests.total).toBe(0)
})

test('eddParse salta líneas rotas y eddCounts/eddActiveSlug leen el índice', () => {
  const idx = [
    JSON.stringify({ type: 'story_opened', payload: { slug: 'uno', storyIndex: 1 } }),
    'basura {no json',
    JSON.stringify({ type: 'story_closed', payload: { slug: 'uno' } }),
    JSON.stringify({ type: 'story_opened', payload: { slug: 'dos', storyIndex: 2 } }),
  ].join('\n')
  const entries = eddParse(idx)
  expect(entries.length).toBe(3)
  expect(eddCounts(entries)).toEqual({ opened: 2, closed: 1 })
  expect(eddActiveSlug(entries)).toBe('dos')
})

test('eddBacklog numera las historias, guarda el Requires y marca cerrada/abierta/pendiente', () => {
  const md = ['# Backlog', '', '1. Como streamer, quiero ver el chat, para responder', '  2. Como streamer, quiero banear, para moderar Requires: #1', '- nota suelta', '3. Como mod, quiero un log, para auditar', '10.sin espacio no cuenta'].join('\n')
  const index = [
    { type: 'story_opened', payload: { n: 1, slug: 'ver-chat', text: 'x' } },
    { type: 'story_closed', payload: { slug: 'ver-chat' } },
    { type: 'story_opened', payload: { n: 2, slug: 'banear' } },
  ]
  const b = eddBacklog(md, index)
  expect(b.map((x) => x.n)).toEqual([1, 2, 3])
  expect(b[1]!.text).toBe('Como streamer, quiero banear, para moderar Requires: #1')
  expect(b.map((x) => x.state)).toEqual(['closed', 'open', 'todo'])
  expect(b[0]!.slug).toBe('ver-chat')
  expect(b[2]!.slug).toBeUndefined()
  expect(eddBacklog('', [])).toEqual([])
})

test('EDD: desde la barra se aprueba el pacto, se responden decisiones y se sigue la historia', async ($, on) => {
  const index = [JSON.stringify({ type: 'story_opened', payload: { n: 2, slug: 'banear', text: 'Como streamer, quiero banear' } })].join('\n')
  const ledger = [
    { type: 'story_opened', payload: { n: 2, text: 'Como streamer, quiero banear' } },
    { type: 'pact_proposed', payload: { tests: [{ name: 'banea' }] } },
    { type: 'decision_queued', payload: { id: 'd1', kind: 'unseal', question: '¿desello banea?' } },
    { type: 'decision_queued', payload: { id: 'd2', kind: 'design', question: '¿lista o mapa?', suggested: 'mapa' } },
  ]
    .map((x) => JSON.stringify(x))
    .join('\n')
  const files: Record<string, string> = { '/tmp/.edd/index.jsonl': index, '/tmp/.edd/stories/banear/ledger.jsonl': ledger, '/tmp/BACKLOG.md': '1. Como streamer, quiero ver el chat\n2. Como streamer, quiero banear\n' }
  on('fs.read', async (_$: any, e: any) => (e.path in files ? { value: files[e.path] } : { deny: 'no existe' }) as any)
  const argvs: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    argvs.push([...e.argv])
    return { value: { exitCode: e.argv[0] === 'edd' ? 0 : 1, stdout: e.argv[0] === 'edd' ? 'decidido d1\n' : '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } } as any
  })
  const prompts: string[] = []
  on('prompt.submit', async (_$: any, e: any) => {
    prompts.push(e.text)
    return { text: e.text } as any
  })
  const cmds: string[] = []
  on('command.run', { command: 'edd:story' }, async (_$: any, e: any) => {
    cmds.push(`edd:story ${e.args}`)
    return {}
  })
  on('session.cwd', async () => ({ value: '/tmp' }) as any)
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'tab-edd' })
  await new Promise((r) => (globalThis as any).setTimeout(r, 50))
  const drawn = JSON.stringify(await m.drawn())
  for (const x of ['aprobar pacto', 'continuar', 'parar', 'allow', 'deny', 'sugerido', 'responder']) expect(drawn).toContain(x)
  await m.press({ key: 'edd-pact-ok' })
  await m.press({ key: 'edd-d-d1-allow' })
  await m.press({ key: 'edd-d-d2-sug-btn' })
  await m.press({ key: 'edd-d-d1-cli-allow' })
  await m.press({ key: 'edd-continue' })
  await m.press({ key: 'edd-stop' })
  expect(prompts).toEqual(['ok', 'allow (decisión d1)', 'mapa (decisión d2)'])
  expect(cmds).toEqual(['edd:story 2'])
  const edds = argvs.filter((a) => a[0] === 'edd')
  expect(edds).toEqual([
    ['edd', 'decide', 'd1', 'allow', '--by', 'cli'],
    ['edd', 'stop', 'parado desde NERV'],
  ])
})

test('la barra incluye la pestaña EDD', async ($) => {
  const m: any = await ($ as any).ui.mount({
    plugin: 'nerv',
    surface: 'terminal',
    component: 'Pane',
    requestId: 'nerv',
    props: { title: 'NERV', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 40, contentRows: 40 }, view: {} },
  })
  const text = JSON.stringify(await m.drawn())
  expect(text).toContain('EDD')
})

const USAGE = { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 90, cache_creation_input_tokens: 0 }

test('side chat: el prompt avisa que es una pregunta lateral sin herramientas y arrastra la charla anterior', () => {
  const first = sidePrompt([], '¿cómo viene?')
  expect(first).toContain('SIDE CHAT')
  expect(first).toContain('No tenés herramientas')
  expect(first.endsWith('Pregunta: ¿cómo viene?')).toBe(true)
  expect(first).not.toContain('P: ')
  const next = sidePrompt([{ q: '¿cómo viene?', a: 'va por el test 3', at: 0 }, { q: 'colgada', err: 'se cortó', at: 0 }], '¿y el 4?')
  expect(next).toContain('P: ¿cómo viene?\nR: va por el test 3')
  expect(next).not.toContain('colgada')
  expect(next.endsWith('Pregunta: ¿y el 4?')).toBe(true)
})

test('side chat: las líneas parten la pregunta al ancho, respetan los renglones de la respuesta y dicen lo que costó', () => {
  const lines = sideLines([{ q: 'una pregunta bastante larga para partir', a: 'uno\n\ndos', at: 0, ms: 3000, usage: USAGE }], 20)
  expect(lines).toEqual([
    { text: '› una pregunta', kind: 'q' },
    { text: '  bastante larga', kind: 'q' },
    { text: '  para partir', kind: 'q' },
    { text: 'uno', kind: 'a' },
    { text: '', kind: 'a' },
    { text: 'dos', kind: 'a' },
    { text: '3 s · 100 tok · cache 90%', kind: 'meta' },
  ])
  const two = sideLines([{ q: 'a', err: 'falló', at: 0 }, { q: 'b', at: 0 }], 20)
  expect(two.map((l) => l.kind)).toEqual(['q', 'err', 'meta', 'q', 'wait'])
})

test('SIDE CHAT: la pregunta va por un fork de la sesión y la respuesta queda en la pestaña', async ($, on) => {
  const asked: string[] = []
  on('model.fork', async (_$: any, e: any) => {
    asked.push(e.prompt)
    return { value: { isAnswered: true, text: `respuesta ${asked.length}`, usage: USAGE } } as any
  })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'tab-side' })
  const inputKey = async () => JSON.stringify(await m.drawn()).match(/side-q-\d+/)![0]
  await m.input({ key: await inputKey(), text: '¿cómo viene?', kind: 'submit' })
  await new Promise((r) => (globalThis as any).setTimeout(r, 50))
  expect(JSON.stringify(await m.drawn())).toContain('respuesta 1')
  expect(asked[0]).toContain('Pregunta: ¿cómo viene?')
  await m.input({ key: await inputKey(), text: '¿y ahora?', kind: 'submit' })
  await new Promise((r) => (globalThis as any).setTimeout(r, 50))
  expect(JSON.stringify(await m.drawn())).toContain('respuesta 2')
  expect(asked[1]).toContain('R: respuesta 1')
  await m.press({ key: 'side-clear' })
  expect(JSON.stringify(await m.drawn())).not.toContain('respuesta 1')
})

test('SIDE CHAT: si todavía no hay turno para forkear lo dice en vez de quedarse esperando', async ($, on) => {
  on('model.fork', async () => ({ value: { isAnswered: false, reason: 'nothing-to-fork' } }) as any)
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'tab-side' })
  const key = JSON.stringify(await m.drawn()).match(/side-q-\d+/)![0]
  await m.input({ key, text: '¿cómo viene?', kind: 'submit' })
  await new Promise((r) => (globalThis as any).setTimeout(r, 50))
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('todavía no hay')
  expect(drawn).not.toContain('pensando')
})

test('/nerv debug suma stats y los contadores suben sin cambiar las claves viejas', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't1', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  mock.store(on)
  const clock = mock.clock(on)
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  let viewMtime = 0
  let view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: { kind: 'file', size: view.length, mtimeMs: viewMtime, isLink: false } }
    if (e.path === '/x/events.jsonl') return { value: { kind: 'file', size: 100, mtimeMs: 100, isLink: false } }
    return { value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false } }
  })
  on('fs.read', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: view }
    return { value: '' }
  })
  const gh: string[][] = []
  const awk: string[][] = []
  const hc: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'hc' && a[1] === 'get') { hc.push(a); return { value: { exitCode: 0, stdout: JSON.stringify({ labels: { 'herdr.space': 'sp1', 'herdr.tab': 't1' } }), stderr: '' } } }
    if (a[0] === 'git' && a[1] === 'remote') return { value: { exitCode: 0, stdout: 'https://github.com/gonzalonicolasr/nerv.git', stderr: '' } }
    if (a[0] === 'gh') { gh.push(a); if (a[1] === 'auth') return { value: { exitCode: 0, stdout: 'tok', stderr: '' } }; if (a[1] === 'api') return { value: { exitCode: 0, stdout: 'gonzalonicolasr', stderr: '' } }; return { value: { exitCode: 0, stdout: '[]', stderr: '' } } }
    if (a[0] === 'sh' && a[2]?.includes('awk')) { awk.push(a); return { value: { exitCode: 0, stdout: '2026-10-09\n1\n', stderr: '' } } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  viewMtime = 1
  await clock.advance(2100)
  await clock.advance(1000)
  const st = await state($)
  expect(st.stats).toBeDefined()
  expect(Object.keys(st.stats).sort()).toEqual(['awkRuns', 'ghRuns', 'hcGets', 'invalidates'])
  expect(st.stats.ghRuns).toBeGreaterThan(0)
  expect(st.stats.awkRuns).toBeGreaterThan(0)
  expect(st.stats.hcGets).toBeGreaterThan(0)
  expect(st.stats.invalidates).toBeGreaterThan(0)
  // claves viejas intactas
  expect(st.paneOpen).toBe(true)
  expect(st.away).toBe(false)
  expect(typeof st.quiet).toBe('boolean')
  // triangulación: otro cambio de view.json (space activo distinto) vuelve a contar hc get y más ticks siguen invalidando
  view = JSON.stringify({ active: 'sp2', spaces: { sp1: 't1' } })
  viewMtime = 2
  await clock.advance(2100)
  const st2 = await state($)
  expect(st2.stats.hcGets).toBeGreaterThan(st.stats.hcGets)
  expect(st2.stats.invalidates).toBeGreaterThan(st.stats.invalidates)
})

test('imgSource devuelve el mismo objeto {png} para el mismo archivo y uno distinto para otro', () => {
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAJAAAACcCAYAAACQhCLDAAAAIGNIUg=='
  const cache: Record<string, { png: string }> = {}
  const a = pngSource(cache, 'a.png', PNG)
  const b = pngSource(cache, 'a.png', PNG)
  const c = pngSource(cache, 'b.png', PNG)
  expect(a).toEqual({ png: PNG })
  expect(a).toBe(b)
  expect(c).not.toBe(a)
})

test('en la Herdr app el panel no repite el cartel g0n: ya está en la barra lateral de la app', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't1', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  mock.store(on)
  const clock = mock.clock(on, { now: 0 })
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAJAAAACcCAYAAACQhCLDAAAAIGNIUg=='
  const reads: string[] = []
  on('fs.read', async (_$: any, e: any) => {
    if (String(e.path).includes('/assets/g0n/')) { reads.push(String(e.path)); return { value: { base64: PNG } } }
    return { value: '' }
  })
  on('fs.stat', async () => ({ value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false } }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  const sources: any[] = []
  on('ui.resolve', { component: 'Pane' }, async (_$: any, e: any, next: any) => {
    const table = await next(e)
    const Image = table.Image
    return { ...table, Image: (props: any) => { if (props.key === 'g0n-img') sources.push(props.source); return Image ? Image(props) : undefined } }
  })
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })

  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await clock.advance(1000)
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain(' NERV ')
  expect(drawn).not.toContain('g0n-img')
  expect(sources).toHaveLength(0)
  expect(reads).toHaveLength(0)
  await m.unmount()
})

test('checkAppFocus cachea labels: sin cambio de estado no vuelve a llamar a hc get y el flip sí', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't1', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  mock.store(on)
  const clock = mock.clock(on)
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  let viewMtime = 0
  let view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: { kind: 'file', size: view.length, mtimeMs: viewMtime, isLink: false } }
    if (e.path === '/x/events.jsonl') return { value: { kind: 'file', size: 100, mtimeMs: 100, isLink: false } }
    return { value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false } }
  })
  on('fs.read', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: view }
    return { value: '' }
  })
  const hc: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'hc' && a[1] === 'get') { hc.push(a); return { value: { exitCode: 0, stdout: JSON.stringify({ labels: { 'herdr.space': 'sp1', 'herdr.tab': 't1' } }), stderr: '' } } }
    if (a[0] === 'git' && a[1] === 'remote') return { value: { exitCode: 0, stdout: 'https://github.com/gonzalonicolasr/nerv.git', stderr: '' } }
    if (a[0] === 'gh') { if (a[1] === 'auth') return { value: { exitCode: 0, stdout: 'tok', stderr: '' } }; if (a[1] === 'api') return { value: { exitCode: 0, stdout: 'gonzalonicolasr', stderr: '' } }; return { value: { exitCode: 0, stdout: '[]', stderr: '' } } }
    if (a[0] === 'sh' && a[2]?.includes('awk')) return { value: { exitCode: 0, stdout: '2026-10-09\n1\n', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  expect(hc.length).toBe(1)
  expect((await state($)).away).toBe(false)
  viewMtime = 1
  await clock.advance(2100)
  expect(hc.length).toBe(1)
  view = JSON.stringify({ active: 'sp2', spaces: { sp1: 't1' } })
  viewMtime = 2
  await clock.advance(2100)
  expect(hc.length).toBe(2)
  expect((await state($)).away).toBe(true)
})

test('checkAppFocus si hc get falla no cambia away y reintenta al volver a funcionar', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't1', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  mock.store(on)
  const clock = mock.clock(on)
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  let viewMtime = 0
  let view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: { kind: 'file', size: view.length, mtimeMs: viewMtime, isLink: false } }
    if (e.path === '/x/events.jsonl') return { value: { kind: 'file', size: 100, mtimeMs: 100, isLink: false } }
    return { value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false } }
  })
  on('fs.read', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: view }
    return { value: '' }
  })
  let hcOk = true
  const hc: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'hc' && a[1] === 'get') { hc.push(a); return { value: { exitCode: hcOk ? 0 : 1, stdout: hcOk ? JSON.stringify({ labels: { 'herdr.space': 'sp1', 'herdr.tab': 't1' } }) : '', stderr: '' } } }
    if (a[0] === 'git' && a[1] === 'remote') return { value: { exitCode: 0, stdout: 'https://github.com/gonzalonicolasr/nerv.git', stderr: '' } }
    if (a[0] === 'gh') { if (a[1] === 'auth') return { value: { exitCode: 0, stdout: 'tok', stderr: '' } }; if (a[1] === 'api') return { value: { exitCode: 0, stdout: 'gonzalonicolasr', stderr: '' } }; return { value: { exitCode: 0, stdout: '[]', stderr: '' } } }
    if (a[0] === 'sh' && a[2]?.includes('awk')) return { value: { exitCode: 0, stdout: '2026-10-09\n1\n', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  expect((await state($)).away).toBe(false)
  hcOk = false
  view = JSON.stringify({ active: 'sp2', spaces: { sp1: 't1' } })
  viewMtime = 1
  await clock.advance(2100)
  expect((await state($)).away).toBe(false)
  expect(hc.length).toBe(2)
  hcOk = true
  await clock.advance(2100)
  expect((await state($)).away).toBe(true)
  expect(hc.length).toBe(3)
})

test('away no llama gh/sh y al volver lee cortex y refresca PRs; beat sigue escribiendo', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't1', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  const clock = mock.clock(on)
  const mem: Record<string, unknown> = {}
  const sets: string[] = []
  on('store.get', async (_$: any, e: any) => ({ value: mem[e.key] }))
  on('store.set', async (_$: any, e: any) => {
    sets.push(e.key)
    mem[e.key] = e.value
    return { value: undefined }
  })
  on('store.delete', async (_$: any, e: any) => {
    delete mem[e.key]
    return { value: undefined }
  })
  on('session.id', async () => ({ value: 's1' }))
  let cwdNow = ''
  on('session.cwd', async () => ({ value: cwdNow }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  let viewMtime = 0
  let view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  let cxStat = 0
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: { kind: 'file', size: view.length, mtimeMs: viewMtime, isLink: false } }
    if (e.path === '/x/events.jsonl') { cxStat += 1; return { value: { kind: 'file', size: 100 + cxStat, mtimeMs: 100 + cxStat, isLink: false } } }
    return { value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false } }
  })
  on('fs.read', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: view }
    return { value: '' }
  })
  const gh: string[][] = []
  const awk: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'hc' && a[1] === 'get') return { value: { exitCode: 0, stdout: JSON.stringify({ labels: { 'herdr.space': 'sp1', 'herdr.tab': 't1' } }), stderr: '' } }
    if (a[0] === 'git' && a[1] === 'remote') return { value: { exitCode: 0, stdout: 'https://github.com/gonzalonicolasr/nerv.git', stderr: '' } }
    if (a[0] === 'gh') { gh.push(a); if (a[1] === 'auth') return { value: { exitCode: 0, stdout: 'tok', stderr: '' } }; if (a[1] === 'api') return { value: { exitCode: 0, stdout: 'gonzalonicolasr', stderr: '' } }; return { value: { exitCode: 0, stdout: '[]', stderr: '' } } }
    if (a[0] === 'sh' && a[2]?.includes('awk')) { awk.push(a); return { value: { exitCode: 0, stdout: '2026-10-09\n1\n', stderr: '' } } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  // oculta la terminal (space activo distinto)
  view = JSON.stringify({ active: 'sp2', spaces: { sp1: 't1' } })
  viewMtime = 1
  await clock.advance(2100)
  expect((await state($)).away).toBe(true)
  const ghAt = gh.length
  const awkAt = awk.length
  const sessionsAt = sets.filter((k) => k === 'sessions').length
  cwdNow = '/tmp'
  await clock.advance(181000)
  expect(gh.length).toBe(ghAt)
  expect(awk.length).toBe(awkAt)
  expect(sets.filter((k) => k === 'sessions').length).toBeGreaterThan(sessionsAt)
  // vuelve a la vista: un readCortexLog y un refreshPRs
  view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  viewMtime = 2
  await clock.advance(2100)
  expect((await state($)).away).toBe(false)
  expect(awk.length).toBe(awkAt + 1)
  expect(gh.length).toBe(ghAt + 3)
})

test('away: al volver sin 180 s no refresca PRs (prsAt reciente) pero sí lee cortex', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't1', CORTEX_RECALL_EVENTS: '/x/events.jsonl' })
  const clock = mock.clock(on)
  const mem: Record<string, unknown> = {}
  on('store.get', async (_$: any, e: any) => ({ value: mem[e.key] }))
  on('store.set', async (_$: any, e: any) => {
    mem[e.key] = e.value
    return { value: undefined }
  })
  on('store.delete', async (_$: any, e: any) => {
    delete mem[e.key]
    return { value: undefined }
  })
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  let viewMtime = 0
  let view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  let cxStat = 0
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: { kind: 'file', size: view.length, mtimeMs: viewMtime, isLink: false } }
    if (e.path === '/x/events.jsonl') { cxStat += 1; return { value: { kind: 'file', size: 100 + cxStat, mtimeMs: 100 + cxStat, isLink: false } } }
    return { value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false } }
  })
  on('fs.read', async (_$: any, e: any) => {
    if (e.path === '/h/.config/herdr-app/view.json') return { value: view }
    return { value: '' }
  })
  const gh: string[][] = []
  const awk: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'hc' && a[1] === 'get') return { value: { exitCode: 0, stdout: JSON.stringify({ labels: { 'herdr.space': 'sp1', 'herdr.tab': 't1' } }), stderr: '' } }
    if (a[0] === 'git' && a[1] === 'remote') return { value: { exitCode: 0, stdout: 'https://github.com/gonzalonicolasr/nerv.git', stderr: '' } }
    if (a[0] === 'gh') { gh.push(a); if (a[1] === 'auth') return { value: { exitCode: 0, stdout: 'tok', stderr: '' } }; if (a[1] === 'api') return { value: { exitCode: 0, stdout: 'gonzalonicolasr', stderr: '' } }; return { value: { exitCode: 0, stdout: '[]', stderr: '' } } }
    if (a[0] === 'sh' && a[2]?.includes('awk')) { awk.push(a); return { value: { exitCode: 0, stdout: '2026-10-09\n1\n', stderr: '' } } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  view = JSON.stringify({ active: 'sp2', spaces: { sp1: 't1' } })
  viewMtime = 1
  await clock.advance(2100)
  expect((await state($)).away).toBe(true)
  expect(gh.length).toBeGreaterThan(0) // refreshPRs del start ya corrió y dejó prsAt reciente
  const ghAt = gh.length
  const awkAt = awk.length
  await clock.advance(20000)
  expect(gh.length).toBe(ghAt)
  expect(awk.length).toBe(awkAt)
  view = JSON.stringify({ active: 'sp1', spaces: { sp1: 't1' } })
  viewMtime = 2
  await clock.advance(2100)
  expect((await state($)).away).toBe(false)
  expect(awk.length).toBe(awkAt + 1)
  expect(gh.length).toBe(ghAt)
})

const ORQ_JSON = {
  orquestador: 'working',
  workers: [
    { nombre: 'login', tipo: 'coding', estado: 'working', signo: '●', texto: 'trabaja', tiempo: '2 min', skills: [{ nombre: 'git-workflow', cargada: true, reciente: false }, { nombre: 'test-driven-fix', cargada: false, reciente: true }] },
    { nombre: 'carrito', tipo: 'review', estado: 'done', signo: '✓', texto: 'terminó', tiempo: 'en 1 min', skills: [] },
  ],
}
const orqText = (ancho: number, st: any, cuadro = 0) => orqDraw(ancho, st, cuadro).rows.map((r) => r.map((c) => c.ch).join('').trimEnd())

test('orqParse lee el contrato, corta en 3 workers y descarta lo que no entiende', () => {
  const st = orqParse(JSON.stringify(ORQ_JSON))!
  expect(st.orquestador).toBe('working')
  expect(st.workers.map((w) => w.nombre)).toEqual(['login', 'carrito'])
  expect(st.workers[0].skills[1]).toEqual({ nombre: 'test-driven-fix', cargada: false, reciente: true })
  expect(orqParse('no es json')).toBeUndefined()
  expect(orqParse('{"orquestador":"idle"}')).toBeUndefined()
  expect(orqParse('[]')).toBeUndefined()
  const raro = orqParse(JSON.stringify({ orquestador: 'volando', workers: [{ nombre: 'a', estado: 7 }, { tipo: 'sin nombre' }, { nombre: 'b' }, { nombre: 'c' }, { nombre: 'd' }] }))!
  expect(raro.orquestador).toBe('unknown')
  expect(raro.workers.map((w) => w.nombre)).toEqual(['a', 'b', 'c'])
  expect(raro.workers[0]).toEqual({ nombre: 'a', tipo: '', estado: 'unknown', signo: '', texto: '', tiempo: '', skills: [] })
})

test('orqLive sólo es verdad con algo trabajando o bloqueado', () => {
  expect(orqLive(undefined)).toBe(false)
  expect(orqLive({ orquestador: 'idle', workers: [] })).toBe(false)
  expect(orqLive({ orquestador: 'working', workers: [] })).toBe(true)
  const w = (estado: any) => ({ orquestador: 'idle' as const, workers: [{ nombre: 'a', tipo: '', estado, signo: '', texto: '', tiempo: '', skills: [] }] })
  expect(orqLive(w('done'))).toBe(false)
  expect(orqLive(w('working'))).toBe(true)
  expect(orqLive(w('blocked'))).toBe(true)
})

test('el paquete baja del conector por el tronco y entra a la tarjeta, con un pulso de 3 celdas', () => {
  expect(orqPath(3, 2, 4)).toEqual([[3, 2], [3, 3], [3, 4], [4, 4], [5, 4]])
  expect(orqPath(3, 2, 11).slice(-3)).toEqual([[3, 11], [4, 11], [5, 11]])
  expect(orqPulse(6, 0)).toEqual([0])
  expect(orqPulse(6, 3)).toEqual([1, 2, 3])
  expect(orqPulse(6, 7)).toEqual([5])
  expect(orqPulse(6, 8)).toEqual([])
  expect(orqPulse(6, 10)).toEqual([0])
})

test('la barra de actividad va y vuelve, y el resumen cuenta por estado', () => {
  expect(orqBar(6, 0)).toBe('▰▰▰▰▱▱')
  expect(orqBar(6, 2)).toBe('▱▱▰▰▰▰')
  expect(orqBar(6, 3)).toBe('▱▰▰▰▰▱')
  expect(orqBar(6, 4)).toBe('▰▰▰▰▱▱')
  expect(orqBar(3, 5)).toBe('▰▰▰')
  expect(orqBar(0, 1)).toBe('')
  const w = (estado: any) => ({ nombre: estado, tipo: '', estado, signo: '', texto: '', tiempo: '', skills: [] })
  expect(orqResumen({ orquestador: 'idle', workers: [] })).toBe('sin workers')
  expect(orqResumen({ orquestador: 'idle', workers: [w('working'), w('working'), w('done'), w('done'), w('blocked'), w('idle')] })).toBe('2 trabajando · 1 te necesita · 2 listos · 1 en espera')
})

test('orqDraw: cartel arriba, tronco con una rama por worker y cada worker en su tarjeta', () => {
  const st = orqParse(JSON.stringify(ORQ_JSON))!
  const { rows, hits } = orqDraw(44, st, 0)
  expect(orqText(44, st)).toEqual([
    ' ╭─ ◆ orquestador ───────────────────── ⠋ ╮',
    ' │ pensando · 1 trabajando · 1 listo      │',
    ' ╰─┬──────────────────────────────────────╯',
    '   ┃',
    '   ┣━▶╭─ ● login ────────────────── 2 min ╮',
    '   ┃  │ coding · trabaja                  │',
    '   ┃  │ ▰▰▰▰▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱ │',
    '   ┃  │ ┄ git-workflow                    │',
    '   ┃  │ ┄ test-driven-fix                 │',
    '   ┃  ╰───────────────────────────────────╯',
    '   ┃',
    '   ┗━▶╭─ ✓ carrito ───────────── en 1 min ╮',
    '      │ review · terminó                  │',
    '      ╰───────────────────────────────────╯',
  ])
  expect(hits).toEqual([{ nombre: 'login', y: 4, x0: 9, x1: 16 }, { nombre: 'carrito', y: 11, x0: 9, x1: 18 }])
  expect(rows[4][9]).toEqual({ ch: '●', tone: 'work', bold: true })
  expect(rows[4][6].tone).toBe('work')
  expect(rows[11][6].tone).toBe('ok')
  expect(rows[5][8].tone).toBe('dim')
  expect(rows[5][17]).toEqual({ ch: 't', tone: 'work', bold: false })
  expect(rows[6][8].tone).toBe('work')
  expect(rows[7][8]).toEqual({ ch: '┄', tone: 'text', bold: false })
  expect(rows[8][8]).toEqual({ ch: '┄', tone: 'hot', bold: true })
  const largo = { ...st, workers: [{ ...st.workers[1], nombre: 'un-nombre-que-no-entra-ni-a-palos' }] }
  expect(orqText(30, largo)[4]).toBe('   ┗━▶╭─ ✓ un-nom… en 1 min ╮')
  expect(orqDraw(30, largo, 0).hits[0]).toEqual({ nombre: 'un-nombre-que-no-entra-ni-a-palos', y: 4, x0: 9, x1: 18 })
})

test('orqDraw: el cartel brilla mientras piensa, baja un paquete por worker que trabaja y el bloqueado parpadea', () => {
  const st = orqParse(JSON.stringify(ORQ_JSON))!
  const lit = (s: any, cuadro: number, tone: string) => orqDraw(44, s, cuadro).rows.flatMap((r, y) => r.flatMap((c, x) => (c.tone === tone && y > 2 ? [[x, y]] : [])))
  // Paquete de login: baja por el tronco (columna 3) y entra a la tarjeta por la fila 4.
  expect(lit(st, 1, 'pulse')).toEqual([[3, 3]])
  expect(orqDraw(44, st, 1).rows[3][3].ch).toBe('●')
  expect(lit(st, 4, 'pulse')).toEqual([[5, 4]])
  expect(lit(st, 4, 'tail')).toEqual([[3, 4], [4, 4]])
  expect(lit(st, 7, 'pulse')).toEqual([])
  // Brillo del cartel: tres celdas del borde, la última más fuerte.
  const borde = orqDraw(44, st, 0).rows.slice(0, 3).flatMap((r, y) => r.flatMap((c, x) => (c.tone === 'pulse' || c.tone === 'tail' ? [[x, y, c.tone]] : [])))
  // (3, 2) es el conector: de ahí sale el paquete de login.
  expect(borde).toEqual([[1, 0, 'tail'], [2, 0, 'tail'], [3, 0, 'pulse'], [3, 2, 'pulse']])
  const quieto = { ...st, orquestador: 'idle' as const, workers: [st.workers[1]] }
  expect(orqDraw(44, quieto, 0).rows.flat().some((c) => c.tone === 'pulse' || c.tone === 'tail')).toBe(false)
  const bloq = { ...st, workers: [{ ...st.workers[1], estado: 'blocked' as const }] }
  expect(orqText(44, bloq, 3)[6]).toBe('      │ ⚠ te necesita · tocá para ir      │')
  expect(orqDraw(44, bloq, 0).rows[4][9].tone).toBe('dim')
  expect(orqDraw(44, bloq, 3).rows[4][9].tone).toBe('bad')
  expect(orqDraw(44, bloq, 3).rows[4][6].tone).toBe('bad')
})

test('orqDraw sin datos, sin workers y con muchas skills', () => {
  expect(orqText(44, undefined)).toEqual([' ╭─ ◆ orquestador ────────────────────────╮', ' │ sin datos                              │', ' ╰────────────────────────────────────────╯'])
  expect(orqText(44, { orquestador: 'idle', workers: [] }).slice(1)).toEqual([
    ' │ sin workers                            │',
    ' ╰─┬──────────────────────────────────────╯',
    '   ┆',
    '   ┆  pedile algo al orquestador',
    '   ┆  y acá vas a ver el flujo',
  ])
  const sk = 'abcdef'.split('').map((nombre) => ({ nombre, cargada: false, reciente: false }))
  const txt = orqText(44, { orquestador: 'idle', workers: [{ nombre: 'a', tipo: '', estado: 'idle', signo: '', texto: '', tiempo: '', skills: sk }] })
  expect(txt.slice(4, 10).map((l) => l.slice(0, 15).trimEnd())).toEqual(['   ┗━▶╭─ a ────', '      │ ┄ a', '      │ ┄ b', '      │ ┄ c', '      │ ┄ +3 má', '      ╰────────'])
})

const orqSession = async ($: any, on: any, env: Record<string, string>, stdout: () => string, sesion = '') => {
  mock.env(on, { HOME: '/h', ...env })
  if (sesion) on('session.id', async () => ({ value: sesion }))
  mock.store(on)
  const clock = mock.clock(on)
  const asked: string[][] = []
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  on('process.run', async (_$: any, e: any) => {
    asked.push(e.argv)
    return e.argv[0] === '/x/estado' || e.argv[0] === 'orq' ? { value: { exitCode: 0, stdout: stdout(), stderr: '' } } : { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  return { m, clock, asked }
}

test('la sesión del orquestador arranca en la solapa ORQ: sólo solapas y flujo, que se refresca solo', async ($, on) => {
  let out = JSON.stringify(ORQ_JSON)
  const { m, clock, asked } = await orqSession($, on, { ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json' }, () => out)
  const estados = () => asked.filter((a) => a.join(' ') === '/x/estado --json').length
  expect(estados()).toBe(1)
  let text = JSON.stringify(await m.drawn())
  expect(await m.find({ key: 'flap-nerv' })).toBeDefined()
  expect(text).toContain('◆ ORQ')
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  expect(text).toContain('◆ orquestador')
  expect(text).toContain('login')
  expect(text).toContain('git-workflow')
  // La fila del botón sigue después del nombre: el borde y el tiempo de la tarjeta también se dibujan.
  expect(text).toContain('en 1 min')
  for (const k of ['g0n', 'tab-magi', 'tab-git', 'effort-foot']) expect(await m.find({ key: k })).toBeUndefined()
  expect(text).toMatch(/assets\/orq\/eva01\/\d\d\.png/)
  expect(text).not.toContain('g0n-img')
  expect(text.indexOf('flap-orq')).toBeLessThan(text.indexOf('orq-img'))
  expect(text.indexOf('orq-img')).toBeLessThan(text.indexOf('orq-flow'))
  expect(text).not.toContain('メルキオール')
  expect(text).not.toContain('EFFORT')
  await m.press({ key: 'orq-w-carrito' })
  expect(asked.some((a) => a.join(' ') === 'orq enfocar carrito')).toBe(true)
  out = 'roto'
  await clock.advance(1000)
  expect(estados()).toBe(2)
  text = JSON.stringify(await m.drawn())
  expect(text).toContain('sin datos')
  expect(text).not.toContain('login')
})

test('la solapa NERV muestra NERV entero sin flujo ni pedidos de estado, y ORQ vuelve con un pedido al entrar', async ($, on) => {
  const { m, clock, asked } = await orqSession($, on, { ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json' }, () => JSON.stringify(ORQ_JSON))
  const estados = () => asked.filter((a) => a[0] === '/x/estado').length
  await m.press({ key: 'flap-nerv' })
  let text = JSON.stringify(await m.drawn())
  expect(text).toContain('◆ NERV')
  expect(text).not.toContain('◆ ORQ')
  expect(await m.find({ key: 'orq-flow' })).toBeUndefined()
  expect(text).not.toContain('◆ orquestador')
  expect(text).toContain('メルキオール')
  expect(text).toContain('g0n-img')
  expect(text).not.toContain('orq-img')
  expect(await m.find({ key: 'tab-git' })).toBeDefined()
  expect(await m.find({ key: 'effort-foot' })).toBeDefined()
  const antes = estados()
  await clock.advance(3000)
  expect(estados()).toBe(antes)
  await m.press({ key: 'flap-orq' })
  expect(estados()).toBe(antes + 1)
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  expect(await m.find({ key: 'tab-git' })).toBeUndefined()
  await $.command.run({ command: 'nerv', args: 'git' })
  expect(await m.find({ key: 'orq-flow' })).toBeUndefined()
  expect(JSON.stringify(await m.drawn())).toContain('◆ GIT')
  await $.command.run({ command: 'nerv', args: 'orq' })
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
})

test('solapas: arriba sólo NERV | ORQ; adentro de ORQ, FLUJO | MODELOS con FLUJO siempre por defecto', async ($, on) => {
  const { m, asked } = await orqSession($, on, { ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json' }, () => JSON.stringify(ORQ_JSON))
  const fila = (tree: any, key: string) => JSON.stringify(ytFind(tree, (k) => k === key)[0] ?? null)
  let tree = await m.drawn()
  // Arriba: dos solapas, ORQ marcada; MODELOS ya no está ahí.
  expect(await m.find({ key: 'flap-nerv' })).toBeDefined()
  expect(await m.find({ key: 'flap-modelos' })).toBeUndefined()
  expect(fila(tree, 'flaps')).toContain('◆ ORQ')
  expect(fila(tree, 'flaps')).not.toContain('MODELOS')
  // Adentro: FLUJO (marcada, la de arranque) y MODELOS, numeradas como las de NERV.
  expect(fila(tree, 'orqtabs')).toContain('◆ FLUJO')
  expect(fila(tree, 'orqtabs')).toContain('MODELOS')
  expect(fila(tree, 'orqtabs')).not.toContain('◆ MODELOS')
  expect((await m.find({ key: 'orqtab-flujo' })).props.hotkey).toBe('1')
  expect((await m.find({ key: 'orqtab-modelos' })).props.hotkey).toBe('2')
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  await m.press({ key: 'orqtab-modelos' })
  tree = await m.drawn()
  expect(fila(tree, 'orqtabs')).toContain('◆ MODELOS')
  expect(fila(tree, 'flaps')).toContain('◆ ORQ')
  expect(await m.find({ key: 'orq-flow' })).toBeUndefined()
  expect(asked.some((a) => a.join(' ') === 'orq modelos --json')).toBe(true)
  await m.press({ key: 'orqtab-flujo' })
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  // Salir a NERV y volver a ORQ abre siempre FLUJO, aunque la última vez quedó en MODELOS.
  await m.press({ key: 'orqtab-modelos' })
  await m.press({ key: 'flap-nerv' })
  expect(await m.find({ key: 'orqtabs' })).toBeUndefined()
  await m.press({ key: 'flap-orq' })
  expect(fila(await m.drawn(), 'orqtabs')).toContain('◆ FLUJO')
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  await m.press({ key: 'orqtab-modelos' })
  await $.command.run({ command: 'nerv', args: 'orq' })
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
})

test('en una superficie sin imagen la solapa ORQ muestra el flujo sin cartel', async ($, on) => {
  const { m } = await orqSession($, on, { ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json' }, () => JSON.stringify(ORQ_JSON))
  await m.unmount()
  const d: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'desktop', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const text = JSON.stringify(await d.drawn())
  expect(text).not.toContain('orq-img')
  expect(text).toContain('◆ ORQ')
  expect(text).toContain('◆ orquestador')
  expect(text).toContain('login')
})

test('en cualquier sesión, si orq contesta aparecen las solapas: arranca en NERV y el estado se pide sólo al entrar a ORQ', async ($, on) => {
  const { m, clock, asked } = await orqSession($, on, {}, () => JSON.stringify(ORQ_JSON))
  const estados = () => asked.filter((a) => a.join(' ') === 'orq estado --json').length
  await clock.advance(3000)
  expect(estados()).toBe(1)
  expect(await m.find({ key: 'flap-orq' })).toBeDefined()
  // Arriba sólo NERV | ORQ: MODELOS vive adentro de ORQ.
  expect(await m.find({ key: 'flap-modelos' })).toBeUndefined()
  expect(await m.find({ key: 'orqtabs' })).toBeUndefined()
  expect(await m.find({ key: 'orq-flow' })).toBeUndefined()
  let text = JSON.stringify(await m.drawn())
  expect(text).toContain('◆ NERV')
  expect(text).toContain('メルキオール')
  await $.command.run({ command: 'nerv', args: 'orq' })
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  expect(estados()).toBe(2)
  text = JSON.stringify(await m.drawn())
  expect(text).toContain('◆ orquestador')
  expect(text).toContain('login')
})

test('en la Herdr app el cartel de ORQ queda quieto y guarda su lugar mientras carga', async ($, on) => {
  const leidos: string[] = []
  // PNG mínimo de 1x1 (la cabecera tiene que ser de PNG de verdad).
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
  on('fs.read', async (_$: any, e: any) => {
    leidos.push(e.path)
    return e.path.endsWith('.png') ? { value: { base64: PNG } } : { value: '' }
  })
  const { m, clock } = await orqSession($, on, { ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json', HC_TERMINAL_ID: 't1' }, () => JSON.stringify(ORQ_JSON))
  expect(await m.find({ key: 'orq-banner' })).toBeDefined()
  const fuentes = new Set<string>()
  for (let i = 0; i < 12; i++) {
    await clock.advance(140)
    expect(await m.find({ key: 'orq-banner' })).toBeDefined()
    for (const f of leidos.filter((x) => x.includes('/assets/orq/'))) fuentes.add(f)
  }
  expect([...fuentes].map((f) => f.split('/').pop())).toEqual(['00.png'])
})

test('cada sesión pide sólo sus workers y es su propio orquestador', async ($, on) => {
  const { m, clock, asked } = await orqSession($, on, {}, () => JSON.stringify({ ...ORQ_JSON, orquestador: 'idle' }), 'ses-1')
  await clock.advance(3000)
  await $.command.run({ command: 'nerv', args: 'orq' })
  const pedidos = asked.filter((a) => a[0] === 'orq')
  expect(pedidos.length).toBeGreaterThan(0)
  for (const a of pedidos) expect(a).toEqual(['orq', 'estado', '--json', '--sesion', 'ses-1'])
  expect(JSON.stringify(await m.drawn())).toContain('login')
})

test('orqVista: en modo propio el orquestador piensa cuando la sesión trabaja; con comando propio no se toca', () => {
  const st = orqParse(JSON.stringify({ ...ORQ_JSON, orquestador: 'working' }))!
  expect(orqVista(st, true, false)!.orquestador).toBe('idle')
  expect(orqVista(st, true, true)!.orquestador).toBe('working')
  expect(orqVista({ ...st, orquestador: 'idle' }, false, true)!.orquestador).toBe('idle')
  expect(orqVista(undefined, true, true)).toBeUndefined()
})

const orqApagado = async ($: any, on: any, env: Record<string, string>, out: string) => {
  const { m, clock, asked } = await orqSession($, on, env, () => out)
  await clock.advance(3000)
  await $.command.run({ command: 'nerv', args: 'orq' })
  for (const k of ['flaps', 'flap-orq', 'orqtabs', 'orq-flow']) expect(await m.find({ key: k })).toBeUndefined()
  const text = JSON.stringify(await m.drawn())
  expect(text).not.toContain('◆ orquestador')
  expect(text).not.toContain('assets/orq')
  expect(text).toContain('メルキオール')
  return asked
}

test('sin orq que conteste no hay solapas ni flujo y /nerv orq no hace nada', async ($, on) => {
  await orqApagado($, on, {}, 'no hay orq')
})

test('con NERV_ORQ=0 no hay solapas ni se le pregunta a orq', async ($, on) => {
  const asked = await orqApagado($, on, { NERV_ORQ: '0' }, JSON.stringify(ORQ_JSON))
  expect(asked.some((a: string[]) => a[0] === 'orq')).toBe(false)
})

// MODELOS del orquestador con un orq simulado: `orq modelos --json` según el contrato y set/reset con el código que se pida.
const OM_JSON = {
  tipos: ['backend', 'coding', 'frontend'],
  efforts: ['auto', 'low', 'medium', 'high', 'xhigh', 'max'],
  config: {
    '*': { modelo: 'sonnet', effort: 'medium', origen: 'tipo' },
    backend: { modelo: 'gon/claude-opus-5-5', effort: 'high', origen: 'tipo' },
    coding: { modelo: 'sonnet', effort: 'medium', origen: 'default' },
    frontend: { modelo: 'wibond/claude-opus-5-5', effort: '', origen: 'tipo' },
  },
  aliases: ['opus', 'sonnet', 'haiku', 'fable'],
}
const OM_IDS = ['gon/claude-opus-5-5', 'gon/claude-sonnet-5-5', 'gon/claude-opus-4-8', 'gon/claude-haiku-5-5', 'gon/claude-fable-5-2', 'gon/claude-3-5-haiku-20241022', 'wibond/claude-opus-5-5', 'ag3/gemini-3.8-flash-high', 'claude-sonnet-5', ...Array.from({ length: 13 }, (_, i) => `nan/m${i}`)]
// Perfiles simulados con estado, como los guarda orq: usar/guardar/duplicar/borrar cambian lo que se relee después.
const OP_FABRICA = [
  { nombre: 'turbo', descripcion: 'Lo más rápido.', config: {} },
  { nombre: 'barato', descripcion: 'Barato: Gemini construye.', config: {} },
  { nombre: 'solo-claude', descripcion: 'Opus, Sonnet y Haiku.', config: {} },
]
type OpEstado = { activo: string | null; modificado: boolean; mios: string[] }
const omSession = async ($: any, on: any, opts: { code?: number; stderr?: string; json?: any; perfiles?: Partial<OpEstado>; nombre?: string; aviso?: string; perfilesRoto?: boolean; fabrica?: any[]; fallaEn?: string } = {}) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  const clock = mock.clock(on)
  const asked: string[][] = []
  const pedidos: any[] = []
  const st: OpEstado = { activo: 'turbo', modificado: false, mios: ['mio'], ...opts.perfiles }
  const fabrica = opts.fabrica ?? OP_FABRICA
  const fab = (n: string) => fabrica.some((p) => p.nombre === n)
  const perfilesJson = () => ({ activo: st.activo, modificado: st.modificado, fabrica, mios: st.mios.map((nombre) => ({ nombre, config: {} })) })
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  // $.ui.ask llega como la herramienta AskUserQuestion: se contesta con el nombre pedido o el sugerido.
  on('tool.call', { tool: 'AskUserQuestion' }, (_$: any, e: any) => {
    const q = e.questions[0]
    pedidos.push({ question: q.question, options: q.options.map((o: any) => o.label) })
    return { result: { answers: { [q.question]: opts.nombre ?? q.options[0].label } } }
  })
  on('fs.read', async () => ({ value: '' }))
  on('process.run', async (_$: any, e: any) => {
    const a: string[] = e.argv
    asked.push(a)
    const ok = (stdout: string) => ({ value: { exitCode: 0, stdout, stderr: '' } })
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return ok(JSON.stringify({ data: OM_IDS.map((id) => ({ id })) }))
    if (a[0] === 'orq' && a[1] === 'estado') return ok(JSON.stringify(ORQ_JSON))
    if (a.join(' ') === 'orq modelos --json') return ok(JSON.stringify(opts.json ?? { ...OM_JSON, perfil: { activo: st.activo, modificado: st.modificado } }))
    if (a.join(' ') === 'orq perfiles --json') return ok(opts.perfilesRoto ? 'no es el contrato' : JSON.stringify(perfilesJson()))
    if (a[0] === 'orq' && a[1] === 'perfiles') {
      const no = (code: number, error: string) => ({ value: { exitCode: code, stdout: JSON.stringify({ ok: false, error }), stderr: error } })
      const [, , verbo, x, y] = a
      if (verbo === 'usar') {
        if (!fab(x) && !st.mios.includes(x)) return no(2, `No existe el perfil '${x}'.`)
        Object.assign(st, { activo: x, modificado: false })
      } else if (verbo === 'guardar') {
        if (fab(x)) return no(3, `'${x}' es un perfil de fábrica: no se puede pisar. Usá otro nombre.`)
        if (!st.mios.includes(x)) st.mios.push(x)
        Object.assign(st, { activo: x, modificado: false })
      } else if (verbo === 'duplicar') {
        if (fab(y) || st.mios.includes(y)) return no(3, `'${y}' ya existe.`)
        st.mios.push(y)
      } else if (verbo === 'borrar') {
        if (!st.mios.includes(x)) return no(2, `No existe el perfil propio '${x}'.`)
        st.mios = st.mios.filter((n) => n !== x)
        if (st.activo === x) st.activo = null
      } else return no(1, 'verbo raro')
      return ok(JSON.stringify({ ok: true, perfil: x, activo: st.activo, ...(opts.aviso ? { aviso: opts.aviso } : {}) }))
    }
    if (a[0] === 'orq' && a[1] === 'modelos' && (a[2] === 'set' || a[2] === 'reset')) {
      // Con uno de fábrica activo, tocar un modelo lo deja "modificado" (contrato 3).
      if (opts.fallaEn === a[3]) return { value: { exitCode: 2, stdout: '', stderr: `No existe el tipo de worker '${a[3]}'.` } }
      if (!opts.code && st.activo && fab(st.activo)) st.modificado = true
      return opts.code ? { value: { exitCode: opts.code, stdout: '', stderr: opts.stderr || '' } } : ok(JSON.stringify({ ok: true, tipo: a[3] }))
    }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await clock.advance(3000)
  const hasta = async (key: string) => {
    for (let i = 0; i < 50 && !(await m.find({ key })); i++) await new Promise((r) => setTimeout(r, 10))
    expect(await m.find({ key })).toBeDefined()
  }
  const texto = async () => JSON.stringify(await m.drawn())
  return { m, asked, hasta, texto, clock, st, pedidos }
}
const opRuns = (asked: string[][]) => asked.filter((a) => a[0] === 'orq' && a[1] === 'perfiles' && a[2] !== '--json')
const lecturas = (asked: string[][], que: 'modelos' | 'perfiles') => asked.filter((a) => a.join(' ') === `orq ${que} --json`).length
// Espera a que el aviso del perfil diga algo distinto de "… guardando".
const opListo = async (texto: () => Promise<string>, aguja: string) => {
  for (let i = 0; i < 80 && !(await texto()).includes(aguja); i++) await new Promise((r) => setTimeout(r, 10))
  expect(await texto()).toContain(aguja)
}
const enModelos = async (m: any, hasta: (k: string) => Promise<void>) => {
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('op-p-turbo')
  await hasta('om-t-backend')
}
const omRuns = (asked: string[][], verbo: string) => asked.filter((a) => a[0] === 'orq' && a[1] === 'modelos' && a[2] === verbo)

test('orqModelosParse lee el contrato y completa lo que falta; orqMdlCuentas deja sólo las cuentas con prefijo', () => {
  const p = orqModelosParse(JSON.stringify(OM_JSON))!
  expect(p.tipos).toEqual(['backend', 'coding', 'frontend'])
  expect(p.config.backend).toEqual({ modelo: 'gon/claude-opus-5-5', effort: 'high', origen: 'tipo' })
  expect(p.config.frontend.effort).toBe('')
  const flaco = orqModelosParse(JSON.stringify({ tipos: ['a', '*'], config: { a: { origen: 'raro' } } }))!
  expect(flaco.tipos).toEqual(['a'])
  expect(flaco.efforts).toEqual(['auto', 'low', 'medium', 'high', 'xhigh', 'max'])
  expect(flaco.aliases).toEqual(['opus', 'sonnet', 'haiku', 'fable'])
  expect(flaco.config.a).toEqual({ modelo: '', effort: '', origen: 'ninguno' })
  expect(orqModelosParse('nada')).toBeUndefined()
  expect(orqModelosParse('{"config":{}}')).toBeUndefined()
  expect(orqModelosSet('*', 'opus', 'auto')).toEqual(['orq', 'modelos', 'set', '*', '--modelo', 'opus', '--effort', 'auto'])
  expect(orqMdlCuentas(['nan/a', 'claude-sonnet-5', 'wibond/x']).map((g) => g.prefix)).toEqual(['nan', 'wibond'])
  expect(orqMdlError({ exitCode: 3, stderr: 'effort inválido: mucho\nmás' })).toBe('✗ error de orq (código 3): effort inválido: mucho')
  expect(orqMdlError({ exitCode: 1, stdout: '{"ok":false,"error":"no hay archivo"}' })).toBe('✗ error de orq (código 1): no hay archivo')
  expect(orqMdlError({ exitCode: 2 })).toBe('✗ error de orq (código 2)')
})

test('MODELOS de orq: la lista muestra cada tipo con su modelo, effort y de dónde sale', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on)
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-backend')
  expect(asked.some((a) => a.join(' ') === 'orq modelos --json')).toBe(true)
  const text = await texto()
  expect(text).toContain('◆ MODELOS')
  expect(await m.find({ key: 'orq-flow' })).toBeUndefined()
  expect(await m.find({ key: 'tab-magi' })).toBeUndefined()
  expect(text).toContain('* default para todos')
  expect(text.indexOf('om-t-*')).toBeLessThan(text.indexOf('om-t-backend'))
  for (const s of ['gon/claude-opus-5-5 · high', 'sonnet · medium', 'propio', 'default', '⚠ wibond/claude-opus-5-5 · auto']) expect(text).toContain(s)
  // Volver a ORQ deja ver el flujo de nuevo.
  await m.press({ key: 'flap-orq' })
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  expect(await m.find({ key: 'om-list' })).toBeUndefined()
})

test('MODELOS de orq: cuenta → modelo → effort termina en el argv exacto de orq modelos set y vuelve a la lista', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on)
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-coding')
  await m.press({ key: 'om-t-coding' })
  await hasta('om-c-gon')
  let text = await texto()
  expect(text).toContain('paso 1 · cuenta')
  expect(text).toContain('Claude (tu plan)')
  expect(text).toContain('opus · sonnet · haiku · fable')
  for (const k of ['om-c-claude', 'om-c-wibond', 'om-c-ag3', 'om-c-nan']) expect(await m.find({ key: k })).toBeDefined()
  // Los ids sin prefijo no son una cuenta del CPAM: orq los correría con el plan de Claude.
  expect(text).not.toContain('om-c-claude-sonnet')
  // coding sale del default: no hay nada propio que borrar.
  expect(await m.find({ key: 'om-reset' })).toBeUndefined()
  await m.press({ key: 'om-c-gon' })
  text = await texto()
  expect(text).toContain('paso 2 · modelo')
  expect(await m.find({ key: 'om-q' })).toBeUndefined()
  await m.press({ key: 'om-m-gon/claude-sonnet-5-5' })
  text = await texto()
  expect(text).toContain('paso 3 · effort')
  for (const lvl of ['auto', 'low', 'medium', 'high', 'xhigh', 'max']) expect(await m.find({ key: 'om-e-' + lvl })).toBeDefined()
  // ‹ volver retrocede un paso por vez.
  await m.press({ key: 'om-back' })
  expect(await texto()).toContain('paso 2 · modelo')
  await m.press({ key: 'om-m-gon/claude-sonnet-5-5' })
  await m.press({ key: 'om-e-xhigh' })
  await hasta('om-list')
  expect(omRuns(asked, 'set')).toEqual([['orq', 'modelos', 'set', 'coding', '--modelo', 'gon/claude-sonnet-5-5', '--effort', 'xhigh']])
  text = await texto()
  expect(text).toContain('✓ guardado: coding → gon/claude-sonnet-5-5 · xhigh')
  // Después de guardar relee lo que quedó.
  expect(asked.filter((a) => a.join(' ') === 'orq modelos --json').length).toBeGreaterThanOrEqual(2)
  // Con el plan de Claude: los alias, y "* default para todos" guarda en "*".
  await m.press({ key: 'om-t-*' })
  await m.press({ key: 'om-c-claude' })
  for (const a of ['opus', 'sonnet', 'haiku', 'fable']) expect(await m.find({ key: 'om-m-' + a })).toBeDefined()
  await m.press({ key: 'om-m-opus' })
  await m.press({ key: 'om-e-auto' })
  await hasta('om-list')
  expect(omRuns(asked, 'set')[1]).toEqual(['orq', 'modelos', 'set', '*', '--modelo', 'opus', '--effort', 'auto'])
})

test('MODELOS de orq: una cuenta con muchos modelos trae el filtro y ‹ volver desde la cuenta vuelve a la lista', async ($, on) => {
  const { m, hasta, texto } = await omSession($, on)
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-backend')
  await m.press({ key: 'om-t-backend' })
  await hasta('om-c-nan')
  await m.press({ key: 'om-c-nan' })
  expect(await m.find({ key: 'om-q' })).toBeDefined()
  expect(await m.find({ key: 'om-m-nan/m12' })).toBeDefined()
  await m.press({ key: 'om-back' })
  expect(await texto()).toContain('paso 1 · cuenta')
  await m.press({ key: 'om-back' })
  expect(await m.find({ key: 'om-list' })).toBeDefined()
})

test('MODELOS de orq: un tipo con config propia tiene "volver al default", que corre orq modelos reset', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on)
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-backend')
  await m.press({ key: 'om-t-backend' })
  expect(await texto()).toContain('volver al default')
  await m.press({ key: 'om-reset' })
  await hasta('om-list')
  expect(omRuns(asked, 'reset')).toEqual([['orq', 'modelos', 'reset', 'backend']])
  expect(omRuns(asked, 'set')).toEqual([])
  expect(await texto()).toContain('✓ backend: vuelve al default')
})

test('MODELOS de orq: si orq sale con código distinto de 0 avisa el error y no dice guardado', async ($, on) => {
  const { m, hasta, texto } = await omSession($, on, { code: 3, stderr: 'effort inválido' })
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-backend')
  await m.press({ key: 'om-t-backend' })
  await hasta('om-c-ag3')
  await m.press({ key: 'om-c-ag3' })
  await m.press({ key: 'om-m-ag3/gemini-3.8-flash-high' })
  await m.press({ key: 'om-e-max' })
  await hasta('om-list')
  const text = await texto()
  expect(text).toContain('✗ error de orq (código 3): effort inválido')
  expect(text).not.toContain('✓ guardado')
})

test('MODELOS de orq: la cuenta wibond avisa en rojo que es la de TRABAJO en cada paso', async ($, on) => {
  const { m, hasta, texto } = await omSession($, on)
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-coding')
  await m.press({ key: 'om-t-coding' })
  await hasta('om-c-wibond')
  let text = await texto()
  expect(text).toContain('⚠ usa la cuenta de TRABAJO (Wibond)')
  expect(text).toContain('Wibond (trabajo)')
  await m.press({ key: 'om-c-wibond' })
  expect(await texto()).toContain('cuenta de TRABAJO')
  await m.press({ key: 'om-m-wibond/claude-opus-5-5' })
  text = await texto()
  expect(text).toContain('paso 3 · effort')
  expect(text).toContain('cuenta de TRABAJO')
  // En otra cuenta el aviso no aparece.
  await m.press({ key: 'om-back' })
  await m.press({ key: 'om-back' })
  await m.press({ key: 'om-c-gon' })
  expect(await texto()).not.toContain('cuenta de TRABAJO')
})

test('MODELOS de orq: si orq modelos --json no contesta lo dice en vez de quedarse en blanco', async ($, on) => {
  const { m, texto } = await omSession($, on, { json: 'no es el contrato' })
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  for (let i = 0; i < 50 && !(await texto()).includes('no contestó'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(await texto()).toContain('✗ orq modelos --json no contestó')
})

test('orqPerfilesParse lee el contrato y descarta lo que no entiende; orqPerfilLibre no pisa nombres', () => {
  const p = orqPerfilesParse(JSON.stringify({ activo: 'turbo', modificado: true, fabrica: OP_FABRICA, mios: [{ nombre: 'mio', config: {} }, { config: {} }] }))!
  expect(p.activo).toBe('turbo')
  expect(p.modificado).toBe(true)
  expect(p.fabrica.map((x) => x.nombre)).toEqual(['turbo', 'barato', 'solo-claude'])
  expect(p.fabrica[0].descripcion).toBe('Lo más rápido.')
  expect(p.mios).toEqual([{ nombre: 'mio', descripcion: '' }])
  const flaco = orqPerfilesParse(JSON.stringify({ activo: null, fabrica: [] }))!
  expect(flaco).toEqual({ activo: null, modificado: false, fabrica: [], mios: [] })
  expect(orqPerfilesParse('nada')).toBeUndefined()
  expect(orqPerfilesParse('{"activo":"x"}')).toBeUndefined()
  expect(orqPerfilArgv('duplicar', 'turbo', 'turbo-copia')).toEqual(['orq', 'perfiles', 'duplicar', 'turbo', 'turbo-copia'])
  expect(orqPerfilLibre('mio', ['mio', 'mio-2'])).toBe('mio-3')
  expect(orqPerfilLibre('turbo-copia', ['turbo'])).toBe('turbo-copia')
  expect(orqModelosParse(JSON.stringify({ ...OM_JSON, perfil: { activo: 'barato', modificado: true } }))!.perfil).toEqual({ activo: 'barato', modificado: true })
  expect(orqModelosParse(JSON.stringify({ ...OM_JSON, perfil: { activo: null } }))!.perfil).toEqual({ activo: null, modificado: false })
  expect(orqModelosParse(JSON.stringify(OM_JSON))!.perfil).toBeUndefined()
})

test('PERFILES de orq: arriba de los tipos, fábrica y míos como chips, el activo con ● y su descripción', async ($, on) => {
  const { m, asked, hasta, texto, clock } = await omSession($, on)
  await enModelos(m, hasta)
  const text = await texto()
  expect(lecturas(asked, 'perfiles')).toBeGreaterThanOrEqual(1)
  expect(text.indexOf('op-perfiles')).toBeLessThan(text.indexOf('om-list'))
  for (const s of ['◈ PERFIL · turbo', 'FÁBRICA', ' · 3', 'MÍOS', ' · 1', '● turbo', 'Lo más rápido.', '+ guardar como…', '⧉ duplicar', '✕ borrar']) expect(text).toContain(s)
  for (const k of ['op-p-turbo', 'op-p-barato', 'op-p-solo-claude', 'op-p-mio', 'op-del-mio', 'op-save', 'op-dup']) expect(await m.find({ key: k })).toBeDefined()
  // Los de fábrica no se borran.
  expect(await m.find({ key: 'op-del-turbo' })).toBeUndefined()
  expect(text).not.toContain('(modificado)')
  expect(text).not.toContain('● barato')
  // Con la pestaña a la vista y sin tocar nada, no se vuelve a preguntar a orq.
  const antes = [lecturas(asked, 'perfiles'), lecturas(asked, 'modelos')]
  await clock.advance(5000)
  expect([lecturas(asked, 'perfiles'), lecturas(asked, 'modelos')]).toEqual(antes)
})

test('PERFILES de orq: "(modificado)" sale de orq modelos --json y tocar el activo lo vuelve a usar', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on, { perfiles: { activo: 'barato', modificado: true } })
  await enModelos(m, hasta)
  expect(await texto()).toContain('(modificado)')
  expect(await texto()).toContain('● barato')
  await m.press({ key: 'op-p-barato' })
  await opListo(texto, '✓ usando barato')
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'usar', 'barato']])
  expect(await texto()).not.toContain('(modificado)')
})

test('PERFILES de orq: cambiar un modelo con un perfil de fábrica activo lo muestra (modificado) al volver a la lista', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on)
  await enModelos(m, hasta)
  const perfilesAntes = lecturas(asked, 'perfiles')
  await m.press({ key: 'om-t-backend' })
  await hasta('om-c-claude')
  await m.press({ key: 'om-c-claude' })
  await m.press({ key: 'om-m-opus' })
  await m.press({ key: 'om-e-high' })
  await hasta('om-list')
  await opListo(texto, '(modificado)')
  expect(await texto()).toContain('● turbo')
  // Alcanza con releer orq modelos --json: trae el perfil activo y si se tocó.
  expect(lecturas(asked, 'perfiles')).toBe(perfilesAntes)
})

test('PERFILES de orq: usar corre el argv exacto, relee modelos y perfiles y marca el nuevo activo', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on, { aviso: 'No pude verificar los modelos: el CPAM no respondió.' })
  await enModelos(m, hasta)
  const antes = [lecturas(asked, 'modelos'), lecturas(asked, 'perfiles')]
  await m.press({ key: 'op-p-solo-claude' })
  await opListo(texto, '✓ usando solo-claude')
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'usar', 'solo-claude']])
  expect(lecturas(asked, 'modelos')).toBeGreaterThan(antes[0])
  expect(lecturas(asked, 'perfiles')).toBeGreaterThan(antes[1])
  const text = await texto()
  expect(text).toContain('● solo-claude')
  expect(text).not.toContain('● turbo')
  expect(text).toContain('⚠ No pude verificar los modelos')
})

test('PERFILES de orq: + guardar como… pide el nombre, guarda y lo deja activo', async ($, on) => {
  const { m, asked, hasta, texto, pedidos } = await omSession($, on)
  await enModelos(m, hasta)
  await m.press({ key: 'op-save' })
  await opListo(texto, '✓ guardado como turbo-mio (activo)')
  expect(pedidos[0].options).toEqual(['turbo-mio', 'Cancelar'])
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'guardar', 'turbo-mio']])
  const text = await texto()
  expect(text).toContain('● turbo-mio')
  expect(text).toContain(' · 2')
  expect(await m.find({ key: 'op-del-turbo-mio' })).toBeDefined()
})

test('PERFILES de orq: guardar con Cancelar no corre nada', async ($, on) => {
  const c = await omSession($, on, { nombre: 'Cancelar' })
  await enModelos(c.m, c.hasta)
  await c.m.press({ key: 'op-save' })
  await new Promise((r) => setTimeout(r, 30))
  expect(opRuns(c.asked)).toEqual([])
  expect(await c.texto()).not.toContain('✓')
})

test('PERFILES de orq: guardar sobre un nombre de fábrica avisa el error de orq y no dice guardado', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on, { nombre: 'barato' })
  await enModelos(m, hasta)
  await m.press({ key: 'op-save' })
  await opListo(texto, '✗ error de orq (código 3)')
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'guardar', 'barato']])
  const text = await texto()
  expect(text).toContain('es un perfil de fábrica')
  expect(text).not.toContain('✓ guardado')
  expect(text).toContain('● turbo')
})

test('PERFILES de orq: ⧉ duplicar copia el activo a uno propio sin activarlo', async ($, on) => {
  const { m, asked, hasta, texto, pedidos } = await omSession($, on)
  await enModelos(m, hasta)
  await m.press({ key: 'op-dup' })
  await opListo(texto, '✓ duplicado: turbo → turbo-copia')
  expect(pedidos[0].options[0]).toBe('turbo-copia')
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'duplicar', 'turbo', 'turbo-copia']])
  expect(await m.find({ key: 'op-p-turbo-copia' })).toBeDefined()
  expect(await texto()).toContain('● turbo')
  expect(await texto()).not.toContain('● turbo-copia')
})

test('PERFILES de orq: borrar pide un segundo toque; otro botón en el medio cancela la confirmación', async ($, on) => {
  const { m, asked, hasta, texto, st } = await omSession($, on, { perfiles: { activo: 'mio', mios: ['mio', 'otro'] } })
  await enModelos(m, hasta)
  await m.press({ key: 'op-del-otro' })
  let text = await texto()
  expect(opRuns(asked)).toEqual([])
  expect(text).toContain('✕ ¿seguro?')
  expect(text).toContain('tocá ✕ otra vez para borrar otro')
  // Tocar el ✕ de otro perfil cambia cuál se confirma, sin borrar nada.
  await m.press({ key: 'op-del-mio' })
  expect(opRuns(asked)).toEqual([])
  expect(await texto()).toContain('tocá ✕ otra vez para borrar mio')
  // Usar un perfil en el medio cancela: el próximo ✕ vuelve a pedir confirmación.
  await m.press({ key: 'op-p-barato' })
  await opListo(texto, '✓ usando barato')
  await m.press({ key: 'op-del-mio' })
  expect(opRuns(asked).filter((a) => a[2] === 'borrar')).toEqual([])
  await m.press({ key: 'op-del-mio' })
  await opListo(texto, '✓ borrado: mio')
  expect(opRuns(asked).filter((a) => a[2] === 'borrar')).toEqual([['orq', 'perfiles', 'borrar', 'mio']])
  expect(st.mios).toEqual(['otro'])
  text = await texto()
  expect(await m.find({ key: 'op-p-mio' })).toBeUndefined()
  expect(text).not.toContain('tocá ✕ otra vez')
})

test('PERFILES de orq: borrar el activo lo deja sin perfil y sin ⧉ duplicar', async ($, on) => {
  const { m, hasta, texto } = await omSession($, on, { perfiles: { activo: 'mio' } })
  await enModelos(m, hasta)
  await m.press({ key: 'op-del-mio' })
  await m.press({ key: 'op-del-mio' })
  await opListo(texto, '✓ borrado: mio')
  const text = await texto()
  expect(text).toContain('sin perfil')
  expect(text).toContain('◈ PERFIL · ninguno')
  expect(text).toContain('ninguno todavía')
  expect(await m.find({ key: 'op-dup' })).toBeUndefined()
})

test('PERFILES de orq: si orq perfiles --json no contesta lo dice y la lista de tipos sigue andando', async ($, on) => {
  const { m, hasta, texto } = await omSession($, on, { perfilesRoto: true })
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  await hasta('om-t-backend')
  await opListo(texto, '✗ orq perfiles --json no contestó')
  expect(await m.find({ key: 'op-save' })).toBeUndefined()
  await m.press({ key: 'om-t-backend' })
  await hasta('om-c-gon')
})

// Atajos de un click: chips de modelo y effort en cada fila, filas por rol y perfiles agrupados.
const label = async (m: any, key: string) => String((await m.find({ key }))?.props?.label ?? '')
const notaLista = async (texto: () => Promise<string>, aguja: string) => opListo(texto, aguja)

test('orqMdlRapidos: los 4 de la misma cuenta, el más nuevo de cada uno; sin cuenta, los alias', () => {
  const ids = [...OM_IDS, 'ag3/claude-opus-4-6-thinking', 'ag3/claude-sonnet-4-6', 'gon/claude-opus-5-5-thinking']
  expect(orqMdlRapidos('gon/claude-opus-4-8', ids, ['opus', 'sonnet', 'haiku', 'fable'])).toEqual([
    { id: 'gon/claude-opus-5-5', label: 'opus' },
    { id: 'gon/claude-sonnet-5-5', label: 'sonnet' },
    { id: 'gon/claude-haiku-5-5', label: 'haiku' },
    { id: 'gon/claude-fable-5-2', label: 'fable' },
  ])
  expect(orqMdlRapidos('ag3/gemini-3.8-flash-high', ids, [])).toEqual([
    { id: 'ag3/claude-opus-4-6-thinking', label: 'opus' },
    { id: 'ag3/claude-sonnet-4-6', label: 'sonnet' },
  ])
  expect(orqMdlRapidos('nan/m1', ids, ['opus'])).toEqual([])
  for (const m of ['sonnet', 'claude-opus-5', '']) expect(orqMdlRapidos(m, ids, ['opus', 'sonnet']).map((x) => x.id)).toEqual(['opus', 'sonnet'])
  expect(orqMdlCuentaComun(['gon/a', 'sonnet', 'gon/b', 'ag3/c'])).toBe('gon')
  expect(orqMdlCuentaComun(['sonnet', 'gon/b'])).toBe('')
  expect(orqModelosSetUno('*', 'effort', 'low')).toEqual(['orq', 'modelos', 'set', '*', '--effort', 'low'])
})

test('MODELOS de orq: un click en un effort corre orq modelos set <tipo> --effort y relee', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on)
  await enModelos(m, hasta)
  // El actual va con ◆; los demás sin. Sin "auto" en los chips; medium se lee "med".
  expect(await label(m, 'om-q-backend-e-high')).toBe('◆ high')
  expect(await label(m, 'om-q-backend-e-max')).toBe('max')
  expect(await label(m, 'om-q-coding-e-medium')).toBe('◆ med')
  expect(await m.find({ key: 'om-q-coding-e-auto' })).toBeUndefined()
  for (const lvl of ['low', 'medium', 'high', 'xhigh', 'max']) expect(await m.find({ key: 'om-q-*-e-' + lvl })).toBeDefined()
  const antes = lecturas(asked, 'modelos')
  await m.press({ key: 'om-q-coding-e-xhigh' })
  await notaLista(texto, '✓ coding · effort xhigh')
  expect(omRuns(asked, 'set')).toEqual([['orq', 'modelos', 'set', 'coding', '--effort', 'xhigh']])
  expect(lecturas(asked, 'modelos')).toBeGreaterThan(antes)
  // Sigue en la lista: no abre el flujo de cuenta → modelo → effort.
  expect(await m.find({ key: 'om-list' })).toBeDefined()
  await m.press({ key: 'om-q-*-e-low' })
  await notaLista(texto, '✓ default · effort low')
  expect(omRuns(asked, 'set')[1]).toEqual(['orq', 'modelos', 'set', '*', '--effort', 'low'])
})

test('MODELOS de orq: un click en un modelo rápido corre orq modelos set <tipo> --modelo y deja el effort', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on)
  await enModelos(m, hasta)
  // backend está en gon: sus atajos son los 4 de gon (el opus más nuevo, no el 4-8).
  for (const [id, lbl] of [['gon/claude-opus-5-5', '◆ opus'], ['gon/claude-sonnet-5-5', 'sonnet'], ['gon/claude-haiku-5-5', 'haiku'], ['gon/claude-fable-5-2', 'fable']])
    expect(await label(m, 'om-q-backend-m-' + id)).toBe(lbl)
  expect(await m.find({ key: 'om-q-backend-m-gon/claude-opus-4-8' })).toBeUndefined()
  // coding usa un alias (sonnet): sus atajos son los alias.
  expect(await label(m, 'om-q-coding-m-sonnet')).toBe('◆ sonnet')
  expect(await label(m, 'om-q-coding-m-opus')).toBe('opus')
  await m.press({ key: 'om-q-backend-m-gon/claude-sonnet-5-5' })
  await notaLista(texto, '✓ backend → gon/claude-sonnet-5-5')
  await m.press({ key: 'om-q-coding-m-haiku' })
  await notaLista(texto, '✓ coding → haiku')
  expect(omRuns(asked, 'set')).toEqual([
    ['orq', 'modelos', 'set', 'backend', '--modelo', 'gon/claude-sonnet-5-5'],
    ['orq', 'modelos', 'set', 'coding', '--modelo', 'haiku'],
  ])
  // ⋯ otro modelo abre el flujo completo de ese tipo.
  await m.press({ key: 'om-q-coding-otro' })
  await hasta('om-c-gon')
  expect(await texto()).toContain('paso 1 · cuenta')
})

test('MODELOS de orq: si orq rechaza el atajo avisa ✗ y no dice ✓', async ($, on) => {
  const { m, hasta, texto } = await omSession($, on, { code: 3, stderr: 'effort inválido: max' })
  await enModelos(m, hasta)
  await m.press({ key: 'om-q-backend-e-max' })
  await notaLista(texto, '✗ error de orq (código 3): effort inválido: max')
  expect(await texto()).not.toContain('✓ backend')
})

const OM_ROLES = {
  ...OM_JSON,
  tipos: ['backend', 'coding', 'frontend', 'research', 'docs', 'review', 'security'],
  config: {
    '*': { modelo: 'gon/claude-opus-5-5', effort: 'medium', origen: 'tipo' },
    backend: { modelo: 'gon/claude-opus-5-5', effort: 'high', origen: 'tipo' },
    coding: { modelo: 'gon/claude-opus-5-5', effort: 'high', origen: 'tipo' },
    frontend: { modelo: 'gon/claude-opus-5-5', effort: 'high', origen: 'tipo' },
    research: { modelo: 'gon/claude-sonnet-5-5', effort: 'low', origen: 'tipo' },
    docs: { modelo: 'sonnet', effort: 'medium', origen: 'tipo' },
    review: { modelo: 'opus', effort: 'max', origen: 'tipo' },
    security: { modelo: 'opus', effort: 'max', origen: 'tipo' },
  },
}

test('MODELOS de orq: "cambiar todos los de…" aplica el modelo o el effort a cada tipo del rol, en orden', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on, { json: OM_ROLES })
  await enModelos(m, hasta)
  const text = await texto()
  expect(text).toContain('cambiar todos los de…')
  for (const r of ['construir', 'leer', 'pensar']) expect(await m.find({ key: 'om-rol-' + r })).toBeDefined()
  expect(text.indexOf('om-rol-construir')).toBeLessThan(text.indexOf('om-t-*'))
  // Resaltado sólo si todos los del rol lo tienen.
  expect(await label(m, 'om-r-construir-e-high')).toBe('◆ high')
  expect(await label(m, 'om-r-construir-m-gon/claude-opus-5-5')).toBe('◆ opus')
  expect(await label(m, 'om-r-leer-e-low')).toBe('low')
  // pensar está con alias: sus atajos son los alias.
  expect(await label(m, 'om-r-pensar-m-opus')).toBe('◆ opus')
  // leer mezcla gon y alias: gana la cuenta más repetida (empate → la primera).
  expect(await m.find({ key: 'om-r-leer-m-gon/claude-haiku-5-5' })).toBeDefined()
  await m.press({ key: 'om-r-construir-m-gon/claude-sonnet-5-5' })
  await notaLista(texto, '✓ construir (3) → gon/claude-sonnet-5-5')
  expect(omRuns(asked, 'set')).toEqual(['coding', 'frontend', 'backend'].map((tp) => ['orq', 'modelos', 'set', tp, '--modelo', 'gon/claude-sonnet-5-5']))
  await m.press({ key: 'om-r-pensar-e-xhigh' })
  await notaLista(texto, '✓ pensar (2) · effort xhigh')
  expect(omRuns(asked, 'set').slice(3)).toEqual(['review', 'security'].map((tp) => ['orq', 'modelos', 'set', tp, '--effort', 'xhigh']))
  // Un rol sin ninguno de sus tipos en orq no aparece; tester no está en orq y no se manda.
  expect(omRuns(asked, 'set').some((a) => a[3] === 'tester')).toBe(false)
})

test('MODELOS de orq: si un tipo del rol falla, dice cuál y cuántos quedaron', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on, { json: OM_ROLES, fallaEn: 'frontend' })
  await enModelos(m, hasta)
  await m.press({ key: 'om-r-construir-e-low' })
  await notaLista(texto, 'falló en frontend (2 de 3 quedaron)')
  expect(await texto()).toContain("✗ error de orq (código 2): No existe el tipo de worker 'frontend'.")
  expect(omRuns(asked, 'set').map((a) => a[3])).toEqual(['coding', 'frontend', 'backend'])
})

test('MODELOS de orq: con sólo tipos de un rol, las filas de los otros roles no aparecen', async ($, on) => {
  const { m, hasta } = await omSession($, on)
  await enModelos(m, hasta)
  expect(await m.find({ key: 'om-rol-construir' })).toBeDefined()
  expect(await m.find({ key: 'om-rol-leer' })).toBeUndefined()
  expect(await m.find({ key: 'om-rol-pensar' })).toBeUndefined()
})

const OP_GRUPOS = [
  { nombre: 'turbo', descripcion: 'Lo más rápido.', grupo: 'todo uno', config: {} },
  { nombre: 'opus-edita-sonnet-lee', descripcion: 'Opus construye y Sonnet lee.', grupo: 'mezclas', config: {} },
  { nombre: 'solo-claude', descripcion: 'Opus, Sonnet y Haiku.', grupo: 'todo uno', config: {} },
  { nombre: 'barato', descripcion: 'Barato: Gemini construye.', grupo: 'mezclas', config: {} },
  { nombre: 'suelto', descripcion: '', config: {} },
]

test('orqPerfilGrupos: agrupa por grupo en el orden en que llegan; sin grupo, uno solo; los sueltos van a "otros"', () => {
  const p = orqPerfilesParse(JSON.stringify({ activo: null, fabrica: OP_GRUPOS, mios: [] }))!
  expect(p.fabrica[0]).toEqual({ nombre: 'turbo', descripcion: 'Lo más rápido.', grupo: 'todo uno' })
  expect(p.fabrica[4]).toEqual({ nombre: 'suelto', descripcion: '' })
  expect(orqPerfilGrupos(p.fabrica).map((g) => [g.grupo, g.perfiles.map((x) => x.nombre)])).toEqual([
    ['todo uno', ['turbo', 'solo-claude']],
    ['mezclas', ['opus-edita-sonnet-lee', 'barato']],
    ['otros', ['suelto']],
  ])
  const sin = orqPerfilesParse(JSON.stringify({ activo: null, fabrica: OP_FABRICA, mios: [] }))!
  expect(orqPerfilGrupos(sin.fabrica).map((g) => [g.grupo, g.perfiles.length])).toEqual([['', 3]])
  expect(orqPerfilGrupos([])).toEqual([])
})

test('PERFILES de orq: con grupo, un subtítulo por grupo; nombres largos enteros y la descripción al pasar el mouse', async ($, on) => {
  const { m, asked, hasta, texto } = await omSession($, on, { fabrica: OP_GRUPOS })
  await enModelos(m, hasta)
  const tree = await m.drawn()
  const text = JSON.stringify(tree)
  const keys = ytFind(tree, (k) => /^op-g-/.test(k)).map((x: any) => String(x.key ?? x.props?.key))
  expect(keys).toEqual(['op-g-todo uno', 'op-g-mezclas', 'op-g-otros'])
  expect(text.indexOf('op-g-todo uno')).toBeLessThan(text.indexOf('op-p-solo-claude'))
  expect(text.indexOf('op-p-solo-claude')).toBeLessThan(text.indexOf('op-g-mezclas'))
  expect(text.indexOf('op-g-mezclas')).toBeLessThan(text.indexOf('op-p-opus-edita-sonnet-lee'))
  expect(await label(m, 'op-p-opus-edita-sonnet-lee')).toBe('opus-edita-sonnet-lee')
  // La descripción está oculta y aparece con el mouse sobre el chip (mismo grupo de hover).
  const desc = ytFind(tree, (k) => k === 'opd-opus-edita-sonnet-lee')[0]
  expect(desc.props.display).toBe('none')
  expect(desc.hover).toEqual({ scope: 'opd-opus-edita-sonnet-lee', display: 'flex' })
  expect(JSON.stringify(desc)).toContain('Opus construye y Sonnet lee.')
  const chipBox = ytFind(tree, (k) => k === 'opbox-opus-edita-sonnet-lee')[0]
  expect(chipBox.hover.scope).toBe('opd-opus-edita-sonnet-lee')
  // Sin descripción no hay nada que mostrar.
  expect(ytFind(tree, (k) => k === 'opd-suelto')).toHaveLength(0)
  // Un toque sigue siendo usar.
  await m.press({ key: 'op-p-opus-edita-sonnet-lee' })
  await opListo(texto, '✓ usando opus-edita-sonnet-lee')
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'usar', 'opus-edita-sonnet-lee']])
})

test('PERFILES de orq: sin grupo no hay subtítulos, todos bajo FÁBRICA como antes', async ($, on) => {
  const { m, hasta } = await omSession($, on)
  await enModelos(m, hasta)
  const tree = await m.drawn()
  expect(ytFind(tree, (k) => /^op-g-/.test(k))).toHaveLength(0)
  expect(JSON.stringify(tree)).toContain('FÁBRICA')
  expect(ytFind(tree, (k) => /^op-fab-\d+$/.test(k)).map((x: any) => String(x.key ?? x.props?.key))).toEqual(['op-fab-0', 'op-fab-2'])
})

for (const [name, props, inner] of [
  ['44 columnas', PANE_PROPS, 39],
  ['angosto', { ...PANE_PROPS, bodyColumns: 34, placement: 'inline', scroll: { offset: 0, bodyRows: 17, contentRows: 40 } }, 30],
] as [string, any, number][])
  test(`MODELOS de orq a ${name}: los chips de un click, las filas de rol y los perfiles agrupados entran en el ancho`, async ($, on) => {
    const { m } = await omSession($, on, { json: OM_ROLES, fabrica: OP_GRUPOS, perfiles: { activo: 'opus-edita-sonnet-lee' } })
    await m.unmount()
    const n: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props })
    await n.press({ key: 'flap-orq' })
    await n.press({ key: 'orqtab-modelos' })
    for (let i = 0; i < 50 && !((await n.find({ key: 'om-t-backend' })) && (await n.find({ key: 'op-p-turbo' }))); i++) await new Promise((r) => setTimeout(r, 10))
    const tree = await n.drawn()
    const filas = ytFind(tree, (k) => /^(om-[qr]-.+-[me]|om-rol-.+|op-fab-\d+|op-g-.+)$/.test(k))
    const keys = filas.map((r: any) => String(r.key ?? r.props?.key))
    for (const k of ['om-q-*-m', 'om-q-*-e', 'om-q-backend-m', 'om-q-security-e', 'om-r-construir-m', 'om-r-leer-e', 'om-rol-pensar', 'op-g-mezclas', 'op-fab-0']) expect(keys).toContain(k)
    for (const r of filas) expect([String(r.key ?? r.props?.key), ytWidth(r)]).toEqual([String(r.key ?? r.props?.key), Math.min(ytWidth(r), inner)])
    // El nombre largo del perfil activo se ve entero, con su ●.
    expect(String((await n.find({ key: 'op-p-opus-edita-sonnet-lee' })).props.label)).toBe('● opus-edita-sonnet-lee')
    // En angosto el "⋯ otro modelo" se achica para entrar.
    expect(String((await n.find({ key: 'om-q-backend-otro' })).props.label)).toBe(inner >= 39 ? '⋯ otro' : '⋯')
  })

// YOUTUBE con un reproductor simulado: la cola sale de lo que contesta mpv por el socket.
const YT_TITLES = ['Small Town Kid - When the Feeling Is Gone (Lyric Video)', 'Bronski Beat - Smalltown Boy (Official Video) 🎵🎵', '久石譲 - 人生のメリーゴーランド ハウルの動く城 サウンドトラック', 'corto']
const YT_PREFS = '/h/.local/state/nerv/prefs.json'
const ytSession = async ($: any, on: any, props: any, pause = false, extra: { answers?: Record<string, any>; run?: (argv: string[]) => string | undefined | Promise<string | undefined> } = {}) => {
  mock.env(on, { HOME: '/h', XDG_RUNTIME_DIR: '/r' })
  mock.store(on)
  const clock = mock.clock(on)
  const ran: string[][] = []
  const sent: any[][] = []
  const items = Object.fromEntries(YT_TITLES.map((title, i) => ['idid' + i + 'xx', { id: 'idid' + i + 'xx', title, ch: 'Canal', d: i === 0 ? 3723 : 158 }]))
  const answers: Record<string, any> = Object.assign(extra.answers ?? {}, { 'time-pos': 14, duration: 156, pause, 'playlist-pos': 0, 'ao-volume': 35, 'media-title': YT_TITLES[0], playlist: YT_TITLES.map((_, i) => ({ filename: 'https://youtu.be/idid' + i + 'xx' })) })
  const wrote: Record<string, string> = {}
  const stamps: Record<string, number> = {}
  const saves: any[] = []
  let stamp = 1
  on('fs.write', async (_$: any, e: any) => ((wrote[e.path] = e.text), (stamps[e.path] = ++stamp), { value: undefined }))
  on('fs.rename', async (_$: any, e: any) => {
    wrote[e.to] = wrote[e.from]!
    stamps[e.to] = ++stamp
    delete wrote[e.from]
    if (e.to === YT_PREFS) saves.push(JSON.parse(wrote[e.to]!))
    return { value: undefined }
  })
  on('fs.remove', async (_$: any, e: any) => (delete wrote[e.path], { value: undefined }))
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  on('fs.stat', async (_$: any, e: any) => {
    if (e.path === '/r/nerv-yt.sock' || e.path === '/r/nerv-yt.json') return { value: { kind: 'file', size: 10, mtimeMs: 1, isLink: false } }
    if (e.path in wrote) return { value: { kind: 'file', size: 10, mtimeMs: stamps[e.path] ?? 1, isLink: false } }
    throw new Error('ENOENT')
  })
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/r/nerv-yt.json' ? JSON.stringify({ items }) : wrote[e.path] ?? '' }))
  on('process.run', async (_$: any, e: any) => {
    const argv: string[] = e.argv
    ran.push(argv)
    if (argv[0] === 'socat') {
      const cmds = String(e.init?.stdin || '').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
      if (!cmds.length) return { value: { exitCode: 1, stdout: '', stderr: '' } }
      for (const c of cmds) sent.push(c.command)
      return { value: { exitCode: 0, stderr: '', stdout: cmds.map((c: any) => JSON.stringify({ request_id: c.request_id, error: 'success', data: c.command[0] === 'get_property' ? answers[c.command[1]] : null })).join('\n') } }
    }
    if (argv[0] === 'yt-dlp' && argv.includes('--flat-playlist'))
      return { value: { exitCode: 0, stderr: '', stdout: JSON.stringify({ entries: YT_TITLES.map((title, i) => ({ id: 'res' + i + 'xxxx', title, duration: i === 0 ? 3723 : 158 })) }) } }
    const out = await extra.run?.(argv)
    if (out !== undefined) return { value: { exitCode: 0, stderr: '', stdout: out } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'yt algo' })
  await clock.advance(1500)
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props })
  return { m, clock, ran, sent, wrote, saves }
}
// Ancho mínimo que necesita un elemento del dibujo si nada se parte en dos renglones.
const ytText = (el: any): string => (typeof el === 'string' ? el : !el || typeof el !== 'object' ? '' : (el.props?.label ?? '') + [el.children ?? []].flat().map(ytText).join(''))
const ytWidth = (el: any): number => {
  if (!el || typeof el !== 'object') return typeof el === 'string' ? ytCells(el) : 0
  const p = el.props || {}
  const kids = [el.children ?? []].flat()
  // ▶ ★ y los íconos de la interfaz son de una celda; ytCells los cuenta de más porque está pensado para títulos.
  if (el.type !== 'Box') return ytCells(ytText(el).replace(/^ ▶ /, ' > '))
  const pad = 2 * (p.paddingX ?? 0) + (p.paddingLeft ?? 0) + (p.paddingRight ?? 0) + (p.marginLeft ?? 0) + (p.borderStyle ? 2 : 0)
  if (typeof p.width === 'number') return p.width + (p.marginLeft ?? 0)
  const ws = kids.map(ytWidth)
  return pad + (p.flexDirection === 'row' ? ws.reduce((a, b) => a + b, 0) + (p.columnGap ?? 0) * Math.max(0, ws.length - 1) : Math.max(0, ...ws))
}
const ytFind = (el: any, pred: (k: string) => boolean, out: any[] = []): any[] => {
  if (!el || typeof el !== 'object') return out
  if (Array.isArray(el)) return el.forEach((x) => ytFind(x, pred, out)), out
  const key = String(el.key ?? el.props?.key ?? '')
  if (key && pred(key)) out.push(el)
  ytFind(el.children, pred, out)
  return out
}
const ytRows = (tree: any) => ytFind(tree, (k) => /^(yq-\d+|yt-r-res\dxxxx|yt-next-row|yt-transport|yt-vol)$/.test(k))

test('ytClip corta por celdas: kanji y emojis valen 2', () => {
  expect(ytCells('abc')).toBe(3)
  expect(ytCells('久石譲')).toBe(6)
  expect(ytCells('a🎵b')).toBe(4)
  expect(ytCells('❤️')).toBe(2)
  expect(ytClip('corto', 10)).toBe('corto')
  expect(ytClip('Bronski Beat - Smalltown Boy', 12)).toBe('Bronski Bea…')
  expect(ytClip('久石譲 - 人生のメリーゴーランド', 12)).toBe('久石譲 - 人…')
  expect(ytCells(ytClip('久石譲 - 人生のメリーゴーランド', 12))).toBeLessThanOrEqual(12)
  expect(ytCells(ytClip('🎵🎵🎵🎵🎵🎵🎵', 6))).toBeLessThanOrEqual(6)
})

for (const [name, props, inner] of [
  ['44 columnas', PANE_PROPS, 39],
  ['angosto', { ...PANE_PROPS, bodyColumns: 34, placement: 'inline', scroll: { offset: 0, bodyRows: 17, contentRows: 40 } }, 30],
] as [string, any, number][])
  test(`YOUTUBE a ${name}: ninguna fila se pasa del ancho y cada ✕ va en la fila de su tema`, async ($, on) => {
    const { m } = await ytSession($, on, props)
    const tree = await m.drawn()
    const rows = ytRows(tree)
    const keys = rows.map((r: any) => String(r.key ?? r.props?.key))
    for (const k of ['yq-0', 'yq-1', 'yq-2', 'yq-3', 'yt-next-row', 'yt-transport', 'yt-vol', 'yt-r-res0xxxx', 'yt-r-res2xxxx']) expect(keys).toContain(k)
    for (const r of rows) expect([String(r.key ?? r.props?.key), ytWidth(r) <= inner]).toEqual([String(r.key ?? r.props?.key), true])
    for (const k of [1, 2, 3]) {
      const row = rows.find((r: any) => String(r.key ?? r.props?.key) === 'yq-' + k)
      expect(ytFind(row, (x) => x === 'yq-go-' + k)).toHaveLength(1)
      expect(ytFind(row, (x) => x === 'yq-rm-' + k)).toHaveLength(1)
    }
    const text = JSON.stringify(tree)
    for (const emoji of ['⏮', '⏸', '⏭', '♥']) expect(text).not.toContain(emoji)
    expect(text).toContain(inner >= 38 ? '✕ limpiar cola' : '✕ limpiar"')
    expect(ytText(ytFind(tree, (x) => x === 'yq-go-0')[0]).slice(0, 3)).toBe(' ▶ ')
    expect(ytText(ytFind(tree, (x) => x === 'yq-go-1')[0]).slice(0, 3)).toBe(' 2 ')
    const chips = ytFind(tree, (x) => x === 'yt-chips')[0]
    expect(chips.props.columnGap).toBe(1)
    expect(chips.props.flexWrap).toBe('wrap')
  })

for (const [name, props, inner] of [
  ['44 columnas', PANE_PROPS, 39],
  ['angosto', { ...PANE_PROPS, bodyColumns: 34, placement: 'inline', scroll: { offset: 0, bodyRows: 17, contentRows: 40 } }, 30],
] as [string, any, number][])
  test(`MODELOS de orq a ${name}: las filas de tipos, cuentas y solapas entran en el ancho`, async ($, on) => {
    const { m } = await omSession($, on)
    await m.unmount()
    const n: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props })
    await n.press({ key: 'flap-orq' })
  await n.press({ key: 'orqtab-modelos' })
    for (let i = 0; i < 50 && !(await n.find({ key: 'om-t-backend' })); i++) await new Promise((r) => setTimeout(r, 10))
    const filas = (tree: any, re: RegExp) => ytFind(tree, (k) => re.test(k))
    let tree = await n.drawn()
    const lista = filas(tree, /^om-head-/)
    expect(lista.length).toBe(4)
    for (const r of lista) expect([r.key ?? r.props?.key, ytWidth(r) <= inner]).toEqual([r.key ?? r.props?.key, true])
    const perfiles = filas(tree, /^op-(bar|fab-\d+|sec-mios|mio-.*)$/)
    expect(perfiles.length).toBe(5)
    for (const r of perfiles) expect([r.key ?? r.props?.key, ytWidth(r) <= inner]).toEqual([r.key ?? r.props?.key, true])
    expect(ytWidth(filas(tree, /^flaps$/)[0])).toBeLessThanOrEqual(inner + 4)
    expect(ytWidth(filas(tree, /^orqtabs$/)[0])).toBeLessThanOrEqual(inner + 4)
    await n.press({ key: 'om-t-backend' })
    for (let i = 0; i < 50 && !(await n.find({ key: 'om-c-wibond' })); i++) await new Promise((r) => setTimeout(r, 10))
    tree = await n.drawn()
    const cuentas = filas(tree, /^om-c-head-/)
    expect(cuentas.length).toBe(4)
    for (const r of cuentas) expect([r.key ?? r.props?.key, ytWidth(r) <= inner]).toEqual([r.key ?? r.props?.key, true])
  })

test('YOUTUBE: cada botón de la tarjeta manda a mpv lo que dice', async ($, on) => {
  const { m, sent } = await ytSession($, on, PANE_PROPS)
  await m.drawn()
  const last = async (key: string) => {
    sent.length = 0
    await m.press({ key })
    return sent.find((c) => c[0] !== 'get_property')
  }
  expect(await last('yt-prev')).toEqual(['playlist-prev'])
  expect(await last('yt-pause')).toEqual(['cycle', 'pause'])
  expect(await last('yt-next')).toEqual(['playlist-next'])
  expect(await last('yt-voldown')).toEqual(['add', 'ao-volume', -5])
  expect(await last('yt-volup')).toEqual(['add', 'ao-volume', 5])
  expect(await last('yq-go-2')).toEqual(['playlist-play-index', 2])
  expect(await last('yq-rm-1')).toEqual(['playlist-remove', 1])
  expect(await last('yt-stop')).toEqual(['quit'])
})

// Un Hyprland con la ventana de video abierta; la primera instancia es de una sesión vieja y no contesta.
const ytHyprland = (win: { at: number[]; size: number[] }) => (argv: string[]) => {
  if (argv[0] !== 'hyprctl') return undefined
  if (argv[1] === 'instances') return JSON.stringify([{ instance: 'vieja' }, { instance: 'viva' }])
  if (argv[2] !== 'viva') return undefined
  if (argv[3] === 'monitors') return JSON.stringify([{ x: 0, y: 0, width: 1920, height: 1080, scale: 1, transform: 0, reserved: [0, 26, 0, 0], focused: true }])
  if (argv[3] === 'clients') return JSON.stringify([{ class: 'otra', at: [1, 2], size: [3, 4] }, { class: 'nerv-yt-video', ...win }])
  return 'ok'
}

test('YOUTUBE: el chip video viene apagado y apagado no toca Hyprland ni le pide nada de más a mpv', async ($, on) => {
  const { m, clock, ran, sent } = await ytSession($, on, PANE_PROPS)
  expect(ytFind(await m.drawn(), (k) => k === 'yt-video')[0].props.dimColor).toBe(true)
  await clock.advance(3000)
  expect(ran.some((a) => a[0] === 'hyprctl')).toBe(false)
  expect(JSON.stringify(sent)).not.toContain('nerv-yt-video')
})

test('YOUTUBE: prender video suma el script sin reiniciar la cola, guarda dónde queda la ventana y cerrarla sólo apaga el video', async ($, on) => {
  const answers: Record<string, any> = {}
  const { m, clock, ran, sent, wrote } = await ytSession($, on, PANE_PROPS, false, { answers, run: ytHyprland({ at: [300, 200], size: [400, 225] }) })
  await m.drawn()
  sent.length = 0
  await m.press({ key: 'yt-video' })
  await clock.advance(500)
  expect(sent.filter((c) => c[0] !== 'get_property')).toEqual([['set_property', 'user-data/nerv-yt-video', 'on'], ['load-script', '/r/nerv-yt-video.lua']])
  expect(wrote['/r/nerv-yt-video.lua']).toContain('"/r/nerv-yt.map"')
  const rule = ran.find((a) => a[0] === 'hyprctl' && a[3] === 'eval' && a[4]?.includes('window_rule'))!
  expect(rule[2]).toBe('viva')
  expect(rule[4]).toContain('size = { 480, 270 }, move = { 1424, 794 }')
  expect(rule[4]).not.toContain('monitor')
  expect(ran.some((a) => a.includes('mpv') || a.includes('nerv-yt-kill'))).toBe(false)
  expect(ytFind(await m.drawn(), (k) => k === 'yt-video')[0].props.dimColor).toBe(false)
  answers['user-data/nerv-yt-video'] = 'on'
  await clock.advance(3000)
  expect(JSON.parse(wrote[YT_PREFS]!).ytWin).toEqual({ x: 300, y: 200, w: 400, h: 225 })
  // Al cerrarla el script deja dónde estaba: se apaga el chip con otra solapa a la vista y sin procesos.
  await m.press({ key: 'tab-git' })
  await clock.advance(2000)
  sent.length = ran.length = 0
  wrote['/r/nerv-yt-video.closed'] = JSON.stringify({ x: 50, y: 60, w: 320, h: 180 })
  await clock.advance(2000)
  expect(sent).toEqual([])
  expect(ran.some((a) => a[0] === 'hyprctl')).toBe(false)
  expect(wrote['/r/nerv-yt-video.closed']).toBeUndefined()
  expect(JSON.parse(wrote[YT_PREFS]!).ytWin).toEqual({ x: 50, y: 60, w: 320, h: 180 })
  await m.press({ key: 'tab-yt' })
  expect(JSON.parse(wrote[YT_PREFS]!).ytVideo).toBe(false)
  expect(ytFind(await m.drawn(), (k) => k === 'yt-video')[0].props.dimColor).toBe(true)
  // Prenderlo de nuevo no vuelve a cargar el script; apagarlo desde el chip sólo manda el aviso.
  sent.length = 0
  answers['user-data/nerv-yt-video'] = 'off'
  await m.press({ key: 'yt-video' })
  await clock.advance(500)
  answers['user-data/nerv-yt-video'] = 'on'
  await m.press({ key: 'yt-video' })
  await clock.advance(500)
  expect(sent.filter((c) => c[0] !== 'get_property')).toEqual([['set_property', 'user-data/nerv-yt-video', 'on'], ['set_property', 'user-data/nerv-yt-video', 'off']])
})

for (const clicks of [2, 3])
  test(`YOUTUBE: ${clicks} clics seguidos en video dejan chip, disco y reproductor en el último`, async ($, on) => {
    const answers: Record<string, any> = { 'user-data/nerv-yt-video': 'off' }
    const { m, clock, sent, saves } = await ytSession($, on, PANE_PROPS, false, { answers, run: ytHyprland({ at: [1424, 794], size: [480, 270] }) })
    await m.drawn()
    delete answers.pause
    sent.length = 0
    const all = Array.from({ length: clicks }, () => m.press({ key: 'yt-video' }))
    await clock.advance(1000)
    answers.pause = false
    await clock.advance(2000)
    await Promise.all(all)
    const last = clicks % 2 === 1
    expect(saves.at(-1).ytVideo).toBe(last)
    expect(ytFind(await m.drawn(), (k) => k === 'yt-video')[0].props.dimColor).toBe(!last)
    expect(sent.filter((c) => c[0] === 'set_property').map((c) => c[2])).toEqual([last ? 'on' : 'off'])
  })

test('YOUTUBE: mientras se arrastra la ventana no se escribe; al quedarse quieta, una vez', async ($, on) => {
  const win = { at: [300, 200], size: [400, 225] }
  const answers: Record<string, any> = {}
  const { m, clock, saves } = await ytSession($, on, PANE_PROPS, false, { answers, run: (a) => ytHyprland(win)(a) })
  await m.drawn()
  await m.press({ key: 'yt-video' })
  answers['user-data/nerv-yt-video'] = 'on'
  await clock.advance(4000)
  saves.length = 0
  for (let i = 1; i <= 5; i++) {
    win.at = [300 + i * 10, 200]
    await clock.advance(1000)
  }
  expect(saves).toHaveLength(0)
  await clock.advance(5000)
  expect(saves.map((p) => p.ytWin.x)).toEqual([350])
})

for (const [name, run] of [
  ['no contesta', () => undefined],
  ['rechaza la regla', (a: string[]) => (a[3] === 'eval' ? undefined : ytHyprland({ at: [0, 0], size: [1, 1] })(a))],
] as [string, (a: string[]) => string | undefined][])
  test(`YOUTUBE: si Hyprland ${name}, el video no se prende y la tarjeta lo dice un rato`, async ($, on) => {
    const { m, clock, sent, saves } = await ytSession($, on, PANE_PROPS, false, { run })
    await m.drawn()
    sent.length = 0
    await m.press({ key: 'yt-video' })
    await clock.advance(500)
    expect(sent.some((c) => c[0] !== 'get_property')).toBe(false)
    expect(saves.at(-1).ytVideo).toBe(false)
    const drawn = await m.drawn()
    expect(ytFind(drawn, (k) => k === 'yt-video')[0].props.dimColor).toBe(true)
    expect(JSON.stringify(drawn)).toContain('Hyprland no contesta')
    await clock.advance(7000)
    expect(JSON.stringify(await m.drawn())).not.toContain('Hyprland no contesta')
  })

test('YOUTUBE: con un hyprctl colgado no se lanza otro', async ($, on) => {
  const answers: Record<string, any> = {}
  let hang = false
  let open: (() => void) | undefined
  let live = 0
  let most = 0
  const real = ytHyprland({ at: [1424, 794], size: [480, 270] })
  const run = async (argv: string[]) => {
    if (argv[0] !== 'hyprctl') return undefined
    most = Math.max(most, ++live)
    if (hang) await new Promise<void>((r) => (open = r))
    live--
    return real(argv)
  }
  const { m, clock } = await ytSession($, on, PANE_PROPS, false, { answers, run })
  await m.drawn()
  await m.press({ key: 'yt-video' })
  answers['user-data/nerv-yt-video'] = 'on'
  await clock.advance(2000)
  hang = true
  await clock.advance(5000)
  expect(live).toBe(1)
  expect(most).toBe(1)
  hang = false
  open?.()
})

test('las preferencias se guardan de a una, con renombre, y un archivo ilegible no se pisa', async ($, on) => {
  const { m, wrote, saves } = await ytSession($, on, PANE_PROPS)
  wrote[YT_PREFS] = JSON.stringify({ theme: 'eva02', otra: 1 })
  await Promise.all([m.press({ key: 'yt-video' }), m.press({ key: 'tab-pin' })])
  expect(JSON.parse(wrote[YT_PREFS]!)).toMatchObject({ theme: 'eva02', otra: 1, pinned: 'yt' })
  expect('ytVideo' in JSON.parse(wrote[YT_PREFS]!)).toBe(true)
  expect(Object.keys(wrote).filter((k) => k.endsWith('.tmp'))).toEqual([])
  for (const roto of ['', '{"theme":"ev', '[]']) {
    saves.length = 0
    wrote[YT_PREFS] = roto
    await m.press({ key: 'tab-pin' })
    expect(wrote[YT_PREFS]).toBe(roto)
    expect(saves).toHaveLength(0)
  }
})

test('YOUTUBE: con video prendido espera a que mpv conteste antes de pedirle la ventana', async ($, on) => {
  const answers: Record<string, any> = {}
  const { m, clock, sent } = await ytSession($, on, PANE_PROPS, false, { answers, run: ytHyprland({ at: [1424, 794], size: [480, 270] }) })
  await m.drawn()
  delete answers.pause
  sent.length = 0
  const press = m.press({ key: 'yt-video' })
  await clock.advance(1000)
  expect(sent.some((c) => c[0] === 'set_property')).toBe(false)
  answers.pause = false
  await clock.advance(1000)
  await press
  expect(sent.filter((c) => c[0] === 'set_property')).toEqual([['set_property', 'user-data/nerv-yt-video', 'on']])
})

test('YOUTUBE: la ventana sale donde quedó si ese lugar existe; si no, abajo a la derecha del monitor con foco', () => {
  const mon = (x: number, focused: boolean, more = {}) => ({ x, y: 0, width: 1920, height: 1080, scale: 1, transform: 0, reserved: [0, 26, 0, 0], focused, ...more })
  const saved = { x: 100, y: 50, w: 400, h: 225 }
  expect(ytWinRect([mon(0, false), mon(1920, true)], saved)).toEqual(saved)
  expect(ytWinRect([mon(1920, true)], saved)).toEqual({ x: 3344, y: 794, w: 480, h: 270 })
  expect(ytWinRect([mon(0, true, { scale: 2, reserved: [0, 0, 10, 20] })])).toEqual({ x: 454, y: 234, w: 480, h: 270 })
  expect(ytWinRect([mon(0, true, { transform: 1 })])).toEqual({ x: 584, y: 1634, w: 480, h: 270 })
  expect(ytWinRect([])).toBeUndefined()
})

test('YOUTUBE: el script de video lleva los datos escapados y no deja `${}` sin resolver', () => {
  const lua = ytVideoLua('app', 'user-data/x', 'chrome:"raro"', '/r/mapa', '/r/cerrada', 'firma')
  expect(lua).toContain('local APP, KEY, COOKIES, MAP, CLOSED, HYPR = "app", "user-data/x", "chrome:\\"raro\\"", "/r/mapa", "/r/cerrada", "firma"')
  expect(lua.match(/\$\{[^}]*\}/g)).toEqual(['${media-title}'])
})

test('YOUTUBE: limpiar cola también corta la carga del resto de los temas', async ($, on) => {
  const { m, ran, sent } = await ytSession($, on, PANE_PROPS)
  await m.drawn()
  ran.length = 0
  await m.press({ key: 'yt-clear' })
  const stop = ran.findIndex((a) => a[0] === 'bash' && a.includes('nerv-yt-stop-fill'))
  const clear = ran.findIndex((a) => a[0] === 'socat')
  expect(stop).toBeGreaterThanOrEqual(0)
  expect(stop).toBeLessThan(clear)
  expect(ran[stop][2]).toContain('nerv-yt-fill')
  expect(ran[stop][2]).not.toContain('input-ipc-server')
  expect(sent).toContainEqual(['playlist-clear'])
})


// ── Scroll de ORQ: MODELOS y FLUJO más altos que el panel se mueven con la rueda o las teclas ──
// La rueda (o una tecla de scroll) sobre el pane, como la manda el engine.
const rueda = ($: any, by: number) => $.ui.scroll({ component: 'Pane', requestId: 'nerv', offset: Math.max(0, by), by, bodyRows: 30, contentRows: 30, origin: { kind: 'person' } })
// Lo que dice el indicador '↕ desde-hasta/total', o undefined si no está.
const indicador = async (m: any) => {
  const x = /↕ (\d+)-(\d+)\/(\d+)/.exec(JSON.stringify((await m.find({ key: 'orq-scroll' })) ?? ''))
  return x ? { desde: +x[1], hasta: +x[2], total: +x[3] } : undefined
}
const corrido = async (m: any) => -((await m.find({ key: 'body-in' }))?.props?.marginTop ?? 0)
const OM_MUCHOS = {
  ...OM_ROLES,
  tipos: [...OM_ROLES.tipos, 'tester', 'triage'],
  config: { ...OM_ROLES.config, tester: { modelo: 'haiku', effort: 'low', origen: 'tipo' }, triage: { modelo: 'haiku', effort: 'low', origen: 'tipo' } },
}
const OP_24 = Array.from({ length: 24 }, (_, i) => ({ nombre: `perfil-${i}`, descripcion: `Perfil ${i}.`, grupo: ['rápidos', 'baratos', 'mezclas', 'potentes'][i % 4], config: {} }))
const modelosAlto = async ($: any, on: any, bodyRows = 30) => {
  // Sin scroll propio (todo entra), la rueda sigue al engine.
  on('ui.scroll', async () => ({}))
  const s = await omSession($, on, { json: OM_MUCHOS, fabrica: OP_24, perfiles: { activo: 'perfil-0' } })
  await s.m.unmount()
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, scroll: { offset: 0, bodyRows, contentRows: bodyRows } } })
  await m.press({ key: 'flap-orq' })
  await m.press({ key: 'orqtab-modelos' })
  for (let i = 0; i < 50 && !((await m.find({ key: 'om-t-triage' })) && (await m.find({ key: 'op-p-perfil-23' }))); i++) await new Promise((r) => setTimeout(r, 10))
  return { ...s, m, texto: async () => JSON.stringify(await m.drawn()) }
}

test('ORQ MODELOS más alto que el panel: la rueda baja hasta los tipos de abajo y vuelve arriba', async ($, on) => {
  const { m } = await modelosAlto($, on)
  // Arriba de todo: el indicador dice qué parte se ve y que hay más abajo; la barrita aparece.
  const arriba = (await indicador(m))!
  expect(arriba.desde).toBe(1)
  expect(arriba.hasta).toBeLessThan(arriba.total)
  expect(await m.find({ key: 'body-bar' })).toBeDefined()
  expect(await corrido(m)).toBe(0)
  // Las solapas quedan fijas en la cabecera, fuera de lo que se mueve.
  const head = JSON.stringify(await m.find({ key: 'head' }))
  expect(head).toContain('orqtab-modelos')
  expect(JSON.stringify(await m.find({ key: 'body-in' }))).not.toContain('orqtab-modelos')
  // Tres pasos de rueda: baja tres filas.
  for (let i = 0; i < 3; i++) await rueda($, 1)
  expect(await indicador(m)).toEqual({ desde: 4, hasta: arriba.hasta + 3, total: arriba.total })
  expect(await corrido(m)).toBe(3)
  // End (el engine manda todo el contenido): queda al final, con triage y el último perfil en la ventana.
  await rueda($, 500)
  const abajo = (await indicador(m))!
  expect(abajo.hasta).toBe(abajo.total)
  expect(await corrido(m)).toBe(abajo.desde - 1)
  expect(await m.find({ key: 'om-t-triage' })).toBeDefined()
  // Más rueda no pasa del final; Home vuelve arriba.
  await rueda($, 5)
  expect(await indicador(m)).toEqual(abajo)
  await rueda($, -500)
  expect(await indicador(m)).toEqual(arriba)
  expect(await corrido(m)).toBe(0)
})

test('ORQ MODELOS: después de scrollear, los clicks de modelo, effort, perfil y rol siguen dando el argv exacto', async ($, on) => {
  const { m, asked, texto } = await modelosAlto($, on)
  await rueda($, 500)
  const abajo = (await indicador(m))!
  await m.press({ key: 'om-q-triage-e-xhigh' })
  await notaLista(texto, '✓ triage · effort xhigh')
  expect(omRuns(asked, 'set')).toEqual([['orq', 'modelos', 'set', 'triage', '--effort', 'xhigh']])
  // Releer después del click (y la nota que aparece) no la manda arriba: sigue donde estaba.
  expect((await indicador(m))!.desde).toBe(abajo.desde)
  await m.press({ key: 'om-q-tester-m-opus' })
  await notaLista(texto, '✓ tester → opus')
  expect(omRuns(asked, 'set')[1]).toEqual(['orq', 'modelos', 'set', 'tester', '--modelo', 'opus'])
  await m.press({ key: 'om-r-pensar-e-low' })
  await notaLista(texto, '✓ pensar (2) · effort low')
  expect(omRuns(asked, 'set').slice(2)).toEqual(['review', 'security'].map((tp) => ['orq', 'modelos', 'set', tp, '--effort', 'low']))
  await m.press({ key: 'op-p-perfil-23' })
  await opListo(texto, '✓ usando perfil-23')
  expect(opRuns(asked)).toEqual([['orq', 'perfiles', 'usar', 'perfil-23']])
  // Abrir un tipo arranca arriba; volver a la lista también.
  await m.press({ key: 'om-t-triage' })
  expect(await corrido(m)).toBe(0)
})

test('ORQ MODELOS que entra entero no muestra indicador ni barrita, y la rueda no lo mueve', async ($, on) => {
  const { m } = await modelosAlto($, on, 400)
  expect(await indicador(m)).toBeUndefined()
  expect(await m.find({ key: 'body-bar' })).toBeUndefined()
  await rueda($, 3)
  expect(await corrido(m)).toBe(0)
})

test('ORQ FLUJO con más filas que el panel scrollea, con indicador, y el click en un worker sigue enfocándolo', async ($, on) => {
  const sk = 'abcdef'.split('').map((nombre) => ({ nombre, cargada: false, reciente: false }))
  const st = { orquestador: 'idle', workers: ['uno', 'dos', 'tres'].map((nombre) => ({ nombre, tipo: 'coding', estado: 'idle', signo: '', texto: 'espera', tiempo: '1 min', skills: sk })) }
  const { m: m0, asked } = await orqSession($, on, { ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json' }, () => JSON.stringify(st))
  await m0.unmount()
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 20, contentRows: 20 } } })
  expect(await m.find({ key: 'orq-flow' })).toBeDefined()
  const arriba = (await indicador(m))!
  expect(arriba.desde).toBe(1)
  expect(arriba.hasta).toBeLessThan(arriba.total)
  // El flujo (y el cartel) se mueven; las solapas no.
  expect(JSON.stringify(await m.find({ key: 'body-in' }))).toContain('orq-flow')
  expect(JSON.stringify(await m.find({ key: 'head' }))).toContain('orqtab-flujo')
  await rueda($, 500)
  const abajo = (await indicador(m))!
  expect(abajo.hasta).toBe(abajo.total)
  await m.press({ key: 'orq-w-tres' })
  expect(asked.some((a) => a.join(' ') === 'orq enfocar tres')).toBe(true)
  // Pasar a MODELOS arranca arriba, y volver a FLUJO también.
  await m.press({ key: 'orqtab-modelos' })
  expect(await corrido(m)).toBe(0)
  await m.press({ key: 'orqtab-flujo' })
  expect((await indicador(m))!.desde).toBe(1)
})

test('ORQ: el scroll de ORQ no se arrastra a las pestañas de NERV', async ($, on) => {
  const { m } = await modelosAlto($, on)
  await rueda($, 500)
  expect(await corrido(m)).toBeGreaterThan(0)
  await m.press({ key: 'flap-nerv' })
  expect(await corrido(m)).toBe(0)
  expect(await m.find({ key: 'orq-scroll' })).toBeUndefined()
})

// ── Sub-pestaña 3: OLIMPO en ORQ ──
const OLIMPO_MAPA_SAMPLE = {
  ws: 2,
  perfil: 'todo',
  orquestador: 'working',
  orquestador_etiqueta: 'orquestador · workspace 2',
  costo_hoy: 1.45,
  sin_costo_hoy: 1,
  abiertos: { total: 4, fuera_de_perfil: 1, sin_respuesta: [] },
  topes: { sesion: 15, ws: { abiertos: 3, tope: 20 }, pc: { abiertos: 5, tope: 25 }, sin_contar: [] },
  workspaces: [
    { numero: 1, nombre: null, color: '#a78bfa', abiertos: 2, llama: false },
    { numero: 2, nombre: 'dev', color: '#fbbf24', abiertos: 3, llama: true },
    { numero: 3, nombre: null, color: '#38bdf8', abiertos: 0, llama: false },
  ],
  contextos: [
    { sesion: 'a4e317da-0438-4dbd-b47e-618b7f60a487', etiqueta: 'sesión a4e317da', tokens: 479847, nivel: 'tope', propia: true },
    { sesion: 'bb238429-25c1-4dbf-a48e-5ee5f276eb17', etiqueta: 'sesión bb238429', tokens: 126183, nivel: '', propia: false },
  ],
  pedido: { texto: 'Llevar Olimpo al panel lateral de NERV', desde: '2026-12-07 11:58:00', fuente: 'chat', sesion: 'nerv', en_curso: true },
  estado: {
    orquestador: 'working',
    workers: [
      { nombre: 'nerv-olimpo', tipo: 'frontend', estado: 'working', proyecto: '/home/gonza/projects/nerv', modelo: 'gon/claude-sonnet-4-6', esfuerzo: 'medium', tiempo: '12m', actividad: 'editando register.ts', te_necesita: '' },
      { nombre: 'rev-nerv-olimpo', tipo: 'review', estado: 'done', proyecto: '/home/gonza/projects/nerv', modelo: 'gon/claude-opus-4-6', esfuerzo: 'high', tiempo: '4m', actividad: 'todo ok', te_necesita: '', revisa: 'nerv-olimpo' },
      { nombre: 'api-pagos-muy-largo-nombre', tipo: 'backend', estado: 'blocked', proyecto: '/home/gonza/proyectos-wibond/pagos', modelo: 'wibond/claude-opus-4-6', esfuerzo: 'high', tiempo: '25m', actividad: 'frenado', te_necesita: '¿uso staging o prod para la prueba?' },
    ],
  },
  proyectos: [
    { id: 'p0', nombre: 'nerv', sigla: 'NE', workers: ['nerv-olimpo'], ultima: '2026-12-07T11:58:00' },
    { id: 'p1', nombre: 'WibondPagosBackend', sigla: 'WP', workers: ['api-pagos-muy-largo-nombre'], ultima: '2026-12-07T11:40:00' },
    { id: 'p2', nombre: 'repo-quieto', sigla: 'RQ', workers: [], ultima: '2026-12-05T18:30:00' },
  ],
  cuelgan: { 'nerv-olimpo': ['rev-nerv-olimpo'] },
  hijos: {},
  frentes: [
    {
      nombre: 'api-pagos-muy-largo-nombre',
      lider: false,
      proyecto: 'WibondPagosBackend',
      principal: 'api-pagos-muy-largo-nombre',
      workers: ['api-pagos-muy-largo-nombre'],
      trabajando: 0,
      te_necesitan: 1,
      estado: 'te_necesita',
      espera: { de: 'gon', worker: 'api-pagos-muy-largo-nombre', texto: '¿uso staging o prod para la prueba?' },
      ultimo: null,
    },
    {
      nombre: 'nerv-olimpo',
      lider: true,
      proyecto: 'nerv',
      principal: 'nerv-olimpo',
      workers: ['nerv-olimpo', 'rev-nerv-olimpo'],
      trabajando: 1,
      te_necesitan: 0,
      estado: 'trabajando',
      espera: null,
      ultimo: { texto: 'implementando sub-pestaña 3: OLIMPO', cuando: null, fuente: 'actividad' },
    },
  ],
}

const OLIMPO_TAREAS_SAMPLE = {
  perfil: 'todo',
  en_curso: 2,
  fuera: 0,
  tareas: [
    { tarea: '5091', proyecto: 'WibondPagosBackend', workers: ['api-pagos-muy-largo-nombre'], abiertos: ['api-pagos-muy-largo-nombre'], estado: 'te_necesita', te_necesita: 1, cuenta_cortada: 0, ultimo: { ts: 1796654400, que: 'pregunta', worker: 'api-pagos-muy-largo-nombre' } },
    { tarea: '882', proyecto: 'nerv', workers: ['nerv-olimpo', 'rev-nerv-olimpo'], abiertos: ['nerv-olimpo'], estado: 'esperando_review', te_necesita: 0, cuenta_cortada: 0, ultimo: { ts: 1796654300, que: 'review', worker: 'rev-nerv-olimpo' } },
    { tarea: '5010', proyecto: 'cerodots', workers: ['ios-limpia'], abiertos: [], estado: 'terminada', te_necesita: 0, cuenta_cortada: 0, ultimo: { ts: 1796640000, que: 'cerrado', worker: 'ios-limpia' } },
  ],
}

const olimpoSession = async (
  $: any,
  on: any,
  opts: {
    env?: Record<string, string>
    wsJson?: number
    mapa?: (url: string) => { ok: boolean; status?: number; text: string } | undefined
    tareas?: (url: string) => { ok: boolean; status?: number; text: string } | undefined
    enfocar?: () => { ok: boolean; status?: number; text: string } | undefined
    enfocarCliExit?: number
    props?: any
  } = {},
) => {
  mock.env(on, { HOME: '/h', ORQ_ROL: 'orquestador', ORQ_ESTADO_CMD: '/x/estado --json', ...(opts.env ?? {}) })
  mock.store(on)
  const clock = mock.clock(on)
  const fetched: { url: string; method: string; body?: string }[] = []
  const ran: string[][] = []
  on('ui.open', async () => ({ value: { isPlaced: true } }))
  on('ui.scroll', async () => ({}))
  on('process.run', async (_$: any, e: any) => {
    const argv: string[] = e.argv
    ran.push(argv)
    if (argv[0] === '/x/estado') return { value: { exitCode: 0, stdout: JSON.stringify(ORQ_JSON), stderr: '' } }
    if (argv[0] === 'orq' && argv[1] === 'workspace') return { value: { exitCode: 0, stdout: JSON.stringify({ ws: opts.wsJson ?? 1 }), stderr: '' } }
    if (argv[0] === 'orq' && argv[1] === 'olimpo') return { value: { exitCode: 0, stdout: 'Olimpo en http://127.0.0.1:7790\n', stderr: '' } }
    if (argv[0] === 'orq' && argv[1] === 'enfocar') return { value: { exitCode: opts.enfocarCliExit ?? 0, stdout: '', stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  on('http.fetch', async (_$: any, e: any) => {
    const url = String(e.url || '')
    const method = String(e.init?.method || 'GET')
    const body = typeof e.init?.body === 'string' ? e.init.body : undefined
    fetched.push({ url, method, body })
    if (url.includes('/api/mapa')) {
      const res = opts.mapa ? opts.mapa(url) : { ok: true, status: 200, text: JSON.stringify(OLIMPO_MAPA_SAMPLE) }
      if (!res) throw new Error('ECONNREFUSED')
      return { value: res }
    }
    if (url.includes('/api/tareas')) {
      const res = opts.tareas ? opts.tareas(url) : { ok: true, status: 200, text: JSON.stringify(OLIMPO_TAREAS_SAMPLE) }
      if (!res) throw new Error('ECONNREFUSED')
      return { value: res }
    }
    if (url.includes('/api/enfocar')) {
      const res = opts.enfocar ? opts.enfocar() : { ok: true, status: 200, text: '{"ok":true}' }
      if (!res) throw new Error('ECONNREFUSED')
      return { value: res }
    }
    return { value: { ok: false, status: 404, text: '{"error":"no existe"}' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: opts.props ?? PANE_PROPS })
  return { m, clock, fetched, ran }
}

test('OLIMPO puro: parsers, filtros de tareas y formatos', () => {
  expect(olimpoWsNum(2)).toBe(2)
  expect(olimpoWsNum('9')).toBe(9)
  expect(olimpoWsNum('0')).toBeUndefined()
  expect(olimpoWsNum('10')).toBeUndefined()
  expect(olimpoWsNum('abc')).toBeUndefined()

  expect(olimpoMapaParse('no es json')).toBeUndefined()
  expect(olimpoMapaParse('{}')).toBeUndefined()
  const m = olimpoMapaParse(JSON.stringify(OLIMPO_MAPA_SAMPLE))!
  expect(m.ws).toBe(2)
  expect(m.workers).toHaveLength(3)
  expect(m.frentes).toHaveLength(2)
  expect(m.cuelgan['nerv-olimpo']).toEqual(['rev-nerv-olimpo'])
  expect(m.contextos[0].tokens).toBe(479847)

  const t = olimpoTareasParse(JSON.stringify(OLIMPO_TAREAS_SAMPLE))!
  expect(olimpoTareasCuentas(t.tareas)).toEqual({ en_curso: 2, te_necesita: 1, esperando_review: 1, terminadas: 1, todas: 3 })
  expect(olimpoTareasFiltrar(t.tareas, 'en_curso').map((x) => x.tarea)).toEqual(['5091', '882'])
  expect(olimpoTareasFiltrar(t.tareas, 'terminadas').map((x) => x.tarea)).toEqual(['5010'])
  expect(olimpoTareasVacio({ tareas: [], en_curso: 0, fuera: 2, perfil: 'wibond' }, 'en_curso')).toContain('2 tareas en otros')
  expect(olimpoTareasVacio(t, 'en_curso')).toBeNull()

  expect(olimpoTokens(479847)).toBe('480k')
  expect(olimpoTokens(1_250_000)).toBe('1.3M')
  expect(olimpoHace(1000, 1030_000)).toBe('recién')
  expect(olimpoHace(1000, 1240_000)).toBe('hace 4m')
  expect(olimpoCosto(1.45, 1)).toBe('~$1.45')
  expect(olimpoCosto(null, 2)).toBe('—')
  expect(olimpoEstadoInfo('blocked').glyph).toBe('⚠')
  expect(olimpoEstadoInfo('cuenta_cortada').label).toBe('sin cuenta')
  expect(olimpoEstadoInfo('unknown')).toEqual({ glyph: '◌', label: 'desconocido', kind: 'dim' })
})

test('OLIMPO en ORQ: respeta ORQ_WS, muestra frentes, proyectos, contexto, orden y tareas, y enfoca vía /api/enfocar', async ($, on) => {
  const { m, fetched } = await olimpoSession($, on, { env: { ORQ_WS: '2' } })
  expect((await m.find({ key: 'orqtab-olimpo' })).props.hotkey).toBe('3')
  await m.press({ key: 'orqtab-olimpo' })
  for (let i = 0; i < 40 && !((await m.find({ key: 'ol-f-nerv-olimpo' })) && (await m.find({ key: 'ol-tf-en_curso' }))); i++) await new Promise((r) => setTimeout(r, 10))
  expect(fetched.some((f) => f.url.endsWith('/api/mapa?perfil=todo&ws=2'))).toBe(true)
  expect(fetched.some((f) => f.url.endsWith('/api/tareas?perfil=todo&ws=2'))).toBe(true)
  const text = JSON.stringify(await m.drawn())
  expect(text).toContain('OLIMPO · ws 2')
  expect(text).toContain('TE NECESITA')
  expect(text).toContain('FRENTES · 2')
  expect(text).toContain('PROYECTOS · 2 act')
  expect(text).toContain('rev-nerv-olimpo')
  expect(text).toContain('480k tope')
  expect(text).toContain('Llevar Olimpo al panel lateral de NERV')
  expect(text).toContain('#5091')
  expect(text).toContain('#882')
  expect(text).not.toContain('#5010')
  // Cambiar filtro de tareas a terminadas muestra #5010.
  await m.press({ key: 'ol-tf-terminadas' })
  expect(JSON.stringify(await m.drawn())).toContain('#5010')
  // Desplegar proyectos quietos.
  await m.press({ key: 'ol-quietos-toggle' })
  expect(JSON.stringify(await m.drawn())).toContain('repo-quieto')
  // Click en un worker manda POST /api/enfocar con el workspace actual.
  await m.press({ key: 'ol-w-nerv-olimpo' })
  expect(fetched.some((f) => f.method === 'POST' && f.url.endsWith('/api/enfocar') && f.body === JSON.stringify({ nombre: 'nerv-olimpo', ws: 2 }))).toBe(true)
  // Cambiar perfil y workspace vuelve a pedir a Olimpo con los nuevos params.
  await m.press({ key: 'ol-p-wibond' })
  for (let i = 0; i < 40 && !fetched.some((f) => f.url.endsWith('/api/mapa?perfil=wibond&ws=2')); i++) await new Promise((r) => setTimeout(r, 10))
  expect(fetched.some((f) => f.url.endsWith('/api/mapa?perfil=wibond&ws=2'))).toBe(true)
  await m.press({ key: 'ol-ws-3' })
  for (let i = 0; i < 40 && !fetched.some((f) => f.url.endsWith('/api/mapa?perfil=wibond&ws=3')); i++) await new Promise((r) => setTimeout(r, 10))
  expect(fetched.some((f) => f.url.endsWith('/api/mapa?perfil=wibond&ws=3'))).toBe(true)
})

test('OLIMPO en ORQ: sin ORQ_WS lee el workspace desde orq workspace --json y /nerv olimpo abre directo', async ($, on) => {
  const { m, fetched, ran } = await olimpoSession($, on, { wsJson: 3 })
  await $.command.run({ command: 'nerv', args: 'olimpo' })
  for (let i = 0; i < 40 && !fetched.some((f) => f.url.includes('ws=3')); i++) await new Promise((r) => setTimeout(r, 10))
  expect(ran.some((a) => a.join(' ') === 'orq workspace --json')).toBe(true)
  expect(fetched.some((f) => f.url.endsWith('/api/mapa?perfil=todo&ws=3'))).toBe(true)
  expect(await m.find({ key: 'ol-head' })).toBeDefined()
})

test('OLIMPO en ORQ: si el server está caído lo levanta con --puerto y rearranca una vez si después vuelve a caer', async ($, on) => {
  let caido = true
  let fallaReintento = false
  const { m, clock, ran } = await olimpoSession($, on, {
    env: { ORQ_WS: '2', OLIMPO_PUERTO: '7799' },
    mapa: () => {
      if (caido) {
        if (!fallaReintento) caido = false
        return undefined
      }
      return { ok: true, status: 200, text: JSON.stringify(OLIMPO_MAPA_SAMPLE) }
    },
  })
  const boots = () => ran.filter((a) => a.join(' ') === 'orq olimpo --sin-ventana --puerto 7799').length
  await m.press({ key: 'orqtab-olimpo' })
  for (let i = 0; i < 40 && !(await m.find({ key: 'ol-f-nerv-olimpo' })); i++) await new Promise((r) => setTimeout(r, 10))
  expect(boots()).toBe(1)
  expect(await m.find({ key: 'ol-f-nerv-olimpo' })).toBeDefined()
  // Si luego el server se apaga por inactividad, vuelve a arrancarlo una vez en el siguiente poll.
  caido = true
  fallaReintento = true
  await clock.advance(2000)
  for (let i = 0; i < 40 && boots() < 2; i++) await new Promise((r) => setTimeout(r, 10))
  expect(boots()).toBe(2)
  // Si el rearranque no logra levantarlo, el próximo poll no entra en bucle.
  await clock.advance(2000)
  await new Promise((r) => setTimeout(r, 30))
  expect(boots()).toBe(2)
})

test('OLIMPO en ORQ: /api/enfocar con 200 {ok:false} hace fallback y avisa si falla, y traduce corte clave', async ($, on) => {
  const mapaConClave = {
    ...OLIMPO_MAPA_SAMPLE,
    estado: {
      ...OLIMPO_MAPA_SAMPLE.estado,
      workers: [
        ...OLIMPO_MAPA_SAMPLE.estado.workers,
        { nombre: 'w-clave', tipo: 'coding', estado: 'cuenta_cortada', proyecto: '/home/gonza/projects/nerv', modelo: 'gon/claude-sonnet-4-6', esfuerzo: 'medium', tiempo: '3m', actividad: '', te_necesita: '', corte: { motivo: 'clave', cuenta: 'gon' } },
      ],
    },
  }
  const { m, ran } = await olimpoSession($, on, {
    env: { ORQ_WS: '2' },
    mapa: () => ({ ok: true, status: 200, text: JSON.stringify(mapaConClave) }),
    enfocar: () => ({ ok: true, status: 200, text: '{"ok":false}' }),
    enfocarCliExit: 1,
  })
  await m.press({ key: 'orqtab-olimpo' })
  for (let i = 0; i < 40 && !(await m.find({ key: 'ol-w-nerv-olimpo' })); i++) await new Promise((r) => setTimeout(r, 10))
  expect(JSON.stringify(await m.drawn())).toContain('clave inválida o vencida')
  await m.press({ key: 'ol-w-nerv-olimpo' })
  for (let i = 0; i < 40 && !ran.some((a) => a.join(' ') === 'orq enfocar nerv-olimpo'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(ran.some((a) => a.join(' ') === 'orq enfocar nerv-olimpo')).toBe(true)
  expect(JSON.stringify(await m.drawn())).toContain('no pude poner al frente a nerv-olimpo')
})

for (const [name, props, inner] of [
  ['44 columnas', PANE_PROPS, 39],
  ['40 columnas', { ...PANE_PROPS, bodyColumns: 40 }, 35],
  ['angosto', { ...PANE_PROPS, bodyColumns: 34, placement: 'inline', scroll: { offset: 0, bodyRows: 17, contentRows: 40 } }, 30],
] as [string, any, number][])
  test(`OLIMPO en ORQ a ${name}: ninguna fila se pasa del ancho`, async ($, on) => {
    const { m } = await olimpoSession($, on, { env: { ORQ_WS: '2' }, props })
    await m.press({ key: 'orqtab-olimpo' })
    for (let i = 0; i < 40 && !((await m.find({ key: 'ol-f-nerv-olimpo' })) && (await m.find({ key: 'ol-tf-en_curso' }))); i++) await new Promise((r) => setTimeout(r, 10))
    const tree = await m.drawn()
    expect(ytWidth(ytFind(tree, (k) => k === 'orqtabs')[0])).toBeLessThanOrEqual(inner + 4)
    const filas = ytFind(tree, (k) => /^(ol-status-row|ol-ctx-.+|ol-need-h-.+|ol-f-h-.+|ol-w-row-.+|ol-th-.+)$/.test(k))
    expect(filas.length).toBeGreaterThanOrEqual(8)
    for (const r of filas) expect([String(r.key ?? r.props?.key), ytWidth(r) <= inner]).toEqual([String(r.key ?? r.props?.key), true])
  })

test('OLIMPO en ORQ más alto que el panel: scrollea con rueda manteniendo orqtabs fijas', async ($, on) => {
  const { m } = await olimpoSession($, on, { env: { ORQ_WS: '2' }, props: { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 22, contentRows: 22 } } })
  await m.press({ key: 'orqtab-olimpo' })
  for (let i = 0; i < 40 && !((await m.find({ key: 'ol-f-nerv-olimpo' })) && (await m.find({ key: 'ol-tf-en_curso' }))); i++) await new Promise((r) => setTimeout(r, 10))
  const arriba = (await indicador(m))!
  expect(arriba.desde).toBe(1)
  expect(arriba.hasta).toBeLessThan(arriba.total)
  expect(JSON.stringify(await m.find({ key: 'head' }))).toContain('orqtab-olimpo')
  await rueda($, 500)
  const abajo = (await indicador(m))!
  expect(abajo.hasta).toBe(abajo.total)
})

test('render con working=true, subagentes + tareas de sesión y prefs corrupto no duplica keys ni tira excepción', async ($, on) => {
  mock.env(on, { HOME: '/h' })
  mock.store(on)
  mock.clock(on)
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('fs.list', async (_$: any, e: any) => ({ value: String(e.path).includes('/tasks/') ? [{ name: '1.json', kind: 'file' }] : [] }))
  on('fs.read', async (_$: any, e: any) => {
    if (String(e.path).endsWith('/1.json')) return { value: JSON.stringify({ id: '1', subject: 'revisar render', status: 'in_progress', blockedBy: [] }) }
    if (String(e.path).endsWith('prefs.json')) return { value: '{corrupto' }
    return { value: '' }
  })
  on('fs.write', async () => ({ value: undefined }))
  on('process.run', async () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('agent.spawn', async () => ({ agentId: 'a1', model: 'opus' }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  await $.agent.spawn({ description: 'worker', prompt: 'x', subagentType: 'general' } as any)
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const tree = await m.drawn()
  const keys = ytFind(tree, (k) => k === 'tasks' || k === 'session-tasks' || k === 'fold-tasks' || k === 'fold-session-tasks').map((n: any) => n.key ?? n.props?.key)
  expect(new Set(keys).size).toBe(keys.length)
  // Cambiar effort con working=true y prefs.json corrupto no rompe el render ni tira rechazo.
  for (const id of ['low', 'medium', 'high', 'xhigh', 'max', 'max']) {
    await m.press({ key: 'eff-' + id })
    expect(JSON.stringify(await m.drawn())).toContain('OPERANDO')
  }
})

test('EFFORT (G1+M4): aplica por turn.step sin mandar /effort ni tocar settings.json, desfijar vuelve al default y no manda effort a modelos sin effort', async ($, on) => {
  mock.env(on, { HOME: '/h', HC_TERMINAL_ID: 't3h' })
  mock.store(on)
  mock.clock(on)
  const settingsInit = JSON.stringify({ effortLevel: 'medium' }, null, 2) + '\n'
  let settings = settingsInit
  const settingsWrites: string[] = []
  on('settings.read', async () => ({ value: JSON.parse(settings) }))
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.claude/settings.json' ? settings : '' }))
  on('fs.write', async (_$: any, e: any) => {
    if (e.path === '/h/.claude/settings.json') {
      settings = e.text
      settingsWrites.push(e.text)
    }
    return { value: undefined }
  })
  const sent: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && String(a[2]).startsWith('setsid')) sent.push(String(a[3]))
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  const cmds: string[] = []
  on('command.run', { command: 'effort' }, async (_$: any, e: any) => (cmds.push(e.args), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  const steps: { model: string; effort?: string | number }[] = []
  on('turn.step', async function* (_$: any, e: any) {
    steps.push({ model: e.model, effort: e.effort })
    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn', usage: null }
  })
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.turn.start({ turnId: 't1', text: 'trabajando' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  // En turno: fija HIGH optimista + pendiente, sin mandar /effort ni tocar settings.json.
  await m.press({ key: 'eff-high' })
  const pendingDraw = JSON.stringify(await m.drawn())
  expect(pendingDraw).toContain(' HIGH ')
  expect(pendingDraw).toContain('fijado')
  expect(pendingDraw).toContain('pendiente')
  expect(cmds).toEqual([])
  expect(sent).toEqual([])
  // M4: en un modelo sin effort (e.effort === undefined), turn.step NO inyecta effort.
  for await (const _ of ($ as any).turn.step({ turnId: 't1', index: 0, model: 'masia/gpt-4.1', messageCount: 1 })) {
  }
  expect(steps).toEqual([{ model: 'masia/gpt-4.1', effort: undefined }])
  // En un modelo con effort, turn.step aplica 'high' al toque y limpia 'pendiente'.
  for await (const _ of ($ as any).turn.step({ turnId: 't1', index: 1, model: 'claude-opus-5-5', effort: 'medium', messageCount: 2 })) {
  }
  expect(steps[1]).toEqual({ model: 'claude-opus-5-5', effort: 'high' })
  expect(JSON.stringify(await m.drawn())).not.toContain('pendiente')
  // Si se fija otro nivel en el último step del turno y cierra el turno sin otro turn.step, 'pendiente' igual se limpia.
  await m.press({ key: 'eff-max' })
  expect(JSON.stringify(await m.drawn())).toContain('pendiente')
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  expect(JSON.stringify(await m.drawn())).not.toContain('pendiente')
  // Desfijar vuelve al default original ('medium'), nunca tocó settings.json ni mandó /effort.
  await m.press({ key: 'eff-max' })
  const unfixed = JSON.stringify(await m.drawn())
  expect(unfixed).toContain(' MEDIUM ')
  expect(unfixed).not.toContain('fijado')
  expect(unfixed).not.toContain('pendiente')
  expect(cmds).toEqual([])
  expect(sent).toEqual([])
  expect(settingsWrites).toEqual([])
  expect(settings).toBe(settingsInit)
})

test('MODELOS: "usar acá" por el CPAM con turno en curso aplica por turn.step y $.command.run(/model), restaura settings y revierte si falla', async ($, on) => {
  mock.env(on, { HOME: '/h', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317', HC_TERMINAL_ID: 't3h' })
  mock.store(on)
  mock.clock(on)
  let settings = JSON.stringify({ effortLevel: 'high' }, null, 2) + '\n'
  let modelNow = 'gon/claude-opus-5-5'
  on('fs.read', async (_$: any, e: any) => ({ value: e.path === '/h/.claude/settings.json' ? settings : '' }))
  on('fs.write', async (_$: any, e: any) => {
    if (e.path === '/h/.claude/settings.json') settings = e.text
    return { value: undefined }
  })
  on('session.model', async () => ({ value: modelNow }))
  const sent: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && String(a[2]).startsWith('setsid')) return (sent.push(String(a[3])), { value: { exitCode: 0, stdout: '', stderr: '' } })
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }, { id: 'ds/deepseek-v4-pro' }] }), stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  const steps: string[] = []
  on('turn.step', async function* (_$: any, e: any) {
    steps.push(e.model)
    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn', usage: null }
  })
  const pendingCmds: { args: string; resolve: () => void; reject: (err: Error) => void }[] = []
  on('command.run', { command: 'model' }, (_$: any, e: any) => new Promise((res, rej) => pendingCmds.push({
    args: e.args,
    resolve: () => {
      modelNow = e.args
      settings = JSON.stringify({ ...JSON.parse(settings), model: e.args }, null, 2) + '\n'
      res({ text: '' })
    },
    reject: rej,
  })))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && !pendingCmds.length; i++) await new Promise((r) => setTimeout(r, 10))
  // No rechaza ni tipea en el pane: encola por $.command.run y muestra optimista + pendiente.
  expect(sent).toEqual([])
  expect(pendingCmds.map((c) => c.args)).toEqual(['nan/qwen3.8-flash'])
  const optimista = JSON.stringify(await m.drawn())
  expect(optimista).not.toContain('esperá a que termine el turno')
  expect(optimista).toContain('pendiente')
  expect(optimista).toContain('qwen3.8-flash')
  // El próximo turn.step dentro del mismo turno ya usa el modelo elegido.
  for await (const _ of ($ as any).turn.step({ turnId: 't1', index: 0, model: 'gon/claude-opus-5-5', messageCount: 1 })) {
  }
  expect(steps).toEqual(['nan/qwen3.8-flash'])
  // Al confirmar $.command.run(/model), limpia pendiente, marca ✓ y restaura settings.json.
  pendingCmds[0]!.resolve()
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('✓'); i++) await new Promise((r) => setTimeout(r, 10))
  const ok = JSON.stringify(await m.drawn())
  expect(ok).toContain('✓')
  expect(ok).not.toContain('pendiente')
  expect(JSON.parse(settings).model).toBeUndefined()
  expect(JSON.parse(settings).effortLevel).toBe('high')
  // Si $.command.run(/model) falla, revierte el modelo optimista y avisa.
  await m.press({ key: 'mdl-ds/deepseek-v4-pro' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && pendingCmds.length < 2; i++) await new Promise((r) => setTimeout(r, 10))
  pendingCmds[1]!.reject(new Error('modelo inválido'))
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('modelo inválido'); i++) await new Promise((r) => setTimeout(r, 10))
  const errDraw = JSON.stringify(await m.drawn())
  expect(errDraw).toContain('⚠')
  expect(errDraw).toContain('qwen3.8-flash')
  expect(errDraw).not.toContain('pendiente')
})

test('MODELOS: "cambiar acá" con turno en curso encola el reinicio, lo ejecuta al terminar el turno y se puede cancelar', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  mock.clock(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  const spawned: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  const queued = JSON.stringify(await m.drawn())
  expect(queued).toContain('se aplica al terminar el turno')
  expect(queued).toContain('pendiente')
  expect(queued).not.toContain('esperá a que termine el turno')
  expect(exits).toEqual([])
  expect(spawned).toEqual([])
  // Si se cancela antes del cierre, turn.complete no reinicia nada.
  await m.press({ key: 'mdl-cancel-pend' })
  expect(JSON.stringify(await m.drawn())).not.toContain('pendiente')
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 1000, isAborted: false, usage: null } as any)
  await new Promise((r) => setTimeout(r, 30))
  expect(exits).toEqual([])
  expect(spawned).toEqual([])
  // Encolado de nuevo y sin cancelar: al cerrar el turno se ejecuta solo.
  await $.turn.start({ turnId: 't2', text: 'otro' })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  expect(JSON.stringify(await m.drawn())).toContain('se aplica al terminar el turno')
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: 'fin', durationMs: 1000, isAborted: false, usage: null } as any)
  for (let i = 0; i < 50 && !exits.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(exits).toEqual([1])
  expect(spawned.length).toBe(1)
  expect(spawned[0]![5]).toContain('--resume s1 --model nan/qwen3.8-flash')
})

test('CUENTA con turno en curso: personal↔gon se encola y corre al terminar el turno', async ($, on) => {
  mock.clock(on)
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  const spawned = await personalEnHerdr($, on, ['gon/claude-opus-5-5', 'gon/claude-sonnet-5-5'])
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  const r: any = await $.command.run({ command: 'nerv', args: 'cuenta gon' })
  expect(r.text).toContain('se aplica al terminar el turno')
  expect(r.text).not.toContain('esperá a que termine el turno')
  expect(spawned).toEqual([])
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('gon')
  expect(drawn).toContain('pendiente')
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'listo', durationMs: 1000, isAborted: false, usage: null } as any)
  for (let i = 0; i < 50 && !spawned.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(spawned.length).toBe(1)
  expect(spawned[0]).toContain('ANTHROPIC_BASE_URL=http://127.0.0.1:8317')
  expect(spawned[0]).toContain('--model gon/claude-sonnet-5-5')
})

test('CUENTA en CPAM con turno en curso: cambiar gon→priv8 aplica en caliente por /model sin reiniciar', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317' })
  mock.store(on)
  mock.clock(on)
  let modelNow = 'gon/claude-opus-5-5'
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.model', async () => ({ value: modelNow }))
  on('session.cwd', async () => ({ value: '/h/proj' }))
  const exits: number[] = []
  const modelCmds: string[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('command.run', { command: 'model' }, async (_$: any, e: any) => {
    modelCmds.push(e.args)
    modelNow = e.args
    return { text: '' }
  })
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'gon/claude-opus-5-5' }, { id: 'priv8/claude-opus-5-5' }] }), stderr: '' } }
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  await $.session.start({ cwd: '/h/proj', surface: null, isInteractive: false })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const r: any = await $.command.run({ command: 'nerv', args: 'cuenta priv8' })
  expect(r.text).toContain('pendiente')
  expect(r.text).not.toContain('esperá a que termine el turno')
  for (let i = 0; i < 40 && !modelCmds.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(modelCmds).toEqual(['priv8/claude-opus-5-5'])
  expect(exits).toEqual([])
})

test('REINICIO DIFERIDO (G2): si arranca otro turno antes de lanzar el ayudante no cierra ni pierde el pendiente, y RELAUNCH_PY espera mientras claude siga vivo', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  mock.clock(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  const spawned: string[][] = []
  let holdRead: (() => void) | undefined
  let slowFirst = true
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') {
      if (slowFirst) {
        slowFirst = false
        await new Promise<void>((res) => (holdRead = res))
      }
      return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'uno' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  // Termina t1 y empieza el flush; mientras lee el pane arranca t2.
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 40 && !holdRead; i++) await new Promise((r) => setTimeout(r, 10))
  await $.turn.start({ turnId: 't2', text: 'dos' })
  holdRead!()
  await new Promise((r) => setTimeout(r, 40))
  // No lanzó ayudante ni /exit, y sigue pendiente para el cierre de t2.
  expect(spawned).toEqual([])
  expect(exits).toEqual([])
  expect(JSON.stringify(await m.drawn())).toContain('pendiente')
  // Al cerrar t2 en reposo real, ahora sí lanza el ayudante y /exit.
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: 'fin', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 50 && !exits.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(exits).toEqual([1])
  expect(spawned.length).toBe(1)
  // El ayudante espera mientras claude siga vivo (no se corta a los 10 s fijos).
  const py = spawned[0]![3]!
  expect(py).toContain("p.get('name')=='claude'")
  expect(py).not.toContain('for _ in range(40):')
})

test('REINICIO DIFERIDO (M1+M2): turno cortado con Esc o con borrador en el prompt conserva el pendiente y lo aplica en el próximo reposo', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  const clock = mock.clock(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  let screen = '❯\xa0mensaje a medio escribir\n'
  const spawned: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: screen, stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'uno' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  // M1: turno cortado con Esc (isAborted: true) no consume el pendiente ni intenta /exit.
  await $.turn.complete({ turnId: 't1', reason: 'aborted', answer: '', durationMs: 500, isAborted: true, usage: null } as any)
  await new Promise((r) => setTimeout(r, 30))
  expect(spawned).toEqual([])
  expect(exits).toEqual([])
  const afterAbort = JSON.stringify(await m.drawn())
  expect(afterAbort).toContain('pendiente')
  expect(afterAbort).toContain('próximo turno')
  expect(afterAbort).not.toContain('próximo reposo')
  // M2: próximo turno termina normal pero hay borrador en el prompt → sigue pendiente con aviso.
  await $.turn.start({ turnId: 't2', text: 'dos' })
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('texto en el prompt'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(spawned).toEqual([])
  expect(exits).toEqual([])
  expect(JSON.stringify(await m.drawn())).toContain('pendiente')
  // M-a: borrar el borrador en reposo NO dispara el reinicio por timer (no debe cortar mientras el usuario edita).
  screen = '❯\xa0\n'
  await clock.advance(5000)
  await new Promise((r) => setTimeout(r, 40))
  expect(exits).toEqual([])
  expect(spawned).toEqual([])
  expect(JSON.stringify(await m.drawn())).toContain('pendiente')
  // Recién al cerrar el próximo turno real sin borrador se ejecuta solo.
  await $.turn.start({ turnId: 't3', text: 'tres' })
  await $.turn.complete({ turnId: 't3', reason: 'answer', answer: 'listo', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 50 && !exits.length; i++) await new Promise((r) => setTimeout(r, 10))
  expect(exits).toEqual([1])
  expect(spawned.length).toBe(1)
})

test('GANA EL ÚLTIMO (M3) y verificación real de /model (m1): cambio en caliente cancela reinicio encolado y /model sin efecto no miente ✓', async ($, on) => {
  mock.env(on, { HOME: '/h', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317', HERDR_PANE_ID: 'w1:p1' })
  mock.store(on)
  mock.clock(on)
  let modelNow = 'gon/claude-opus-5-5'
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.model', async () => ({ value: modelNow }))
  on('session.cwd', async () => ({ value: '/h/proj' }))
  const exits: number[] = []
  const spawned: string[][] = []
  let applyModel = true
  on('command.run', { command: 'exit' }, async () => (exits.push(1), { text: '' }))
  on('command.run', { command: 'model' }, async (_$: any, e: any) => {
    if (applyModel) modelNow = e.args
    return { text: '' }
  })
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'gon/claude-opus-5-5' }, { id: 'nan/qwen3.8-flash' }, { id: 'ds/deepseek-v4-pro' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/h/proj', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  // Encola "volver a Anthropic" y luego elige "usar acá" a qwen3.8-flash → gana el último, se cancela el reinicio.
  await m.press({ key: 'mdl-back' })
  expect(JSON.stringify(await m.drawn())).toContain('se aplica al terminar el turno')
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('✓'); i++) await new Promise((r) => setTimeout(r, 10))
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  await new Promise((r) => setTimeout(r, 40))
  expect(exits).toEqual([])
  expect(spawned).toEqual([])
  // m1: si /model resuelve pero session.model() sigue en el viejo, avisa ⚠ y no miente ✓.
  await $.turn.start({ turnId: 't2', text: 'dos' })
  applyModel = false
  await m.press({ key: 'mdl-ds/deepseek-v4-pro' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('siguió en'); i++) await new Promise((r) => setTimeout(r, 10))
  const lied = JSON.stringify(await m.drawn())
  expect(lied).toContain('⚠')
  expect(lied).toContain('siguió en')
  expect(lied).not.toContain('✓ deepseek-v4-pro')
})

test('REINICIO DIFERIDO: cancelar en pleno flush no revive acctNote, y si /exit falla limpia el ayudante RELAUNCH_PY', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  mock.clock(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  on('session.model', async () => ({ value: 'claude-sonnet-5-5' }))
  let holdRead: (() => void) | undefined
  let shouldHold = true
  const spawned: string[][] = []
  const killed: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'gon/claude-sonnet-5-5' }, { id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') {
      if (shouldHold) {
        shouldHold = false
        await new Promise<void>((res) => (holdRead = res))
      }
      return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    if (a[0] === 'sh' && String(a[2] || '').includes('nerv-relaunch') && String(a[2] || '').includes('kill')) killed.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('command.run', { command: 'exit' }, async () => {
    throw new Error('exit falló')
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.turn.start({ turnId: 't1', text: 'uno' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await $.command.run({ command: 'nerv', args: 'cuenta gon' })
  expect(JSON.stringify(await m.drawn())).toContain('pendiente')
  // Termina t1 y arranca flush; mientras lee el pane, el usuario cancela el pendiente.
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 40 && !holdRead; i++) await new Promise((r) => setTimeout(r, 10))
  await m.press({ key: 'acct-cancel-pend' })
  holdRead!()
  await new Promise((r) => setTimeout(r, 40))
  expect(spawned).toEqual([])
  const afterCancel = JSON.stringify(await m.drawn())
  expect(afterCancel).not.toContain('pendiente')
  expect(afterCancel).not.toContain('gon:')
  // Ahora encola un cambio de modelo donde /exit falla: debe matar el ayudante RELAUNCH_PY huérfano.
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't2', text: 'dos' })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: 'fin', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 50 && !JSON.stringify(await m.drawn()).includes('no pude cerrar'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(spawned.length).toBe(1)
  expect(spawned[0]![3]).toContain('# nerv-relaunch')
  expect(killed.length).toBe(1)
  expect(killed[0]!.join(' ')).toContain('w1:p1')
  expect(JSON.stringify(await m.drawn())).toContain('pendiente')
})

test('MODELOS: si el turno cierra justo antes de $.command.run(/model) cae al envío en reposo, y un click viejo no pisa al nuevo', async ($, on) => {
  mock.env(on, { HOME: '/h', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317', HC_TERMINAL_ID: 't3h' })
  mock.store(on)
  mock.clock(on)
  let modelNow = 'gon/claude-opus-5-5'
  let holdModelCheck: (() => void) | undefined
  let holdOnce = false
  on('fs.read', async () => ({ value: '' }))
  on('fs.write', async () => ({ value: undefined }))
  on('session.model', async () => {
    if (holdOnce) {
      holdOnce = false
      await new Promise<void>((res) => (holdModelCheck = res))
      return { value: 'nan/qwen3.8-flash' }
    }
    return { value: modelNow }
  })
  const sent: string[] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'hc' && a[1] === 'read') return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    if (a[0] === 'sh' && String(a[2]).startsWith('setsid')) {
      sent.push(String(a[3]))
      const m = /\/model ([^\s']+)/.exec(String(a[3]))
      if (m) modelNow = m[1]!
      return { value: { exitCode: 0, stdout: '', stderr: '' } }
    }
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }, { id: 'ds/deepseek-v4-pro' }] }), stderr: '' } }
    return { value: { exitCode: 1, stdout: '', stderr: '' } }
  })
  let holdCmd: ((err: Error) => void) | undefined
  let failStopped = true
  on('command.run', { command: 'model' }, (_$: any, e: any) => {
    if (failStopped) {
      failStopped = false
      return new Promise((_res, rej) => (holdCmd = rej))
    }
    modelNow = e.args
    return Promise.resolve({ text: '' })
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  // Caso A: el turno termina justo cuando $.command.run(/model) rechaza por sesión parada → fallback al pane.
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && !holdCmd; i++) await new Promise((r) => setTimeout(r, 10))
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  holdCmd!(new Error('the session was stopped and nobody has sent in'))
  for (let i = 0; i < 60 && !JSON.stringify(await m.drawn()).includes('✓ qwen3.8-flash'); i++) await new Promise((r) => setTimeout(r, 25))
  expect(sent.length).toBe(1)
  expect(sent[0]).toContain('/model nan/qwen3.8-flash')
  expect(JSON.stringify(await m.drawn())).toContain('✓ qwen3.8-flash')
  // Caso B: durante un nuevo turno, el primer click queda esperando session.model(); un segundo click gana y no es pisado.
  await $.turn.start({ turnId: 't2', text: 'dos' })
  holdOnce = true
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && !holdModelCheck; i++) await new Promise((r) => setTimeout(r, 10))
  await m.press({ key: 'mdl-ds/deepseek-v4-pro' })
  await m.press({ key: 'mdl-here' })
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('✓ deepseek-v4-pro'); i++) await new Promise((r) => setTimeout(r, 10))
  holdModelCheck!()
  await new Promise((r) => setTimeout(r, 30))
  const finalDraw = JSON.stringify(await m.drawn())
  expect(finalDraw).toContain('✓ deepseek-v4-pro')
  expect(finalDraw).not.toContain('✓ qwen3.8-flash')
})

test('CUENTA en CPAM con /nerv cuenta: un cambio posterior antes del tick cancela el hotCpam diferido', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317' })
  mock.store(on)
  mock.clock(on)
  let modelNow = 'gon/claude-opus-5-5'
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.model', async () => ({ value: modelNow }))
  on('session.cwd', async () => ({ value: '/h/proj' }))
  const modelCmds: string[] = []
  on('command.run', { command: 'model' }, async (_$: any, e: any) => {
    modelCmds.push(e.args)
    modelNow = e.args
    return { text: '' }
  })
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'gon/claude-opus-5-5' }, { id: 'priv8/claude-opus-5-5' }] }), stderr: '' } }
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  await $.session.start({ cwd: '/h/proj', surface: null, isInteractive: false })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await $.command.run({ command: 'nerv', args: 'cuenta priv8' })
  // Antes del próximo tick, el usuario decide pasar a personal (encolado al cierre del turno).
  const r2: any = await $.command.run({ command: 'nerv', args: 'cuenta personal' })
  expect(r2.text).toContain('se aplica al terminar el turno')
  await new Promise((r) => setTimeout(r, 30))
  expect(modelCmds).toEqual([])
  const drawn = JSON.stringify(await m.drawn())
  expect(drawn).toContain('personal')
  expect(drawn).toContain('pendiente')
})

test('REINICIO DIFERIDO (m1+m5): re-tocar tras Esc no pierde el pendiente si /exit rechaza, y /clear cancela el pendiente', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', HERDR_WORKSPACE_ID: 'w1' })
  mock.store(on)
  mock.clock(on)
  let sid = 's1'
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: sid }))
  on('session.cwd', async () => ({ value: '/tmp' }))
  const spawned: string[][] = []
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'nan/qwen3.8-flash' }] }), stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'read') return { value: { exitCode: 0, stdout: '❯\xa0\n', stderr: '' } }
    if (a[0] === 'herdr' && a[2] === 'process-info')
      return { value: { exitCode: 0, stdout: JSON.stringify({ result: { process_info: { foreground_processes: [{ name: 'claude', argv: ['claude'] }] } } }), stderr: '' } }
    if (a.join(' ').includes('"type":"user"')) return { value: { exitCode: 0, stdout: '', stderr: '' } }
    if (a[0] === 'sh' && a[2]?.startsWith('setsid')) spawned.push(a)
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  let failExit = true
  const exits: number[] = []
  on('command.run', { command: 'exit' }, async () => {
    if (failExit) {
      failExit = false
      throw new Error('the session was stopped and nobody has sent input since')
    }
    exits.push(1)
    return { text: '' }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', async (_$: any, e: any) => ({ text: e.answer }))
  await $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })
  await $.command.run({ command: 'nerv', args: 'modelos' })
  await $.turn.start({ turnId: 't1', text: 'uno' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'Pane', requestId: 'nerv', props: PANE_PROPS })
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  // Corta con Esc → queda pendiente con pendingWait='abort'.
  await $.turn.complete({ turnId: 't1', reason: 'aborted', answer: '', durationMs: 500, isAborted: true, usage: null } as any)
  // m1: volver a tocar "cambiar acá" tras Esc cuando /exit rechaza NO pierde el pendiente.
  await m.press({ key: 'mdl-nan/qwen3.8-flash' })
  await m.press({ key: 'mdl-swap' })
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('no pude cerrar'); i++) await new Promise((r) => setTimeout(r, 10))
  const afterRetry = JSON.stringify(await m.drawn())
  expect(afterRetry).toContain('sigue pendiente')
  expect(afterRetry).toContain('mdl-cancel-pend')
  // m5: si cambia la conversación (/clear cambia session.id de s1 a s2), el próximo cierre cancela el pendiente y no reinicia.
  spawned.length = 0
  sid = 's2'
  await $.turn.start({ turnId: 't2', text: 'nuevo chat' })
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: 'ok', durationMs: 500, isAborted: false, usage: null } as any)
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('conversación cambió'); i++) await new Promise((r) => setTimeout(r, 10))
  expect(exits).toEqual([])
  expect(spawned).toEqual([])
  const afterClear = JSON.stringify(await m.drawn())
  expect(afterClear).toContain('conversación cambió')
  expect(afterClear).not.toContain('mdl-cancel-pend')
})

test('CUENTA en banda AbovePrompt (m2): muestra los errores ⚠ aunque el menú ya se haya cerrado', async ($, on) => {
  mock.env(on, { HOME: '/h', HERDR_PANE_ID: 'w1:p1', ANTHROPIC_BASE_URL: 'http://127.0.0.1:8317' })
  mock.store(on)
  mock.clock(on)
  on('fs.read', async () => ({ value: '' }))
  on('session.id', async () => ({ value: 's1' }))
  on('session.model', async () => ({ value: 'gon/claude-opus-5-5' }))
  on('session.cwd', async () => ({ value: '/h/proj' }))
  on('command.run', { command: 'model' }, async () => ({ text: '' }))
  on('process.run', async (_$: any, e: any) => {
    const a = e.argv as string[]
    if (a[0] === 'sh' && a[2]?.includes('/v1/models'))
      return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ id: 'gon/claude-opus-5-5' }, { id: 'priv8/claude-opus-5-5' }] }), stderr: '' } }
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('session.start', async (_$: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', async (_$: any, e: any) => ({ turnId: e.turnId }))
  await $.session.start({ cwd: '/h/proj', surface: null, isInteractive: false })
  await $.turn.start({ turnId: 't1', text: 'hola' })
  const m: any = await ($ as any).ui.mount({ plugin: 'nerv', surface: 'terminal', component: 'AbovePrompt', requestId: 'nerv', props: { hasSurvey: false } })
  await m.press({ key: 'band-acct' })
  for (let i = 0; i < 40 && !(await m.find({ key: 'band-go-priv8' })); i++) await new Promise((r) => setTimeout(r, 10))
  // Al elegir priv8 en caliente, cierra el menú; /model no aplica (session.model sigue en gon/) y falla con ⚠.
  await m.press({ key: 'band-go-priv8' })
  for (let i = 0; i < 40 && !JSON.stringify(await m.drawn()).includes('siguió en'); i++) await new Promise((r) => setTimeout(r, 10))
  const band = JSON.stringify(await m.drawn())
  expect(band).toContain('⚠')
  expect(band).toContain('siguió en')
})
