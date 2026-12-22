const PANE = 'nerv'
const THEMES = {
  eva01: { label: 'EVA-01', purple: '#8b5cf6', violet: '#7b3fb8', lime: '#a3e635', amber: '#f59e0b', orange: '#ff7a1a', red: '#ef4444', pink: '#ff4d6d', cyan: '#22d3ee', text: '#ece2fb', muted: '#8a73ad', dim: '#5b4a75', todo: '#f0c987', ink: '#140c22', deep: '#2e2340', chip: '#241a33', chipDim: '#1c1529', tabBg: '#3a2560', trail: '#1c1526', spark: '#4b2a7a' },
  eva00: { label: 'EVA-00', purple: '#3b82f6', violet: '#60a5fa', lime: '#facc15', amber: '#f59e0b', orange: '#fb923c', red: '#ef4444', pink: '#ff4d6d', cyan: '#7dd3fc', text: '#e5e7eb', muted: '#8b9bb4', dim: '#475569', todo: '#fde68a', ink: '#0b1220', deep: '#1e2a44', chip: '#16213a', chipDim: '#111a2e', tabBg: '#1d3a70', trail: '#101828', spark: '#1e40af' },
  eva02: { label: 'EVA-02', purple: '#ef4444', violet: '#dc2626', lime: '#fbbf24', amber: '#f59e0b', orange: '#f97316', red: '#ef4444', pink: '#ff4d6d', cyan: '#fdba74', text: '#fde8e1', muted: '#b0857a', dim: '#6b3b33', todo: '#fcd34d', ink: '#1a0a08', deep: '#3a1a14', chip: '#2c1410', chipDim: '#22100c', tabBg: '#5a1a14', trail: '#1f0d0a', spark: '#7f1d1d' },
  eva08: { label: 'EVA-08', purple: '#ec4899', violet: '#f472b6', lime: '#22c55e', amber: '#f59e0b', orange: '#fb923c', red: '#ef4444', pink: '#ff4d6d', cyan: '#4ade80', text: '#fce7f3', muted: '#b47e9e', dim: '#6b3a5a', todo: '#f9a8d4', ink: '#1a0a14', deep: '#3a1430', chip: '#2c1224', chipDim: '#220e1c', tabBg: '#5c1846', trail: '#1f0b18', spark: '#86198f' },
  mark06: { label: 'MK.06', purple: '#3b82f6', violet: '#1e3a8a', lime: '#cbd5e1', amber: '#f59e0b', orange: '#94a3b8', red: '#ef4444', pink: '#ff4d6d', cyan: '#93c5fd', text: '#e2e8f0', muted: '#94a3b8', dim: '#475569', todo: '#e2e8f0', ink: '#0a0f1e', deep: '#1e293b', chip: '#172036', chipDim: '#111827', tabBg: '#1e3a8a', trail: '#0f172a', spark: '#1e3a8a' },
}
type ThemeId = keyof typeof THEMES
const THEME_IDS = Object.keys(THEMES) as ThemeId[]
const int = (h: string) => parseInt(h.slice(1), 16)
const rgbOf = (t: (typeof THEMES)[ThemeId]) => ({
  purple: int(t.purple),
  violet: int(t.violet),
  lime: int(t.lime),
  orange: int(t.orange),
  red: int(t.red),
  pink: int(t.pink),
  amber: int(t.amber),
  cyan: int(t.cyan),
  deep: int(t.deep),
  ink: int(t.ink),
  trail: int(t.trail),
  spark: int(t.spark),
  none: 0x01000000,
})
let themeId: ThemeId = 'eva01'
let C = { ...THEMES.eva01 }
let RGB = rgbOf(THEMES.eva01)
const applyTheme = (id: string) => {
  if (!THEME_IDS.includes(id as ThemeId)) return false
  themeId = id as ThemeId
  C = { ...THEMES[themeId] }
  RGB = rgbOf(THEMES[themeId])
  return true
}
const EDIT_TOOLS = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']
const LONG_TURN_MS = 180000
const BATTERY_AT = 85
const TABS = [
  { id: 'magi', label: 'MAGI', hotkey: '1' },
  { id: 'git', label: 'GIT', hotkey: '2' },
  { id: 'hw', label: 'HW', hotkey: '3' },
  { id: 'live', label: 'EN VIVO', hotkey: '4' },
  { id: 'forge', label: 'FORGE', hotkey: '5' },
  { id: 'nodd', label: 'NODD', hotkey: '6' },
  { id: 'cortex', label: 'CORTEX', hotkey: '7' },
  { id: 'yt', label: 'YOUTUBE', hotkey: '8' },
  { id: 'models', label: 'MODELOS', hotkey: '9' },
  { id: 'edd', label: 'EDD', hotkey: '0' },
  { id: 'side', label: 'SIDE CHAT', hotkey: 's' },
]
const PHASES = ['explore', 'plan', 'build', 'veredicto']
const SPIN = ['◐', '◓', '◑', '◒']

let quiet = false
let placedOnce = false
let paneOpen = false
let away = false
const stats = { invalidates: 0, hcGets: 0, ghRuns: 0, awkRuns: 0 }
let fast: { cancel: () => void }[] = []
let tab = 'magi'
let pinned = ''
let frame = 0
let working = false
let turnStart = 0
let model = ''
let project = ''
let cwdNow = ''
let gitRoot = ''
let branch = ''
let home = ''
let paneId = ''
let sessionId = ''
let usage: any = undefined
let account = ''
let samples: { t: number; pct: number }[] = []
let activity: { tool: string; label: string; start: number } | undefined
let lastProgress = 0
const unverified = new Set<string>()
let lastErr = ''
let errCount = 0
let patternBlue: { tool: string; count: number; text: string } | undefined
const failedCmds = new Set<string>()
let confettiUntil = 0
const tasks = new Map<string, { kind: string; desc: string; start: number; end?: number; status?: string }>()
const agentToUse = new Map<string, string>()
let prs: any[] | undefined
let ws: { days: Record<string, number>; repos: any[]; recent: any[] } | undefined
let wsAt = 0
let wsBusy = false
let prsWide = false
let prError = ''
let ghMe = ''
let prsAt = 0
let commitDays: Record<string, number> = {}
let commitAuthor = ''
let gitInfo: any = { ok: false, upstream: '', ahead: 0, behind: 0, dirty: 0, recent: [] }
const folded = new Set<string>()
let sessionTasks: { id: string; subject: string; status: string; blockedBy: string[] }[] = []
let configDir = ''
let acctMenu = false
let acctNote = ''
let acctNoteAt = 0
const setAcctNote = ($: any, s: string) => {
  acctNote = s
  acctNoteAt = s ? now() : 0
  if (s.startsWith('⚠'))
    setTimeout(() => {
      if (acctNote === s && now() - acctNoteAt >= 10000) $.ui.invalidate('ui.render')
    }, 10050)
}
const emails: Record<string, string> = {}
// Cuentas de una sesión con ~/.claude: personal va directo a Anthropic; las que no tienen `conf`
// van por el CPAM con un modelo de su prefijo (gon/ = la cuenta personal de Gon por el CPAM).
// priv8 está pausada: `optional` = sólo se ofrece mientras el CPAM exponga modelos priv8/.
const ACCOUNTS: { id: string; conf: string; tag: string; optional?: boolean }[] = [
  { id: 'personal', conf: '.claude.json', tag: 'PERSONAL' },
  { id: 'gon', conf: '', tag: 'CPAM gon/' },
  { id: 'priv8', conf: '', tag: 'CPAM priv8/', optional: true },
]
let health = { ok: true, when: '', text: '' }
let recap: { prompt: string; at: number } | undefined
let hw: any = undefined
let hwBusy = false
const cpuHist: number[] = []
const gpuHist: number[] = []
type LiveCam = { on: boolean; w: number; h: number; fps: number; cpu: number }
type LiveDcMember = { name: string; self: boolean; speaking: boolean; mute: boolean; deaf: boolean; streaming: boolean }
type LiveDc = { ch: string; g: string; n: number; m: LiveDcMember[]; live: boolean; vc: number; v: string[] }
export type LiveChatMsg = { a: string; t: string; ts: number; self: boolean }
let live: {
  cam: LiveCam
  ip: LiveCam & { mode: string; scene: string; blur: boolean; name: string; bat: number; charging: boolean; lens: string; reach: boolean }
  text: string
  discord: boolean
  dc: LiveDc | null | undefined
  chat: LiveChatMsg[] | undefined
  busy: boolean
  n: number
} = {
  cam: { on: false, w: 0, h: 0, fps: 0, cpu: 0 },
  ip: { on: false, w: 0, h: 0, fps: 0, cpu: 0, mode: '', scene: '', blur: false, name: '', bat: -1, charging: false, lens: '', reach: false },
  text: '',
  discord: false,
  dc: undefined,
  chat: undefined,
  busy: false,
  n: 0,
}
let liveText: string | undefined
let liveTextKey = 0
let bodyOffset = 0
let bodyMax = 0
let bodyTab = ''
let lastView = 0
let openDrop = ''
const forgeAccounts: Record<string, boolean> = {}
const cardScroll: Record<string, number> = {}
const cardMax: Record<string, number> = {}
let cardHits: { key: string; top: number; bottom: number }[] = []
// Filas del cuerpo que se ven (entre la cabecera y el pie del EFFORT), en filas del pane.
let bodyWin = { top: 0, bottom: 0 }
let lastContent = 0
let ramTotal = ''
let effort: string | number | undefined
let effortPick: string | undefined
let effortPending = false
let settingsEffort = ''
let effortFrom = 0
let effortAt = 0
let forge: any = undefined
let nodd: any = undefined
let edd: any = undefined
const eddAnswers: Record<string, string> = {}
let cortex: { stats?: any; recent?: any[]; err?: string; at?: number } = {}
let blue = { ars: 1555, live: false, at: 0 }
type YtItem = { id: string; title: string; ch: string; d: number }
let yt: { results: YtItem[]; queue: YtItem[]; query: string; busy: boolean; err: string; now?: { pos?: number; dur?: number; pause?: boolean; idx: number; vol?: number; title?: string } } = { results: [], queue: [], query: '', busy: false, err: '' }
let runDir = '/tmp'
// Dentro de la Herdr app herdr-core le pone HC_TERMINAL_ID a cada terminal: no hay HERDR_PANE_ID
// (la visibilidad sale de checkAppFocus) y herdr-core rechaza las imágenes kitty por archivo
// (t=f → EINVAL unsupported medium): ahí las imágenes van como bytes PNG, leídos una vez.
let inHerdrApp = false
let hcId = ''
const imgBytes: Record<string, string> = {}
const imgObj: Record<string, { png: string }> = {}
// Un mismo archivo devuelve el mismo objeto {png}: así el diff de la app no reenvía el PNG en cada render.
export const pngSource = (cache: Record<string, { png: string }>, file: string, b: string) =>
  (cache[file] ??= { png: b })
function imgSource($: any, file: string) {
  if (!inHerdrApp) return { file, format: 'png' }
  const b = imgBytes[file]
  if (b) return pngSource(imgObj, file, b)
  if (b === undefined) {
    imgBytes[file] = ''
    $.fs
      .read(file, { as: 'bytes' })
      .then((r: any) => {
        imgBytes[file] = r?.base64 || ''
        if (imgBytes[file]) {
          pngSource(imgObj, file, imgBytes[file])
          $.ui.invalidate('ui.render')
        }
      })
      .catch(() => undefined)
  }
  return undefined
}
let ytDraft = ''
let ytVolDraft: string | undefined
let ytVolKey = 0
const ytThumb: Record<string, string> = {}
const ytThumbPath = (id: string) => `${home}/.cache/nerv/yt/${id}-640.png`
let ytRecent: string[] = []
const ytSock = () => `${runDir}/nerv-yt.sock`
const YT_COOKIES = 'chrome+gnomekeyring:Default'
let ytCookiesOk = true
const YT_FILL = [
  'sock=$1; ck=$2; map=$3; shift 3',
  'for id in "$@"; do',
  '  u=$(yt-dlp --cookies-from-browser "$ck" -f bestaudio/best -g --no-warnings "https://youtu.be/$id" 2>/dev/null | head -1)',
  '  [ -S "$sock" ] || exit 0',
  '  case "$u" in http*) c="{\\"command\\":[\\"loadfile\\",\\"$u\\",\\"append\\"]}" ;; *) c="{\\"command\\":[\\"loadfile\\",\\"https://youtu.be/$id\\",\\"append\\",-1,\\"ytdl=yes\\"]}" ;; esac',
  '  case "$u" in http*) printf "%s\\t%s\\n" "$u" "$id" >> "$map" ;; esac',
  '  printf "%s\\n" "$c" | socat -t 1 - UNIX-CONNECT:"$sock" >/dev/null 2>&1 || exit 0',
  'done',
].join('\n')
const ytState = () => `${runDir}/nerv-yt.json`
const YT_KILL = 'for p in $(pgrep -x mpv) $(pgrep -x bash); do tr "\\0" "\\n" </proc/$p/cmdline 2>/dev/null | grep -qx -e "--input-ipc-server=$1" -e nerv-yt-fill && [ "$p" != $$ ] && kill "$p"; done; true'
let ytStarting = 0
const ytStartFile = () => `${runDir}/nerv-yt.starting`
const ytPend = new Set<string>()
const ytMapPath = () => `${runDir}/nerv-yt.map`
let ytMap: Record<string, string> = {}
let ytItems: Record<string, YtItem> = {}
let ytFilesSize = -1
let ytLegacy: YtItem[] = []
let ytNote = ''
// Íconos de Nerd Font (una celda en JetBrainsMono Nerd Font). Los emojis ⏮ ⏸ ⏭ no están en la fuente
// y la terminal los dibuja como bloques de color.
const YT_ICON = { prev: '\uf048', pause: '\uf04c', next: '\uf051', heart: '\uf004' }
// Corta la carga del resto de la cola (el bash `nerv-yt-fill`) sin tocar el reproductor.
const YT_STOP_FILL = 'for p in $(pgrep -x bash); do tr "\\0" "\\n" </proc/$p/cmdline 2>/dev/null | grep -qx nerv-yt-fill && [ "$p" != $$ ] && kill "$p"; done; true'
// Video opcional: el reproductor sigue siendo el de solo audio y este script de mpv, que se carga la
// primera vez que se prende el chip, le suma el video como pista aparte. Así la cola, el mapa url→id y
// la posición no se tocan. NERV manda `on`/`off` en YT_VIDEO_KEY. Al cerrar la ventana el script deja en
// ytClosedPath() dónde estaba: así cualquier sesión se entera con un stat, sin preguntarle nada a mpv.
const YT_VIDEO_APP = 'nerv-yt-video'
const YT_VIDEO_KEY = 'user-data/nerv-yt-video'
const ytVideoPath = () => `${runDir}/nerv-yt-video.lua`
const ytClosedPath = () => `${runDir}/nerv-yt-video.closed`
let ytVideo = false
type YtRect = { x: number; y: number; w: number; h: number }
let ytWin: YtRect | undefined
let ytPlacing = 0
export const ytVideoLua = (app: string, key: string, cookies: string, map: string, closed: string, hypr: string) => `
local APP, KEY, COOKIES, MAP, CLOSED, HYPR = ${[app, key, cookies, map, closed, hypr].map((x) => JSON.stringify(x)).join(', ')}
local on, turn, cache, busy, reloaded = false, 0, {}, {}, nil

local function id_of(path)
  local id = path:match('youtu%.be/([%w_-]+)')
  if id then return id end
  local f = io.open(MAP)
  if not f then return nil end
  for line in f:lines() do
    local u, i = line:match('^(.-)\t(.+)$')
    if u == path then id = i end
  end
  f:close()
  return id
end

-- Las URLs de YouTube vencen a las 6 horas: una resuelta hace más de 3 no se reusa.
local function resolve(id, cb)
  local c = cache[id]
  if c and mp.get_time() - c.at < 10800 then return cb(c.url) end
  if busy[id] then busy[id] = cb return end
  busy[id] = cb
  local limit
  local run = mp.command_native_async({ name = 'subprocess', playback_only = false, capture_stdout = true, capture_stderr = true,
    args = { 'yt-dlp', '--cookies-from-browser', COOKIES, '-f', 'bestvideo[height<=480]/best[height<=480]', '-g', '--no-warnings', 'https://youtu.be/' .. id } },
    function(_, r)
      if limit then limit:kill() end
      local url = r and (r.stdout or ''):match('^(http%S+)')
      if url then cache[id] = { url = url, at = mp.get_time() } end
      local done = busy[id]
      busy[id] = nil
      done(url)
    end)
  -- Si yt-dlp se cuelga (llavero, red) se corta: el aviso de arriba llega sin URL y sigue el plan sin cookies.
  if busy[id] then limit = mp.add_timeout(30, function() mp.abort_async_command(run) end) end
end

-- Deja resuelto el video del tema que sigue, así aparece apenas arranca.
local function ahead()
  if not on or not mp.get_property('current-tracks/video/id') then return end
  local path = mp.get_property('playlist/' .. (mp.get_property_number('playlist-pos', 0) + 1) .. '/filename')
  local id = path and not path:find('youtu.be/', 1, true) and id_of(path)
  if id and not cache[id] and not busy[id] then resolve(id, function() end) end
end

local function attach()
  if not on then return end
  turn = turn + 1
  local mine, path = turn, mp.get_property('path')
  if not path then return end
  -- Los temas que resuelve mpv ya traen el video, a veces en varias calidades: la mejor de hasta 480p.
  local best
  for _, t in ipairs(mp.get_property_native('track-list', {})) do
    local h = t.type == 'video' and not t.albumart and t['demux-h']
    if h and h <= 480 and (not best or h > best['demux-h']) then best = t end
  end
  if best then
    mp.set_property('vid', best.id)
    return ahead()
  end
  local id = id_of(path)
  if not id then return mp.osd_message('este tema no tiene video', 4) end
  mp.osd_message('cargando el video…', 30)
  resolve(id, function(url)
    if not on or mine ~= turn then return end
    if url and mp.commandv('video-add', url, 'select') then
      mp.osd_message('')
      return ahead()
    end
    cache[id] = nil
    -- Sin cookies la URL directa da 403: mpv vuelve a resolver el mismo tema, en la misma posición.
    if path:find('youtu.be/', 1, true) and reloaded ~= path then
      reloaded = path
      mp.set_property('start', tostring(mp.get_property_number('time-pos', 0)))
      return mp.commandv('playlist-play-index', 'current')
    end
    mp.osd_message('no se pudo cargar el video', 4)
  end)
end

local function set(want)
  if want == on then return end
  on = want
  turn = turn + 1
  if on then
    -- target-colorspace-hint: sin esto mpv y el driver Vulkan piden los dos el color de la ventana y Hyprland corta la conexión.
    for k, v in pairs({ ['target-colorspace-hint'] = 'no', ['wayland-app-id'] = APP, title = 'NERV · \${media-title}', border = 'no', osc = 'no', ['auto-window-resize'] = 'no',
      ['ytdl-format'] = 'bestvideo[height<=480]+bestaudio/best[height<=480]' }) do mp.set_property(k, v) end
    mp.set_property('force-window', 'yes')
    attach()
  else
    mp.set_property('ytdl-format', 'bestaudio/best')
    mp.set_property('force-window', 'no')
    mp.set_property('vid', 'no')
    for _, t in ipairs(mp.get_property_native('track-list', {})) do
      if t.type == 'video' and t.external then mp.commandv('video-remove', t.id) end
    end
  end
end

mp.register_event('file-loaded', function()
  if reloaded then mp.set_property('start', 'none') end
  if reloaded ~= mp.get_property('path') then reloaded = nil end
  attach()
end)
mp.observe_property('playlist-count', 'native', ahead)
mp.observe_property(KEY, 'native', function(_, v) set(v == 'on') end)
local closing = false
local function close()
  if closing or not on then return end
  closing = true
  local run
  local limit = mp.add_timeout(2, function() mp.abort_async_command(run) end)
  run = mp.command_native_async({ name = 'subprocess', playback_only = false, capture_stdout = true, args = { 'hyprctl', '-i', HYPR, 'clients', '-j' } }, function(_, r)
    limit:kill()
    closing = false
    if not on then return end
    local win = {}
    for _, c in ipairs(r and require('mp.utils').parse_json(r.stdout or '') or {}) do
      if c.class == APP then win = { x = c.at[1], y = c.at[2], w = c.size[1], h = c.size[2] } end
    end
    local f = io.open(CLOSED .. '.tmp', 'w')
    if f then
      f:write((require('mp.utils').format_json(win)))
      f:close()
      os.rename(CLOSED .. '.tmp', CLOSED)
    end
    mp.set_property(KEY, 'off')
  end)
end
for _, k in ipairs({ 'CLOSE_WIN', 'q', 'Q' }) do mp.add_forced_key_binding(k, 'nerv-cerrar-' .. k, close) end
`
// Dónde va la ventana: donde la dejó Gon si ese lugar sigue en algún monitor; si no, abajo a la derecha del que tiene foco.
export const ytWinRect = (monitors: any[], saved?: YtRect): YtRect | undefined => {
  const area = (m: any) => {
    const [w, h] = m.transform % 2 ? [m.height, m.width] : [m.width, m.height]
    return { x: m.x, y: m.y, w: w / (m.scale || 1), h: h / (m.scale || 1) }
  }
  if (saved && monitors.map(area).some((a) => saved.x + saved.w / 2 >= a.x && saved.x + saved.w / 2 < a.x + a.w && saved.y + saved.h / 2 >= a.y && saved.y + saved.h / 2 < a.y + a.h)) return saved
  const m = monitors.find((x) => x.focused) || monitors[0]
  if (!m) return undefined
  const a = area(m)
  const [, , right = 0, bottom = 0] = m.reserved || []
  return { x: Math.round(a.x + a.w - right - 480 - 16), y: Math.round(a.y + a.h - bottom - 270 - 16), w: 480, h: 270 }
}
// Ancho en celdas de un título: además de kanji, los emojis ocupan 2 y los modificadores 0.
export const ytCells = (s: string) => {
  let w = 0
  for (const ch of s) w += /[\u200d\ufe0e\ufe0f\u0300-\u036f]/.test(ch) ? 0 : /\p{Extended_Pictographic}/u.test(ch) ? 2 : cellWidth(ch)
  return w
}
// Como `clip`, pero midiendo celdas: un título que mide de más parte el botón en dos renglones.
export const ytClip = (s: string, n: number) => {
  s = String(s ?? '')
  if (ytCells(s) <= n) return s
  let out = ''
  let w = 0
  for (const ch of s) {
    const cw = ytCells(ch)
    if (w + cw > n - 1) break
    out += ch
    w += cw
  }
  return out + '…'
}
const clockOf = (sec: number) => mmss((sec || 0) * 1000)
let cortexKey = ''
let cortexBusy = false
const CORTEX_URL = 'https://cortexmem.com/api/cortex/mcp'
const CORTEX_TYPES: Record<string, string> = { bug_fix: 'bugs', discovery: 'hallazgos', config: 'config', architecture: 'arquitectura', decision: 'decisiones', lesson: 'lecciones', pattern: 'patrones', preference: 'preferencias', session_summary: 'sesiones', context: 'contexto' }
export type CxEvent = { ts: string; kind: string; ws: string; tool: string; ids: number[]; titles: string[]; types: string[]; projects: string[]; workspaces: string[]; session: string; project: string; prompt: string }
export type CxHit = { id: number; type: string; title: string; project: string; workspace: string }
const CX_VERBS: Record<string, string> = {
  memoria_search: 'buscó',
  memoria_recall: 'recordó',
  memoria_get: 'abrió',
  memoria_hint: 'pidió pistas',
  memoria_context: 'cargó el contexto',
  memoria_recent: 'miró lo reciente',
  memoria_timeline: 'miró la línea de tiempo',
  memoria_projects: 'listó proyectos',
  memoria_stats: 'miró estadísticas',
  memoria_session_find: 'buscó sesiones',
  memoria_pending: 'miró pendientes',
  memoria_pending_done: 'cerró un pendiente',
  memoria_save: 'guardó',
  memoria_update: 'actualizó',
  memoria_session_start: 'abrió sesión',
  memoria_session_end: 'cerró la sesión',
  memoria_feedback: 'dio feedback',
  memoria_project_describe: 'describió el proyecto',
  memoria_save_prompt: 'guardó el pedido',
}
const CX_EMOJI: Record<string, string> = { '🐛': 'bug_fix', '💡': 'discovery', '⚙': 'config', '🏛': 'architecture', '🧭': 'decision', '🎓': 'lesson', '🧩': 'pattern', '⭐': 'preference', '📋': 'session_summary', '🗺': 'context' }
const CX_ROWS = 5
const CX_READS = new Set(['memoria_search', 'memoria_recall', 'memoria_get', 'memoria_hint', 'memoria_context', 'memoria_recent', 'memoria_timeline', 'memoria_session_find', 'memoria_pending', 'memoria_projects', 'memoria_stats'])
const CX_SAVES = new Set(['memoria_save', 'memoria_update'])
const CX_AWK = 'd=$(date +%F); echo "$d"; awk -v k="$1" -v f="$2" -v d="$d" \'NR>=k && (f==0 || index($0,d)) {print NR "\\t" $0} END {print NR}\' "$3"'
let cxLog = { path: '', primed: false, line: 0, size: 0, mtime: 0, day: '', missing: false, busy: false, events: [] as CxEvent[] }
let forgeMissing = false
let forgeDraft = ''
const forgeGroup: Record<string, string> = {}

const now = () => Date.now()
const base = (p: string) => (p || '').split('/').filter(Boolean).at(-1) || p
const clip = (s: string, n: number) => {
  s = String(s ?? '')
  return s.length > n ? s.slice(0, Math.max(0, n - 1)) + '…' : s
}
const took = (ms: number) => {
  const sec = Math.max(0, Math.round(ms / 1000))
  if (sec < 60) return `${sec} s`
  const min = Math.floor(sec / 60)
  return min < 60 ? `${min} min ${sec % 60} s` : `${Math.floor(min / 60)} h ${min % 60} min`
}

const shortPath = (p: unknown) => {
  const s = String(p || '')
  if (cwdNow && s.startsWith(cwdNow + '/')) return s.slice(cwdNow.length + 1)
  return home && s.startsWith(home + '/') ? '~' + s.slice(home.length) : s
}

const oneLine = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim()

const toolHead = (tool: string, input: any) => {
  const i = input && typeof input === 'object' ? input : {}
  const mcp = /^mcp__(.+?)__(.+)$/.exec(tool)
  if (mcp) return { name: `${mcp[1]} · ${mcp[2]}`, arg: oneLine(Object.values(i).find((v) => typeof v === 'string') || '') }
  if (tool === 'Bash') return { name: oneLine(i.description) || 'Bash', arg: oneLine(i.command) }
  if (['Read', 'Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) return { name: tool, arg: shortPath(i.file_path ?? i.notebook_path) }
  if (tool === 'Grep' || tool === 'Glob') return { name: tool === 'Grep' ? 'Buscar' : 'Glob', arg: oneLine(i.pattern) + (i.path ? ` en ${shortPath(i.path)}` : '') }
  if (tool === 'Agent' || tool === 'Task') return { name: `Agente${i.subagent_type ? ' ' + i.subagent_type : ''}`, arg: oneLine(i.description) }
  if (tool === 'WebFetch' || tool === 'WebSearch') return { name: tool, arg: oneLine(i.url ?? i.query) }
  const first = Object.values(i).find((v) => typeof v === 'string')
  return { name: tool, arg: oneLine(first || '') }
}

const toolGlyph = (p: { isRunning?: boolean; isErrored?: boolean; isInterrupted?: boolean }) =>
  p.isRunning ? { g: SPIN[frame % 4], c: C.lime } : p.isErrored ? { g: '✖', c: C.red } : p.isInterrupted ? { g: '◌', c: C.dim } : { g: '◇', c: C.purple }

const GROUP_WORDS: Record<string, [string, string]> = {
  Read: ['lectura', 'lecturas'],
  Bash: ['comando', 'comandos'],
  Grep: ['búsqueda', 'búsquedas'],
  Glob: ['búsqueda', 'búsquedas'],
  LS: ['listado', 'listados'],
  WebFetch: ['página', 'páginas'],
  WebSearch: ['búsqueda web', 'búsquedas web'],
  ToolSearch: ['tool cargada', 'tools cargadas'],
}

const groupSummary = (calls: readonly any[]) => {
  const counts = new Map<string, number>()
  for (const c of calls) {
    const w = GROUP_WORDS[c.tool]
    const key = w ? w.join('|') : c.tool
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts].map(([k, n]) => (k.includes('|') ? `${n} ${n === 1 ? k.split('|')[0] : k.split('|')[1]}` : `${n} ${k}`)).join(' · ')
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(s / 60)
  return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`
}
const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const missionNotify = (root: string, project: string, took: string, unverified: number, c: { orange: string; amber: string; lime: string }) => {
  const check = unverified
    ? `<font color="${c.amber}"><b>⚠ ${unverified} sin verificar</b></font>`
    : `<font color="${c.lime}">✓ verificado</font>`
  const body = `<b>${escHtml(project)}</b>  ·  <font color="${c.orange}">⏱ ${took}</font>  ·  ${check}`
  return ['notify-send', '-a', 'NERV', '-i', `${root}/assets/mission-complete.png`, 'MISSION COMPLETE', body]
}
export const missionWindow = (project: string, took: string, unverified: number) => [
  'omarchy-shell',
  'shell',
  'summon',
  'gon.nerv-mission',
  JSON.stringify({ project, took, unverified }),
]
const ago = (ms: number) => {
  const m = Math.floor(ms / 60000)
  return m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.floor(m / 60)} h` : `hace ${Math.floor(m / 1440)} d`
}
const heat = (p: number) => (p >= 90 ? C.red : p >= 70 ? C.amber : C.lime)
const energyBar = (p: number, w: number, hue: string, t = now()) => {
  const safe = Number.isFinite(p) ? p : 0
  const width = Math.max(1, Math.floor(w))
  const filled = Math.max(safe > 0 ? 1 : 0, Math.min(width, Math.round((safe / 100) * width)))
  const base = int(hue)
  const step = Math.floor(t / 70)
  const glint = step % (filled + 4)
  const cells: { ch: number; color: number }[] = []
  for (let i = 0; i < width; i++) {
    if (i < filled) {
      let c = mix(int(C.ink), base, 0.45 + (0.55 * (i + 1)) / filled)
      if (i === glint) c = mix(base, 0xffffff, 0.6)
      else if (i === glint - 1 || i === glint + 1) c = mix(base, 0xffffff, 0.25)
      if (i === filled - 1 && step % 3 === 0) c = mix(c, 0xffffff, 0.35)
      if (safe >= 90 && Math.floor(t / 250) % 2 === 0) c = mix(c, int(C.red), 0.4)
      cells.push({ ch: 0x2501, color: c })
    } else cells.push((step + i * 5) % 29 === 0 ? { ch: 0xb7, color: mix(int(C.dim), base, 0.45) } : { ch: 0x2508, color: int(C.dim) })
  }
  return cells
}

const gaugeCells = (p: number, w: number, hue: string) => {
  const bar = energyBar(p, w, hue)
  return glyphs(w, 1, (x) => [bar[x].ch, bar[x].color])
}

let gauges: { key: string; p: number; w: number; hue: string }[] = []

const dots = (p: number, w: number) => {
  const width = Math.max(0, Math.floor(w))
  const safe = Number.isFinite(p) ? p : 0
  const f = Math.max(0, Math.min(width, Math.round((safe / 100) * width)))
  return '●'.repeat(f) + '·'.repeat(width - f)
}
const blink = () => Math.floor(frame / 4) % 2 === 0
const tag = (text: string, name: string) => (text.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`)) || [])[1]

const label = (e: any) => {
  if (e.tool === 'Bash') return String(e.description || e.command || 'Bash')
  if (EDIT_TOOLS.includes(e.tool) || e.tool === 'Read') return base(String(e.file_path || e.notebook_path || ''))
  if (e.tool === 'Grep' || e.tool === 'Glob') return String(e.pattern || '')
  if (e.tool === 'Agent' || e.tool === 'Task') return String(e.description || '')
  if (e.tool === 'WebFetch') return String(e.url || '').replace(/^https?:\/\//, '').split('/')[0]
  if (e.tool === 'WebSearch') return String(e.query || '')
  return ''
}

const pct = (k: string) => usage?.rateLimits?.find((l: any) => l.kind === k)?.percentUsed

const take = (u: any) => {
  if (!u) return
  usage = u
  const p = pct('five_hour')
  if (typeof p === 'number') {
    samples.push({ t: now(), pct: p })
    samples = samples.filter((s) => now() - s.t < 3600000)
  }
}

const remaining = () => {
  const p = pct('five_hour')
  if (typeof p !== 'number' || samples.length < 2) return undefined
  const first = samples[0]
  const rate = (p - first.pct) / ((now() - first.t) / 60000)
  if (rate <= 0) return undefined
  return ((100 - p) / rate) * 60000
}

const EFFORTS = [
  { id: 'low', name: 'LOW', get hue() { return RGB.cyan } },
  { id: 'medium', name: 'MEDIUM', get hue() { return RGB.lime } },
  { id: 'high', name: 'HIGH', get hue() { return RGB.amber } },
  { id: 'xhigh', name: 'XHIGH', get hue() { return RGB.orange } },
  { id: 'max', name: 'MAX', get hue() { return RGB.red } },
]

const effortLevel = (v = effort) => {
  if (typeof v === 'number') return Number.isFinite(v) ? Math.max(1, Math.min(5, Math.round(Math.log2(Math.max(1024, v) / 1024)) + 1)) : 0
  return EFFORTS.findIndex((x) => x.id === v) + 1
}

const effortName = () => (typeof effort === 'number' && Number.isFinite(effort) ? `${Math.round(effort / 1000)}K` : EFFORTS[effortLevel() - 1]?.name || '–')

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0')

const setEffort = (v: string | number | undefined) => {
  if (v === undefined || v === effort || (typeof v === 'number' && !Number.isFinite(v))) return
  effortFrom = effortShown()
  effortAt = now()
  effort = v
}

const effortShown = () => {
  const k = Math.max(0, Math.min(1, (now() - effortAt) / 1100))
  return effortFrom + (effortLevel() - effortFrom) * (1 - (1 - k) ** 3)
}

const battery = () => (usage?.context?.percent ?? 0) >= BATTERY_AT || (pct('five_hour') ?? 0) >= BATTERY_AT

async function ghEnv($: any, cwd: string) {
  const r = await $.process.run(['git', 'remote', 'get-url', 'origin'], { cwd, timeoutMs: 5000 }).catch(() => undefined)
  const url = r?.stdout?.trim() || ''
  if (!url) return undefined
  if (!/github\.com[:/]gonzalonicolasr\//.test(url)) return {}
  const t = await $.process.run(['gh', 'auth', 'token', '--user', 'gonzalonicolasr'], { timeoutMs: 5000 }).catch(() => undefined)
  return t?.exitCode === 0 ? { GH_TOKEN: t.stdout.trim() } : {}
}

const WS_SCAN = [
  'while IFS= read -r r; do',
  '  [ -e "$r/.git" ] || continue',
  '  e=$(git -C "$r" config user.email 2>/dev/null)',
  '  [ -n "$e" ] || continue',
  '  n=${r%/}; n=${n##*/}',
  '  git -C "$r" log --all --since=26.weeks --format="D %H %ad" --date=short --author="$e" 2>/dev/null',
  '  git -C "$r" log --all -3 --since=26.weeks --format="C%x1f$n%x1f%ct%x1f%h%x1f%s%x1f$r" --author="$e" 2>/dev/null',
  "done | awk '/^D /{ if (!seen[$2]++) c[$3]++; next } { print } END { for (d in c) printf \"D\\x1f%d\\x1f%s\\n\", c[d], d }'",
].join('\n')

const WS_STATE = 'while IFS= read -r r; do printf "%s\\x1f%s\\x1f%s\\n" "$r" "$(git -C "$r" rev-parse --abbrev-ref HEAD 2>/dev/null)" "$(git -C "$r" status --porcelain 2>/dev/null | wc -l)"; done'

async function refreshWorkspace($: any) {
  if (wsBusy || !home) return
  wsBusy = true
  try {
    let roots = [`${home}/projects`]
    try {
      const cfg = JSON.parse(String((await $.fs.read(`${home}/.config/nerv/projects.json`).catch(() => '')) || '{}'))
      if (Array.isArray(cfg.roots) && cfg.roots.length) roots = cfg.roots.map((r: string) => String(r).replace(/^~(?=\/|$)/, home))
    } catch {}
    const dirs: string[] = []
    for (const root of roots) for (const d of ((await $.fs.list(root).catch(() => [])) as any[])) if (d.kind === 'dir') dirs.push(`${root}/${d.name}`)
    const r = await $.process.run(['bash', '-c', WS_SCAN], { stdin: dirs.join('\n') + '\n', timeoutMs: 60000 }).catch(() => undefined)
    if (r?.exitCode !== 0) return
    const days: Record<string, number> = {}
    const commits: any[] = []
    const seen = new Set<string>()
    for (const line of String(r.stdout).split('\n')) {
      const f = line.split('\x1f')
      if (f[0] === 'D') days[f[2]] = (days[f[2]] || 0) + Number(f[1])
      else if (f[0] === 'C' && !seen.has(f[3])) {
        seen.add(f[3])
        commits.push({ repo: f[1], ct: Number(f[2]), h: f[3], s: f[4], path: f[5] })
      }
    }
    commits.sort((a, b) => b.ct - a.ct)
    const last = new Map<string, any>()
    for (const c of commits) if (!last.has(c.repo)) last.set(c.repo, c)
    const top = [...last.values()].slice(0, 6)
    const st = await $.process.run(['bash', '-c', WS_STATE], { stdin: top.map((c) => c.path).join('\n') + '\n', timeoutMs: 30000 }).catch(() => undefined)
    const info = new Map<string, string[]>()
    for (const line of String(st?.stdout || '').split('\n')) if (line) info.set(line.split('\x1f')[0], line.split('\x1f'))
    ws = {
      days,
      repos: top.map((c) => ({ name: c.repo, ct: c.ct, branch: info.get(c.path)?.[1] || '?', dirty: Number(info.get(c.path)?.[2] || 0) })),
      recent: commits.slice(0, 8),
    }
    wsAt = now()
    if (!gitInfo.ok) commitDays = ws.days
    $.ui.invalidate('ui.render')
  } finally {
    wsBusy = false
  }
}

async function refreshWidePRs($: any) {
  const who = await $.process.run(['bash', '-c', 'gh auth status 2>&1 | grep -o "account [^ ]*" | cut -d" " -f2 | sort -u'], { timeoutMs: 10000 }).catch(() => undefined)
  const users = String(who?.stdout || '').split('\n').filter(Boolean)
  const all: any[] = []
  for (const u of users) {
    stats.ghRuns++
    const t = await $.process.run(['gh', 'auth', 'token', '--user', u], { timeoutMs: 5000 }).catch(() => undefined)
    if (t?.exitCode !== 0) continue
    stats.ghRuns++
    const r = await $.process
      .run(['gh', 'search', 'prs', '--author', '@me', '--state', 'open', '--limit', '15', '--json', 'repository,number,title,url,isDraft'], { env: { GH_TOKEN: t.stdout.trim() }, timeoutMs: 20000 })
      .catch(() => undefined)
    if (r?.exitCode !== 0) continue
    try {
      for (const p of JSON.parse(r.stdout)) all.push({ ...p, repo: p.repository?.name || '' })
    } catch {}
  }
  prs = all
  prsWide = true
  prError = users.length ? '' : 'sin cuentas de gh'
}

async function refreshPRs($: any) {
  const cwd = await $.session.cwd().catch(() => '')
  if (!cwd) return
  prsAt = now()
  const env = await ghEnv($, cwd)
  if (!env) return refreshWidePRs($)
  prsWide = false
  if (!ghMe) {
    stats.ghRuns++
    const me = await $.process.run(['gh', 'api', 'user', '-q', '.login'], { cwd, env, timeoutMs: 10000 }).catch(() => undefined)
    ghMe = me?.exitCode === 0 ? me.stdout.trim() : ''
  }
  stats.ghRuns++
  const r = await $.process
    .run(['gh', 'pr', 'list', '--state', 'open', '--limit', '20', '--json', 'number,title,reviewDecision,isDraft,statusCheckRollup,url,author'], { cwd, env, timeoutMs: 20000 })
    .catch((err: any) => ({ exitCode: 1, stdout: '', stderr: String(err) }))
  if (r.exitCode !== 0) prError = clip((r.stderr || 'gh falló').split('\n')[0], 60)
  else
    try {
      prs = JSON.parse(r.stdout)
      prError = ''
    } catch {
      prError = 'respuesta de gh ilegible'
    }
}

// Cuenta de la sesión: personal = ~/.claude directo a Anthropic; gon (o priv8) = la misma config
// pero por el CPAM con un modelo de ese prefijo. Otro config dir (Wibond) u otro prefijo: sin menú.
export const acctFor = (o: { configDir: string; home: string; cpam: boolean; model: string }) => {
  if (o.configDir && o.configDir !== `${o.home}/.claude`) return ''
  if (!o.cpam) return 'personal'
  const prefix = /^([\w.-]+)\//.exec(o.model)?.[1] || ''
  return ACCOUNTS.some((a) => !a.conf && a.id === prefix) ? prefix : ''
}
// El modelo `prefix/` al que se pasa: el mismo Claude de ahora si esa cuenta lo tiene, si no el
// mismo tipo (opus/sonnet/haiku) más nuevo, si no el opus más nuevo. '' = el CPAM no expone el prefijo.
export const cpamPick = (ids: readonly string[], prefix: string, model: string) => {
  const mine = ids.filter((x) => x.startsWith(`${prefix}/claude-`)).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  const b = bare(model).replace(/\[.*\]$/, '')
  const fam = /^(?:claude-)?(opus|sonnet|haiku|fable)\b/.exec(b)?.[1] || 'opus'
  return mine.find((x) => x === `${prefix}/${b}`) || mine.find((x) => x.startsWith(`${prefix}/claude-${fam}-`)) || mine.find((x) => x.startsWith(`${prefix}/claude-opus-`)) || mine[0] || ''
}
// A qué cuentas se puede pasar desde `now`: las fijas siempre; las opcionales (priv8, pausada)
// sólo si el CPAM expone algún Claude con su prefijo.
export const acctOptions = (now: string, ids: readonly string[]) =>
  ACCOUNTS.filter((a) => a.id !== now && (!a.optional || ids.some((x) => x.startsWith(`${a.id}/claude-`))))
const acctNow = () => acctFor({ configDir, home, cpam: mdlCpam, model })
const acctName = (id: string) => (emails[id] || mdl.emails[id] || id).split('@')[0]
const acctToggle = ($: any) => {
  acctMenu = !acctMenu
  setAcctNote($, '')
  if (acctMenu) void refreshModels($, true)
  $.ui.invalidate('ui.render')
}

async function loadEmails($: any) {
  for (const a of ACCOUNTS.filter((x) => x.conf)) {
    try {
      emails[a.id] = String(JSON.parse((await $.fs.read(`${home}/${a.conf}`).catch(() => '')) || '{}')?.oauthAccount?.emailAddress || '')
    } catch {}
  }
}

async function switchAccount($: any, id: string, fromCmd = false) {
  // En el mismo pane y la misma conversación: cierra este Claude y lo retoma ahí con la otra cuenta
  // (o aplica en caliente por /model si ya estamos en el CPAM y pasamos a otro prefijo CPAM).
  const cpam = ACCOUNTS.some((a) => a.id === id && !a.conf)
  setAcctNote($, !(mdlCpam && cpam && working) && ((!paneId && !hcId) || !sessionId) ? 'sólo se puede dentro de herdr' : '')
  if (!acctNote && cpam && !mdl.ids.length) await refreshModels($, true)
  let target = cpam ? cpamPick(mdl.ids, id, model) : ''
  if (!acctNote && cpam && !target) {
    await refreshModels($, true) // la lista cacheada puede ser de antes del prefix
    target = cpamPick(mdl.ids, id, model)
  }
  if (!acctNote && cpam && !target) setAcctNote($, mdl.ids.length ? `el CPAM no expone ${id}/ — falta el prefix` : mdl.err || 'el CPAM no respondió')
  const hotCpam = mdlCpam && cpam && working
  if (!acctNote && !hotCpam && ((!paneId && !hcId) || !sessionId)) setAcctNote($, 'sólo se puede dentro de herdr')
  if (!acctNote) {
    if (hotCpam) {
      pendingRelaunch = undefined
      pendingWait = ''
      acctMenu = false
      setAcctNote($, `${acctName(id)}: cambiando (pendiente)…`)
      const hotGen = ++mdlGen
      $.ui.invalidate('ui.render')
      const runHot = async () => {
        if (hotGen !== mdlGen) return
        await useHere($, target)
        if (mdlNoteFor === target) {
          setAcctNote($, mdlNote.startsWith('⚠') ? mdlNote : `${acctName(id)}: ${mdlNote}`)
          $.ui.invalidate('ui.render')
        }
      }
      // Dentro de un hook `command.run` (/nerv cuenta), llamar a `$.command.run` rechaza por deadlock:
      // se suelta en el próximo tick, cuando /nerv ya volvió.
      if (fromCmd) setTimeout(() => void runHot(), 0)
      else await runHot()
    } else if (working) {
      clearHotModel()
      if (pendingRelaunch?.kind === 'model') mdlNote = ''
      pendingRelaunch = { kind: 'account', id: target, acctId: id, label: acctName(id), sid: sessionId || undefined }
      pendingWait = ''
      acctMenu = false
      setAcctNote($, `${acctName(id)}: se aplica al terminar el turno (pendiente)`)
    } else {
      await relaunchHere($, target, undefined, { kind: 'account', id: target, acctId: id, label: acctName(id), sid: sessionId || undefined })
      setAcctNote($, mdlNote.startsWith('⚠') ? mdlNote : `${acctName(id)}: ${mdlNote}`)
    }
  }
  $.ui.invalidate('ui.render')
}

async function refreshTasks($: any) {
  if (!home || !sessionId) return
  const list = (await $.env.get('CLAUDE_CODE_TASK_LIST_ID').catch(() => '')) || sessionId
  const dir = `${configDir || home + '/.claude'}/tasks/${list}`
  const files = ((await $.fs.list(dir).catch(() => [])) as any[]).filter((f) => /^\d+\.json$/.test(f.name))
  const out: typeof sessionTasks = []
  for (const f of files) {
    try {
      const x = JSON.parse((await $.fs.read(`${dir}/${f.name}`).catch(() => '')) || '{}')
      if (x?.subject && x.status !== 'deleted') out.push({ id: String(x.id ?? f.name.slice(0, -5)), subject: String(x.subject), status: String(x.status || 'pending'), blockedBy: (x.blockedBy || []).map(String) })
    } catch {}
  }
  sessionTasks = out.sort((a, b) => Number(a.id) - Number(b.id))
}

async function refreshLocal($: any) {
  await refreshTasks($)
  const cwd = await $.session.cwd().catch(() => '')
  cwdNow = cwd
  project = base(cwd)
  if (!mdlPending) {
    const m = await $.session.model().catch(() => model)
    if (!mdlPending) model = m
  }
  const b = await $.process.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], { cwd, timeoutMs: 5000 }).catch(() => undefined)
  branch = b?.exitCode === 0 ? b.stdout.trim() : ''
  const tl = await $.process.run(['git', 'rev-parse', '--show-toplevel'], { cwd, timeoutMs: 5000 }).catch(() => undefined)
  gitRoot = tl?.exitCode === 0 ? tl.stdout.trim() : ''
  const em = await $.process.run(['git', 'config', 'user.email'], { cwd, timeoutMs: 5000 }).catch(() => undefined)
  const email = em?.exitCode === 0 ? em.stdout.trim() : ''
  const lg = await $.process
    .run(['git', 'log', '--all', '--since=26.weeks', '--format=%ad', '--date=short', ...(email ? ['--author=' + email] : [])], { cwd, timeoutMs: 10000 })
    .catch(() => undefined)
  const days: Record<string, number> = {}
  if (lg?.exitCode === 0) for (const d of lg.stdout.split('\n')) if (d) days[d] = (days[d] || 0) + 1
  commitDays = days
  commitAuthor = email
  const stb = await $.process.run(['git', 'status', '--porcelain=2', '--branch'], { cwd, timeoutMs: 8000 }).catch(() => undefined)
  const sl = stb?.exitCode === 0 ? stb.stdout.split('\n') : []
  const ab = (sl.find((l: string) => l.startsWith('# branch.ab')) || '').match(/\+(\d+) -(\d+)/)
  const up = (sl.find((l: string) => l.startsWith('# branch.upstream')) || '').replace('# branch.upstream ', '')
  const dirty = sl.filter((l: string) => l && !l.startsWith('#')).length
  const rl = await $.process.run(['git', 'log', '-8', '--format=%h%x1f%s%x1f%ar%x1f%an'], { cwd, timeoutMs: 8000 }).catch(() => undefined)
  gitInfo = {
    ok: stb?.exitCode === 0,
    upstream: up,
    ahead: ab ? Number(ab[1]) : 0,
    behind: ab ? Number(ab[2]) : 0,
    dirty,
    recent: rl?.exitCode === 0 ? rl.stdout.split('\n').filter(Boolean).map((l: string) => l.split('\x1f')) : [],
  }
  if (!gitInfo.ok) {
    if (ws) commitDays = ws.days
    if (now() - wsAt > 300000) void refreshWorkspace($)
  }
  const st: any = await $.settings.read().catch(() => undefined)
  const se = String(st?.effortLevel || '')
  if (se && se !== settingsEffort) {
    settingsEffort = se
    if (!effortPick) setEffort(se)
  }
  if (home) {
    const log = await $.fs.read(`${home}/.local/state/claude-healthcheck.log`).catch(() => '')
    const lines = (log || '').trim().split('\n')
    const last = lines.filter((l: string) => /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d /.test(l)).at(-1) || ''
    const when = last.slice(11, 16)
    if (/ ok$/.test(last)) health = { ok: true, when, text: 'servicios ok' }
    else if (last) {
      const i = lines.lastIndexOf(last)
      const falla = lines.slice(i + 1).find((l: string) => l.startsWith('- ')) || 'algo falló'
      health = { ok: false, when, text: falla.replace(/^- /, '') }
    }
  }
  // la línea bajo el prompt sólo se redibuja si alguien lo pide (rama, modelo, git)
  $.ui.invalidate('ui.render')
}

async function refreshHw($: any) {
  if (hwBusy || !home) return
  hwBusy = true
  try {
    const env: Record<string, string> = ramTotal ? { JCODE_RAIL_RAM_TOTAL: ramTotal } : {}
    const r = await $.process.run([`${home}/.local/bin/jcode-rail`, '--json'], { env, timeoutMs: 8000 }).catch(() => undefined)
    if (r?.exitCode === 0) {
      hw = JSON.parse(r.stdout)
      if (typeof hw?.cpu?.pct === 'number') cpuHist.push(hw.cpu.pct)
      if (typeof hw?.gpu?.util === 'number') gpuHist.push(hw.gpu.util)
      while (cpuHist.length > 200) cpuHist.shift()
      while (gpuHist.length > 200) gpuHist.shift()
    }
  } catch {
  } finally {
    hwBusy = false
  }
}

const LIVE_SNAP = `deep=$1; rt=\${XDG_RUNTIME_DIR:-/run/user/$(id -u)}
mpvpid() { for p in $(pgrep -x mpv); do tr '\\0' '\\n' </proc/$p/cmdline 2>/dev/null | grep -qx -- "--title=$1" && { echo $p; return; }; done; }
q() { printf '{"command":["get_property","%s"]}\\n' "$2" | socat -t 0.3 - UNIX-CONNECT:"$rt/$1-mpv.sock" 2>/dev/null | jq -r '.data // empty' 2>/dev/null | head -1; }
snap() {
  p=$(mpvpid "$2")
  if [ -z "$p" ]; then printf '%s\\toff\\n' "$1"; return; fi
  printf '%s\\ton\\t%s\\t%s\\t%s\\t%s\\n' "$1" "$(q "$2" width)" "$(q "$2" height)" "$(q "$2" estimated-vf-fps)" "$(ps -o %cpu= -p "$p" | tr -d ' ')"
}
printf 'dc\t%s\n' "$(jq -c '{ch:.channel.name,g:.channel.guild,n:(.members|length),m:[.members[:9][]|{name,self,speaking,mute,deaf,streaming}],live:.live.on,vc:.live.count,v:[.live.viewers[:7][].name]}' "$rt/nerv-discord.json" 2>/dev/null)"
snap cam camoverlay
snap ip iphonecam
st=\${XDG_STATE_HOME:-$HOME/.local/state}
printf 'ipstate\\t%s\\t%s\\t%s\\n' "$(cat "$rt/iphonecam-mode" 2>/dev/null)" "$(cat "$st/iphonecam/scene" 2>/dev/null)" "$(cat "$rt/iphonecam-blur" 2>/dev/null)"
printf 'text\\t%s\\n' "$(tr '\\n\\t' '  ' < "$st/camoverlay-text.txt" 2>/dev/null)"
printf 'discord\\t%s\\n' "$(pgrep -ix discord >/dev/null && echo 1)"
if [ "$deep" = 1 ]; then
  ip=$(jq -r '.. | .cur_dev_ip? // empty' "$HOME/.config/droidcam-obs-client/basic/scenes/Untitled.json" 2>/dev/null | head -1)
  if [ -n "$ip" ] && name=$(curl -fs -m 1.5 "http://$ip:4747/v1/phone/name"); then
    printf 'ipapi\\t%s\\t%s\\t%s\\n' "$(echo "$name" | tr '\\n\\t' '  ')" "$(curl -fs -m 1.5 "http://$ip:4747/v1/phone/battery_info" | tr '\\n\\t' '  ')" "$(curl -fs -m 1.5 "http://$ip:4747/v1/camera/info" | tr '\\n\\t' '  ')"
  else printf 'ipapi\\t\\n'; fi
fi`

const liveJson = (s: string): any => {
  try {
    return JSON.parse(s)
  } catch {
    return undefined
  }
}

export const liveBattery = (raw: string): { bat: number; charging: boolean } => {
  const j = liveJson(raw)
  const lvl = Number(j?.level ?? j?.battery ?? j?.percent ?? (typeof j === 'number' ? j : NaN))
  return { bat: Number.isFinite(lvl) ? Math.round(lvl <= 1 ? lvl * 100 : lvl) : -1, charging: !!(j?.charging ?? j?.isCharging ?? j?.plugged) }
}

export const liveDc = (raw: string): LiveDc | null | undefined => {
  const j = liveJson(raw)
  if (!j || typeof j !== 'object') return undefined
  if (!j.ch) return null
  const m = (Array.isArray(j.m) ? j.m : []).map((x: any) => ({ name: String(x?.name || '?'), self: !!x?.self, speaking: !!x?.speaking, mute: !!x?.mute, deaf: !!x?.deaf, streaming: !!x?.streaming }))
  const v = (Array.isArray(j.v) ? j.v : []).map((x: any) => String(x || '?'))
  return { ch: String(j.ch), g: String(j.g || ''), n: Math.max(Number(j.n) || 0, m.length), m, live: !!j.live, vc: Math.max(Number(j.vc) || 0, v.length), v }
}

// El chat del canal de voz viene en nerv-discord.json. Sin campo chat = el NervLive cargado
// en Discord es el viejo (falta recargar); lista vacía = no hay mensajes.
export const liveChat = (raw: string): LiveChatMsg[] | undefined => {
  const c = liveJson(raw)?.chat
  if (!c || typeof c !== 'object' || !Array.isArray(c.m)) return undefined
  return c.m.slice(-8).map((x: any) => ({ a: String(x?.a || '?'), t: String(x?.t ?? '').replace(/\s+/g, ' ').trim(), ts: Number(x?.ts) || 0, self: !!x?.self }))
}

// Corta en palabras por ancho de celdas: la primera línea mide `first`, las siguientes `rest`.
// Una palabra más larga que la línea se parte.
export const wrapCells = (s: string, first: number, rest = first): string[] => {
  const out: string[] = []
  let line = ''
  const room = () => Math.max(1, out.length ? rest : first)
  for (const word of String(s).split(' ').filter(Boolean)) {
    let wd = word
    if (line && cellWidth(line) + 1 + cellWidth(wd) > room()) {
      out.push(line)
      line = ''
    }
    while (cellWidth((line ? line + ' ' : '') + wd) > room()) {
      let cut = ''
      for (const ch of wd) {
        if (cellWidth((line ? line + ' ' : '') + cut + ch) > room()) break
        cut += ch
      }
      if (!cut && line) {
        out.push(line)
        line = ''
        continue
      }
      if (!cut) cut = [...wd][0]!
      out.push((line ? line + ' ' : '') + cut)
      line = ''
      wd = wd.slice(cut.length)
    }
    line = line ? line + ' ' + wd : wd
  }
  if (line || !out.length) out.push(line)
  return out
}

// Filas visibles de la tarjeta del chat en el dock; el resto se lee scrolleando adentro.
export const CHAT_ROWS = 5
let chatPrevMax = 0
// Scroll del chat: si estaba abajo del todo (o nunca se tocó) sigue anclado al último mensaje;
// si subiste a leer, se queda donde estabas.
export const chatScroll = (off: number | undefined, prevMax: number, max: number) => (off === undefined || off >= prevMax ? max : Math.min(off, max))

// La rueda sobre una tarjeta con scroll propio la mueve a ella. Cuenta sólo la parte de la tarjeta
// que se ve: con el cuerpo scrolleado, lo que quedó tapado por la cabecera o por el pie no es la
// tarjeta. Y si la tarjeta ya llegó a su punta en esa dirección, la rueda sigue al cuerpo, como en un
// navegador; si no, con el cuerpo más alto que el pane (pasa en la Herdr app) no había cómo bajarlo
// con el puntero arriba de una tarjeta.
export function cardAt(hits: { key: string; top: number; bottom: number }[], win: { top: number; bottom: number }, row: unknown, by: number, at: Record<string, number>, max: Record<string, number>) {
  if (typeof row !== 'number' || row < win.top || row >= win.bottom) return undefined
  const hit = hits.find((c) => row >= c.top && row < c.bottom)
  if (!hit) return undefined
  const cur = at[hit.key] || 0
  const nxt = Math.max(0, Math.min(max[hit.key] || 0, cur + by))
  return nxt !== cur ? { key: hit.key, offset: nxt } : undefined
}

export type ChatLine = { author?: string; text: string; self: boolean; who: number }
// Líneas del chat para `width` celdas, lo más nuevo abajo, en `max` líneas como mucho. Entran
// mensajes enteros desde el último hacia atrás; si el último solo no entra, se recorta con "…".
export const chatLines = (msgs: readonly LiveChatMsg[], width: number, max: number): ChatLine[] => {
  const out: ChatLine[] = []
  for (let i = msgs.length - 1; i >= 0 && max > 0; i--) {
    const m = msgs[i]!
    const author = clip(m.a, Math.max(4, Math.floor(width / 2)))
    const body = wrapCells(m.t, width - cellWidth(author) - 2, width - 2)
    const who = [...m.a].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
    const lines: ChatLine[] = body.map((text, j) => (j ? { text: '  ' + text, self: m.self, who } : { author, text, self: m.self, who }))
    if (out.length + lines.length > max) {
      if (!out.length) {
        const keep = lines.slice(0, max)
        const last = keep[max - 1]!
        const room = Math.max(1, width - (last.author ? cellWidth(last.author) + 2 : 0))
        last.text = cellWidth(last.text) < room ? last.text + '…' : clip(last.text, room)
        return keep
      }
      break
    }
    out.unshift(...lines)
  }
  return out
}

// En Go Live se listan sólo los que te miran; los que no entran quedan en "+N más".
export const liveViewers = (dc: LiveDc) => ({ names: dc.v, more: Math.max(0, dc.vc - dc.v.length) })

export const liveLens = (raw: string): string => {
  const j = liveJson(raw)
  if (!j) return ''
  const list = j.cameras || j.lenses || j.list
  const act = j.active ?? j.current ?? j.camera
  if (Array.isArray(list) && act != null) {
    const x = list[Number(act)] ?? list.find((c: any) => c?.id === act || c?.index === act)
    const nm = typeof x === 'string' ? x : x?.name || x?.label || x?.type
    if (nm) return String(nm)
  }
  return typeof act === 'string' ? act : act != null ? `lente ${act}` : ''
}

async function refreshLive($: any) {
  if (live.busy || !home) return
  live.busy = true
  try {
    const n = ++live.n
    const r = await $.process.run(['bash', '-c', LIVE_SNAP, 'nerv-live', n % 10 === 1 ? '1' : '0'], { timeoutMs: 12000 }).catch(() => undefined)
    for (const line of String(r?.stdout || '').split('\n')) {
      const f = line.split('\t')
      if (f[0] === 'cam' || f[0] === 'ip') {
        const c = live[f[0] as 'cam' | 'ip']
        c.on = f[1] === 'on'
        if (c.on) {
          c.w = Number(f[2]) || 0
          c.h = Number(f[3]) || 0
          c.fps = Math.round(Number(f[4]) || 0)
          c.cpu = Math.round(Number(f[5]) || 0)
        }
      } else if (f[0] === 'ipstate') {
        live.ip.mode = f[1] || ''
        live.ip.scene = f[2] || ''
        live.ip.blur = f[3] === '1'
      } else if (f[0] === 'text') live.text = f[1] || ''
      else if (f[0] === 'dc') live.dc = liveDc(f[1] || '')
      else if (f[0] === 'discord') live.discord = f[1] === '1'
      else if (f[0] === 'ipapi') {
        live.ip.reach = !!f[1]
        if (f[1]) {
          live.ip.name = clip(liveJson(f[1])?.name || f[1].replace(/^"|"$/g, ''), 24)
          Object.assign(live.ip, liveBattery(f[2] || ''))
          live.ip.lens = liveLens(f[3] || '')
        }
      }
    }
    live.chat = live.discord && live.dc ? liveChat(String((await $.fs.read(`${runDir}/nerv-discord.json`).catch(() => '')) || '')) : undefined
  } finally {
    live.busy = false
  }
  $.ui.invalidate('ui.render')
}

async function liveRun($: any, args: string[]) {
  await $.process.run(['setsid', '-f', ...args], { timeoutMs: 5000 }).catch(() => undefined)
  await $.clock.sleep(1500).catch(() => undefined)
  await refreshLive($)
}

async function herdrJson($: any, args: string[]) {
  const r = await $.process.run(['herdr', ...args], { timeoutMs: 5000 }).catch(() => undefined)
  if (r?.exitCode !== 0) return undefined
  try {
    return JSON.parse(r.stdout).result
  } catch {
    return undefined
  }
}

async function checkFocus($: any) {
  const r = await herdrJson($, ['pane', 'get', paneId])
  if (!r?.pane) return
  setAway($, r.pane.focused === false)
}

// En la Herdr app no hay HERDR_PANE_ID: la terminal está a la vista si su space es el activo y su
// tab es la activa de ese space (view.json de la app + labels herdr.space/herdr.tab de herdr-core).
// Sin esto las ~20 sesiones escondidas redibujaban el pane a 8 Hz cada una y colgaban la máquina.
let appView = { mtime: -1, space: '', tab: '', at: 0 }
async function checkAppFocus($: any) {
  const path = `${home}/.config/herdr-app/view.json`
  const st = await $.fs.stat(path).catch(() => undefined)
  if (!st || st.mtimeMs === appView.mtime) return
  try {
    const view = JSON.parse(String((await $.fs.read(path).catch(() => '')) || '{}'))
    const nextAway = !(appView.space && view.active === appView.space && view.spaces?.[appView.space] === appView.tab)
    if (appView.space && now() - appView.at <= 30000 && nextAway === away) {
      appView.mtime = st.mtimeMs
      return
    }
    const id = String((await $.env.get('HC_TERMINAL_ID').catch(() => '')) || '')
    let r: any
    if (id) {
      stats.hcGets++
      r = await $.process.run(['hc', 'get', id, '--json'], { timeoutMs: 3000 }).catch(() => undefined)
    }
    if (r?.exitCode !== 0) return
    const labels = JSON.parse(r.stdout)?.labels || {}
    appView = { mtime: st.mtimeMs, space: String(labels['herdr.space'] || ''), tab: String(labels['herdr.tab'] || ''), at: now() }
    setAway($, !(appView.space && view.active === appView.space && view.spaces?.[appView.space] === appView.tab))
  } catch {}
}

function setAway($: any, next: boolean) {
  const was = away
  away = next
  if (!was && away) stopFast()
  if (was && !away) {
    startFast($)
    refreshLocal($)
    void readCortexLog($)
    if (now() - prsAt > 180000) refreshPRs($)
    $.ui.invalidate('ui.render')
  }
}

function stopFast() {
  for (const t of fast) t.cancel()
  fast = []
}

function startFast($: any) {
  stopFast()
  fast.push(
    $.clock.every(125, () => {
      frame++
      if (!quiet && !placedOnce && frame % 24 === 0) void openPane($)
      if (quiet || !paneOpen || away) return
      // La solapa MODELOS no se mueve: sólo se redibuja cuando cambia algo.
      if (orqView && orqSub === 'modelos') return
      if (orqView && orqSub === 'olimpo') {
        if (frame % 16 === 0) void refreshOlimpoMapa($)
        if (frame % 40 === 0) void refreshOlimpoTareas($)
        return
      }
      if (orqView) {
        // Con la solapa ORQ a la vista no se dibuja nada de NERV: sólo el estado y, si hay algo animándose, el redibujo.
        if (frame % 8 === 0) void refreshOrq($)
        if (orqLive(orqVista(orqState, orqPropio, working))) { stats.invalidates++; $.ui.invalidate('ui.render') }
        return
      }
      if (tab === 'hw' && frame % 24 === 0) refreshHw($)
      if (tab === 'live' && frame % 12 === 0) void refreshLive($)
      if (tab === 'forge' && frame % 8 === 0) refreshForge($)
      if (tab === 'nodd' && frame % 16 === 0) refreshNodd($)
      if (tab === 'edd' && frame % 16 === 0) void refreshEdd($)
      if (tab === 'cortex' && frame % 960 === 0) refreshCortex($)
      if (tab === 'yt' && frame % 8 === 0) ytPoll($)
      if (tab === 'models' && frame % 480 === 0) void refreshModels($)
      if ((tab === 'models' || acctMenu) && frame % 24 === 0) void cpamWatch($)
      if (working || battery() || patternBlue || now() < confettiUntil || tab !== 'magi' || frame % 2 === 0) { stats.invalidates++; $.ui.invalidate('ui.render') }
    }),
    $.clock.every(50, () => {
      if (quiet || !paneOpen || away || orqView || tab !== 'magi' || folded.has('sync') || !gauges.length) return
      for (const g of gauges) $.ui.blit({ requestId: PANE, key: g.key, cells: gaugeCells(g.p, g.w, g.hue), columns: g.w, rows: 1 }).catch(() => undefined)
    }),
    $.clock.every(G0N_MS / 2, () => {
      if (quiet || !paneOpen || away || g0nShown < 0 || g0nFrame() === g0nShown) return
      stats.invalidates++
      $.ui.invalidate('ui.render')
    }),
  )
}

async function loadRecap($: any) {
  const all = ((await $.store.get('sessions').catch(() => undefined)) || {}) as Record<string, any>
  const cut = now() - 7 * 86400000
  for (const k of Object.keys(all)) if (all[k].beat < cut) delete all[k]
  const prev = Object.entries(all)
    .filter(([id, s]: any) => id !== sessionId && s.cwd === cwdNow && now() - s.beat > 180000 && s.prompt)
    .sort(([, a]: any, [, b]: any) => b.beat - a.beat)[0]
  if (prev) {
    recap = { prompt: (prev[1] as any).prompt, at: (prev[1] as any).beat }
    delete all[prev[0]]
  }
  all[sessionId] = { cwd: cwdNow, beat: now(), prompt: '' }
  await $.store.set('sessions', all).catch(() => undefined)
}

async function beat($: any, prompt?: string) {
  if (!sessionId) return
  const all = ((await $.store.get('sessions').catch(() => undefined)) || {}) as Record<string, any>
  const mine = all[sessionId] || { cwd: cwdNow, prompt: '' }
  all[sessionId] = { ...mine, beat: now(), ...(prompt ? { prompt: clip(prompt.replace(/\s+/g, ' '), 140) } : {}) }
  await $.store.set('sessions', all).catch(() => undefined)
}

async function clean($: any) {
  const all = ((await $.store.get('sessions').catch(() => undefined)) || {}) as Record<string, any>
  delete all[sessionId]
  await $.store.set('sessions', all).catch(() => undefined)
}

const cells = (cols: number, rows: number, paint: (x: number, y: number) => number) => {
  const words = new Uint32Array(cols * rows * 3)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const top = paint(c, r * 2)
      const bot = paint(c, r * 2 + 1)
      const i = (r * cols + c) * 3
      if (top === RGB.none && bot === RGB.none) {
        words[i] = 0x20
        words[i + 1] = RGB.none
        words[i + 2] = RGB.none
      } else if (top === RGB.none) {
        words[i] = 0x2584
        words[i + 1] = bot
        words[i + 2] = RGB.none
      } else {
        words[i] = 0x2580
        words[i + 1] = top
        words[i + 2] = bot
      }
    }
  return (new Uint8Array(words.buffer) as any).toBase64()
}

const TRAIL = [0x28ff, 0x28f7, 0x28f6, 0x2876, 0x2836, 0x2816, 0x2806, 0x2804]

const glyphs = (cols: number, rows: number, paint: (x: number, y: number) => [number, number] | undefined) => {
  const words = new Uint32Array(cols * rows * 3)
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 3
      const g = paint(x, y)
      words[i] = g ? g[0] : 0x20
      words[i + 1] = g ? g[1] : RGB.none
      words[i + 2] = RGB.none
    }
  return (new Uint8Array(words.buffer) as any).toBase64()
}

const hash = (x: number, y: number, k: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453
  return v - Math.floor(v)
}

const ramp = (stops: number[], v: number) => {
  const p = Math.max(0, Math.min(0.9999, v)) * (stops.length - 1)
  const i = Math.floor(p)
  return mix(stops[i], stops[i + 1], p - i)
}

const G0N_FRAMES = 64
const G0N_MS = 70
let g0nShown = -1
const g0nFrame = () => Math.floor(now() / G0N_MS) % G0N_FRAMES
// En EN VIVO el cartel se oculta y sus filas quedan para las cámaras y el chat.
export const g0nShownIn = (tabId: string) => tabId !== 'live'
// El medidor de EFFORT de abajo también se oculta en EN VIVO: esas filas van a las cámaras.
export const effortShownIn = (tabId: string) => tabId !== 'live'

// Flujo del orquestador: en la sesión con ORQ_ROL=orquestador y en cualquiera donde `orq` conteste. Arriba del panel hay dos solapas,
// NERV (la barra de siempre) y ORQ (el panel entero para el flujo). Con ORQ a la vista el estado sale
// de `orq estado --json` (o de ORQ_ESTADO_CMD) una vez por segundo. Click en un worker: `orq enfocar`,
// que lo pone al frente en la TUI de herdr o en la app Herdr, según dónde se lanzó.
export type OrqEstado = 'working' | 'idle' | 'done' | 'blocked' | 'unknown' | 'cerrado'
export type OrqSkill = { nombre: string; cargada: boolean; reciente: boolean }
export type OrqWorker = { nombre: string; tipo: string; estado: OrqEstado; signo: string; texto: string; tiempo: string; skills: OrqSkill[] }
export type OrqState = { orquestador: OrqEstado; workers: OrqWorker[] }
export type OrqTone = 'text' | 'dim' | 'line' | 'pulse' | 'tail' | 'orq' | 'work' | 'ok' | 'bad' | 'gray' | 'hot'
export type OrqCell = { ch: string; tone: OrqTone; bold: boolean }
const ORQ_ESTADOS = ['working', 'idle', 'done', 'blocked', 'unknown', 'cerrado']
export const ORQ_MAX = 3
// Filas de skills por worker: si hay más, la última dice cuántas faltan.
export const ORQ_SKILLS = 4
const ORQ_SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'
// Verde fijo para "terminó": el `lime` del tema es amarillo o gris en varias unidades.
const ORQ_GREEN = '#4ade80'
let orqOn = false
// Solapa ORQ a la vista. Es de esta sesión: no se guarda ni se comparte.
let orqView = false
let orqRaw = ''
let orqCmd = 'orq estado --json'
// Con el comando de siempre cada sesión pide solo sus workers (`--sesion`) y el orquestador es ella misma.
let orqPropio = true
const orqArgv = () => [...orqCmd.trim().split(/\s+/), ...(orqPropio && sessionId ? ['--sesion', sessionId] : [])]
// Lo que se dibuja: en modo propio el "orquestador" es esta sesión, así que piensa cuando ella trabaja.
export const orqVista = (st: OrqState | undefined, propio: boolean, trabajando: boolean): OrqState | undefined =>
  st && propio ? { ...st, orquestador: trabajando ? 'working' : 'idle' } : st
let orqState: OrqState | undefined
let orqBusy = false

export const orqParse = (raw: string): OrqState | undefined => {
  let j: any
  try {
    j = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (!j || typeof j !== 'object' || !Array.isArray(j.workers)) return undefined
  const est = (v: any): OrqEstado => (ORQ_ESTADOS.includes(v) ? v : 'unknown')
  const str = (v: any) => (typeof v === 'string' ? v : '')
  return {
    orquestador: est(j.orquestador),
    workers: j.workers
      .filter((w: any) => w && typeof w.nombre === 'string' && w.nombre)
      .slice(0, ORQ_MAX)
      .map((w: any) => ({
        nombre: w.nombre,
        tipo: str(w.tipo),
        estado: est(w.estado),
        signo: str(w.signo),
        texto: str(w.texto),
        tiempo: str(w.tiempo),
        skills: (Array.isArray(w.skills) ? w.skills : []).filter((k: any) => k && typeof k.nombre === 'string' && k.nombre).map((k: any) => ({ nombre: k.nombre, cargada: k.cargada === true, reciente: k.reciente === true })),
      })),
  }
}

// Hay algo moviéndose en el dibujo: sólo entonces hace falta redibujar en cada cuadro.
export const orqLive = (st: OrqState | undefined) => !!st && (st.orquestador === 'working' || st.workers.some((w) => w.estado === 'working' || w.estado === 'blocked'))

// Camino de un paquete hasta un worker: sale del conector del cartel (columna `x`, fila `desde`), baja
// por el tronco hasta la fila de su rama y entra por `━▶` hasta la esquina de su tarjeta. Pares [columna, fila].
export const orqPath = (x: number, desde: number, fila: number): [number, number][] => {
  const camino: [number, number][] = []
  for (let f = desde; f <= fila; f++) camino.push([x, f])
  return [...camino, [x + 1, fila], [x + 2, fila]]
}

// Las (hasta) 3 posiciones del camino que están prendidas en este cuadro; el ciclo deja 4 cuadros de pausa.
// La primera es la cola y la última la cabeza.
export const orqPulse = (largo: number, cuadro: number) => {
  const p = cuadro % (largo + 4)
  return [p - 2, p - 1, p].filter((q) => q >= 0 && q < largo)
}

// Barra de actividad de un worker que trabaja: un tramo de 4 que va y vuelve ("knight rider").
export const orqBar = (ancho: number, cuadro: number) => {
  if (ancho <= 0) return ''
  const tramo = Math.min(4, ancho)
  const span = ancho - tramo
  const pos = span ? (cuadro % (span * 2) <= span ? cuadro % (span * 2) : span * 2 - (cuadro % (span * 2))) : 0
  return Array.from({ length: ancho }, (_, i) => (i >= pos && i < pos + tramo ? '▰' : '▱')).join('')
}

// Resumen de una línea para el cartel: "2 trabajando · 1 listo · 1 te necesita".
export const orqResumen = (st: OrqState) => {
  const n = (e: OrqEstado[]) => st.workers.filter((w) => e.includes(w.estado)).length
  const partes = [[n(['working']), 'trabajando'], [n(['blocked']), 'te necesita'], [n(['done']), 'listo'], [n(['idle', 'unknown']), 'en espera']]
    .filter(([k]) => k)
    .map(([k, t]) => `${k} ${t === 'listo' && (k as number) > 1 ? 'listos' : t}`)
  return partes.join(' · ') || 'sin workers'
}

const ORQ_TONE: Record<string, OrqTone> = { working: 'work', done: 'ok', idle: 'gray', blocked: 'bad' }
// Columna del tronco (debajo del conector del cartel) y columna donde empiezan las tarjetas.
const ORQ_X = 3
const ORQ_CX = ORQ_X + 3

// El dibujo vertical como grilla de celdas y dónde quedó el nombre de cada worker (para su botón).
// Arriba el cartel del orquestador; del conector baja un tronco con una rama por worker que entra a su
// tarjeta. Lo que se mueve: un brillo que recorre el borde del cartel mientras piensa, paquetes que bajan
// por el tronco hasta cada worker que trabaja, la barra de actividad y el parpadeo del que te necesita.
export const orqDraw = (ancho: number, st: OrqState | undefined, cuadro: number) => {
  const rows: OrqCell[][] = []
  const hits: { nombre: string; y: number; x0: number; x1: number }[] = []
  const fila = (y: number) => {
    while (rows.length <= y) rows.push(Array.from({ length: ancho }, () => ({ ch: ' ', tone: 'text' as OrqTone, bold: false })))
    return rows[y]!
  }
  // Escribe los tramos uno atrás del otro hasta `hasta` (sin incluir); lo que no entra se corta con "…".
  const put = (x: number, y: number, parts: [string, OrqTone, boolean?][], hasta = ancho) => {
    const r = fila(y)
    const lim = Math.min(hasta, ancho)
    for (const [s, tone, bold] of parts)
      for (const ch of Array.from(s)) {
        if (x < lim) r[x] = { ch, tone, bold: !!bold }
        else if (lim > 0 && x === lim) r[lim - 1] = { ...r[lim - 1]!, ch: '…' }
        x++
      }
    return Math.min(x, lim)
  }
  const tint = (x: number, y: number, tone: OrqTone, ch?: string) => {
    if (y >= rows.length || x < 0 || x >= ancho) return
    const r = rows[y]!
    r[x] = { ch: ch ?? r[x]!.ch, tone, bold: true }
  }
  // Una caja de `x0` a `x1` (incluidos) entre las filas `y0` e `y1`, con título en el borde de arriba
  // y algo a la derecha (`fin`). Devuelve las celdas del borde en orden, para el brillo.
  const box = (x0: number, x1: number, y0: number, y1: number, tone: OrqTone, titulo: [string, OrqTone, boolean?][], fin: [string, OrqTone][] = []) => {
    const w = x1 - x0 + 1
    put(x0, y0, [['╭' + '─'.repeat(Math.max(0, w - 2)) + '╮', tone]])
    put(x0, y1, [['╰' + '─'.repeat(Math.max(0, w - 2)) + '╯', tone]])
    for (let y = y0 + 1; y < y1; y++) {
      put(x0, y, [['│', tone]])
      put(x1, y, [['│', tone]])
    }
    const finLen = fin.reduce((k, [s]) => k + Array.from(s).length, 0)
    const finX = finLen ? x1 - 1 - finLen : x1
    if (finLen && finX > x0 + 3) put(finX - 1, y0, [[' ', tone], ...fin, [' ', tone]], x1)
    const tx = put(x0 + 2, y0, [[' ', tone], ...titulo, [' ', tone]], finLen && finX > x0 + 3 ? finX - 1 : x1 - 1)
    const borde: [number, number][] = []
    for (let x = x0; x <= x1; x++) borde.push([x, y0])
    for (let y = y0 + 1; y <= y1; y++) borde.push([x1, y])
    for (let x = x1 - 1; x >= x0; x--) borde.push([x, y1])
    for (let y = y1 - 1; y > y0; y--) borde.push([x0, y])
    return { tx, borde }
  }

  const pensando = st?.orquestador === 'working'
  const hx1 = ancho - 2
  const spin = pensando ? ORQ_SPIN[cuadro % ORQ_SPIN.length] : ''
  const hub = box(1, hx1, 0, 2, pensando ? 'orq' : 'line', [['◆ orquestador', pensando ? 'orq' : 'text', true]], spin ? [[spin, 'orq']] : [])
  put(3, 1, [[!st ? 'sin datos' : pensando ? 'pensando · ' + orqResumen(st) : orqResumen(st), !st ? 'dim' : pensando ? 'text' : 'dim']], hx1)
  if (pensando) {
    // Brillo de 3 celdas que da la vuelta al borde del cartel.
    const n = hub.borde.length
    for (let k = 0; k < 3; k++) {
      const [x, y] = hub.borde[(cuadro + k) % n]!
      tint(x, y, k === 2 ? 'pulse' : 'tail')
    }
  }
  if (!st) return { rows, hits }
  const ws = st.workers.slice(0, ORQ_MAX)
  if (!ws.length) {
    put(ORQ_X, 2, [['┬', 'line']])
    put(ORQ_X, 3, [['┆', 'line']])
    put(ORQ_X, 4, [['┆', 'line'], ['  pedile algo al orquestador', 'dim']])
    put(ORQ_X, 5, [['┆', 'line'], ['  y acá vas a ver el flujo', 'dim']])
    return { rows, hits }
  }
  put(ORQ_X, 2, [['┬', pensando ? 'orq' : 'line']])
  put(ORQ_X, 3, [['┃', 'line']])
  const cx1 = ancho - 2
  const inner = cx1 - ORQ_CX - 3
  const ramas: number[] = []
  let y = 4
  ws.forEach((w, i) => {
    const last = i === ws.length - 1
    const parpadeo = w.estado === 'blocked' && cuadro % 6 < 3
    const tone: OrqTone = parpadeo ? 'dim' : ORQ_TONE[w.estado] || 'gray'
    const borde: OrqTone = w.estado === 'working' || w.estado === 'blocked' ? tone : w.estado === 'done' ? 'ok' : 'line'
    const y0 = y
    ramas.push(y0)
    put(ORQ_X, y0, [[last ? '┗' : '┣', 'line'], ['━▶', w.estado === 'working' ? 'work' : 'line']])
    // Contenido: tipo · texto, la barra si trabaja, el aviso si te necesita y las skills.
    const lineas: [string, OrqTone, boolean?][][] = []
    const det = ([[w.tipo, 'dim'], [w.texto, tone]] as [string, OrqTone][]).filter(([s]) => s)
    if (det.length) lineas.push(det.flatMap((d, j) => (j ? [[' · ', 'dim'] as [string, OrqTone], d] : [d])))
    if (w.estado === 'working') lineas.push([[orqBar(inner, cuadro), 'work']])
    if (w.estado === 'blocked') lineas.push([['⚠ te necesita · tocá para ir', parpadeo ? 'dim' : 'bad', true]])
    const sk = w.skills.length > ORQ_SKILLS ? w.skills.slice(0, ORQ_SKILLS - 1) : w.skills
    for (const k of sk) lineas.push([['┄ ' + k.nombre, k.reciente ? 'hot' : k.cargada ? 'text' : 'dim', k.reciente]])
    if (sk.length < w.skills.length) lineas.push([[`┄ +${w.skills.length - sk.length} más`, 'dim']])
    const y1 = y0 + lineas.length + 1
    const signo = w.signo ? w.signo + ' ' : ''
    const titulo = box(ORQ_CX, cx1, y0, y1, borde, [[signo + w.nombre, tone, true]], w.tiempo ? [[w.tiempo, 'dim']] : [])
    const x0 = ORQ_CX + 3
    hits.push({ nombre: w.nombre, y: y0, x0, x1: Math.max(x0, Math.min(x0 + Array.from(signo + w.nombre).length, titulo.tx)) })
    lineas.forEach((l, j) => put(ORQ_CX + 2, y0 + 1 + j, l, cx1 - 1))
    if (!last) for (let f = y0 + 1; f <= y1 + 1; f++) put(ORQ_X, f, [['┃', 'line']])
    y = y1 + 2
  })
  // Paquetes: bajan del conector del cartel hasta cada worker que trabaja (cabeza ● y dos de estela).
  ws.forEach((w, i) => {
    if (w.estado !== 'working') return
    const camino = orqPath(ORQ_X, 2, ramas[i]!)
    const luz = orqPulse(camino.length, cuadro + i * 3)
    luz.forEach((q, k) => {
      const [c, f] = camino[q]!
      const cabeza = k === luz.length - 1
      tint(c, f, cabeza ? 'pulse' : 'tail', cabeza && c === ORQ_X && f > 2 ? '●' : undefined)
    })
  })
  return { rows, hits }
}

async function refreshOrq($: any) {
  if (orqBusy) return
  orqBusy = true
  const r = await $.process.run(orqArgv(), { timeoutMs: 3000 }).catch(() => undefined)
  orqBusy = false
  const raw = r?.exitCode === 0 ? String(r.stdout) : ''
  if (raw === orqRaw) return
  orqRaw = raw
  orqState = orqParse(raw)
  $.ui.invalidate('ui.render')
}

// Fuera del orquestador: una sola consulta al arrancar para saber si hay `orq`; si contesta, aparecen las solapas.
async function probeOrq($: any) {
  const r = await $.process.run(orqArgv(), { timeoutMs: 3000 }).catch(() => undefined)
  if (r?.exitCode !== 0 || !orqParse(String(r.stdout))) return
  orqOn = true
  $.ui.invalidate('ui.render')
}

function setOrqView($: any, next: boolean, sub: 'flujo' | 'modelos' | 'olimpo' = 'flujo') {
  orqView = orqOn && next
  orqSub = sub
  if (orqView && sub === 'flujo') void refreshOrq($)
  if (orqView && sub === 'modelos') {
    opBorrar = ''
    void refreshOrqModelos($)
    void refreshOrqPerfiles($)
    void refreshModels($)
  }
  if (orqView && sub === 'olimpo') void refreshOlimpo($)
  $.ui.invalidate('ui.render')
}

// ── Solapa MODELOS del orquestador: modelo y effort por tipo de worker ──
// NERV nunca escribe ~/.local/share/orq/modelos.json: lee con `orq modelos --json` y guarda con
// `orq modelos set|reset`. El catálogo de cuentas es el mismo del CPAM de la pestaña MODELOS.
export type OrqMdlCfg = { modelo: string; effort: string; origen: 'tipo' | 'default' | 'ninguno' }
export type OrqModelos = { tipos: string[]; efforts: string[]; aliases: string[]; config: Record<string, OrqMdlCfg>; perfil?: { activo: string | null; modificado: boolean } }
const ORQ_EFFORTS = ['auto', 'low', 'medium', 'high', 'xhigh', 'max']
const ORQ_ALIASES = ['opus', 'sonnet', 'haiku', 'fable']
// Con más modelos que esto en una cuenta aparece el filtro.
const OM_FILTRO = 12
export const orqModelosParse = (raw: string): OrqModelos | undefined => {
  let j: any
  try {
    j = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (!j || typeof j !== 'object' || !Array.isArray(j.tipos)) return undefined
  const strs = (v: any, def: string[]) => (Array.isArray(v) && v.length ? v.filter((x: any) => typeof x === 'string' && x) : def)
  const config: Record<string, OrqMdlCfg> = {}
  for (const [k, v] of Object.entries((j.config && typeof j.config === 'object' ? j.config : {}) as Record<string, any>)) {
    if (!v || typeof v !== 'object') continue
    config[k] = { modelo: typeof v.modelo === 'string' ? v.modelo : '', effort: typeof v.effort === 'string' ? v.effort : '', origen: v.origen === 'tipo' || v.origen === 'default' ? v.origen : 'ninguno' }
  }
  const perfil = j.perfil && typeof j.perfil === 'object' ? { activo: typeof j.perfil.activo === 'string' && j.perfil.activo ? j.perfil.activo : null, modificado: j.perfil.modificado === true } : undefined
  return { tipos: strs(j.tipos, []).filter((x) => x !== '*'), efforts: strs(j.efforts, ORQ_EFFORTS), aliases: strs(j.aliases, ORQ_ALIASES), config, ...(perfil ? { perfil } : {}) }
}

// Perfiles de modelos de orq (de fábrica y propios), como los de FORGE: se leen con `orq perfiles --json`
// y se cambian con `orq perfiles usar|guardar|duplicar|borrar`. NERV nunca escribe perfiles.json.
export type OrqPerfil = { nombre: string; descripcion: string; grupo?: string }
export type OrqPerfiles = { activo: string | null; modificado: boolean; fabrica: OrqPerfil[]; mios: OrqPerfil[] }
export const orqPerfilesParse = (raw: string): OrqPerfiles | undefined => {
  let j: any
  try {
    j = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (!j || typeof j !== 'object' || !Array.isArray(j.fabrica)) return undefined
  const lista = (v: any): OrqPerfil[] =>
    (Array.isArray(v) ? v : [])
      .filter((p: any) => p && typeof p.nombre === 'string' && p.nombre)
      .map((p: any) => ({ nombre: p.nombre, descripcion: typeof p.descripcion === 'string' ? p.descripcion : '', ...(typeof p.grupo === 'string' && p.grupo.trim() ? { grupo: p.grupo.trim() } : {}) }))
  return { activo: typeof j.activo === 'string' && j.activo ? j.activo : null, modificado: j.modificado === true, fabrica: lista(j.fabrica), mios: lista(j.mios) }
}
// Los de fábrica agrupados por `grupo`, en el orden en que llegan; sin ningún grupo, uno solo sin nombre.
// Si sólo algunos traen grupo, los que no van al final en "otros".
export const orqPerfilGrupos = (lista: readonly OrqPerfil[]) => {
  if (!lista.some((p) => p.grupo)) return lista.length ? [{ grupo: '', perfiles: [...lista] }] : []
  const by = new Map<string, OrqPerfil[]>()
  for (const p of lista) {
    const g = p.grupo || ''
    if (!by.has(g)) by.set(g, [])
    by.get(g)!.push(p)
  }
  const sin = by.get('')
  by.delete('')
  return [...[...by].map(([grupo, perfiles]) => ({ grupo, perfiles })), ...(sin ? [{ grupo: 'otros', perfiles: sin }] : [])]
}
export const orqPerfilArgv = (verbo: 'usar' | 'guardar' | 'duplicar' | 'borrar', ...nombres: string[]) => ['orq', 'perfiles', verbo, ...nombres]
// Un nombre que todavía no usa ningún perfil: base, base-2, base-3…
export const orqPerfilLibre = (base: string, usados: readonly string[]) => {
  let n = base
  for (let i = 2; usados.includes(n); i++) n = `${base}-${i}`
  return n
}
export const orqModelosSet = (tipo: string, modelo: string, effort: string) => ['orq', 'modelos', 'set', tipo, '--modelo', modelo, '--effort', effort]
// Atajos de un click: sólo lo que cambia. orq completa el resto con lo que ya tenía el tipo (o el de "*").
export const orqModelosSetUno = (tipo: string, que: 'modelo' | 'effort', valor: string) => ['orq', 'modelos', 'set', tipo, '--' + que, valor]
// Los tipos de cada rol para "cambiar todos los de…": sólo se tocan los que orq informa.
export const ORQ_ROLES: [string, string[]][] = [
  ['construir', ['coding', 'frontend', 'backend', 'qa', 'debug', 'refactor', 'infra']],
  ['leer', ['research', 'triage', 'tester', 'docs', 'data', 'ops']],
  ['pensar', ['review', 'arquitecto', 'security']],
]
const OM_FAMILIAS = ['opus', 'sonnet', 'haiku', 'fable']
// Los modelos rápidos de una fila: opus · sonnet · haiku · fable de la misma cuenta que `modelo`
// (el más nuevo de cada uno que tenga el CPAM); sin cuenta, los alias del plan de Claude.
export const orqMdlRapidos = (modelo: string, ids: readonly string[], aliases: readonly string[]) => {
  const { prefix } = mdlSplit(modelo)
  if (!prefix) return aliases.map((a) => ({ id: a, label: a }))
  const mejor: Record<string, { id: string; v: number }> = {}
  for (const id of ids) {
    const s = mdlSplit(id)
    const m = s.prefix === prefix && /^claude-(opus|sonnet|haiku|fable)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(-thinking)?$/.exec(s.name)
    if (!m) continue
    const v = Number(m[2]) * 100 + Number(m[3] || 0) - (m[4] ? 0.5 : 0)
    if (!mejor[m[1]] || v > mejor[m[1]].v) mejor[m[1]] = { id, v }
  }
  return OM_FAMILIAS.filter((f) => mejor[f]).map((f) => ({ id: mejor[f].id, label: f }))
}
// La cuenta que más se repite entre los tipos de un rol ('' = el plan de Claude).
export const orqMdlCuentaComun = (modelos: readonly string[]) => {
  const n: Record<string, number> = {}
  let top = ''
  for (const x of modelos) {
    const k = mdlSplit(x).prefix
    n[k] = (n[k] || 0) + 1
    if (n[k] > (n[top] || 0)) top = k
  }
  return top
}
const OM_EFFORT_CORTO: Record<string, string> = { medium: 'med' }
// Las cuentas del CPAM son los grupos con prefijo: un id sin "/" orq lo corre con el plan de Claude.
export const orqMdlCuentas = (ids: readonly string[], emails: Record<string, string> = {}) => mdlGroups(ids, emails).filter((g) => g.prefix)
export const orqMdlOrigen = (o?: string) => (o === 'tipo' ? 'propio' : o === 'default' ? 'default' : 'ninguno')
export const orqMdlEfectivo = (c?: OrqMdlCfg) => `${c?.modelo || 'el de claude'} · ${c?.effort || 'auto'}`
// Primera línea de lo que dijo orq al fallar, para el aviso.
export const orqMdlError = (r?: { exitCode?: number; stderr?: string; stdout?: string }) => {
  let msg = String(r?.stderr || '').trim().split('\n')[0] || ''
  if (!msg)
    try {
      msg = String(JSON.parse(String(r?.stdout || ''))?.error || '')
    } catch {}
  return `✗ error de orq (código ${r?.exitCode ?? '?'})${msg ? ': ' + msg : ''}`
}

let orqSub: 'flujo' | 'modelos' | 'olimpo' = 'flujo'
let om: OrqModelos | undefined
let omErr = ''
let omBusy = false
let omAgain = false
// Dónde está el selector: sin tipo es la lista; con tipo, paso cuenta → modelo → effort.
let omTipo = ''
let omCuenta = ''
let omModelo = ''
let omQuery = ''
let omNota = ''
let op: OrqPerfiles | undefined
let opErr = ''
let opLeyendo: Promise<void> | undefined
let opAgain = false
let opNota = ''
let opAviso = ''
// Perfil propio con el primer toque de ✕ borrar: el segundo toque lo borra.
let opBorrar = ''

function refreshOrqPerfiles($: any): Promise<void> {
  // Si ya hay una lectura en vuelo, se relee al terminarla y quien espera ve la última.
  if (opLeyendo) return (opAgain = true), opLeyendo
  const leer = async () => {
    do {
      opAgain = false
      const r = await $.process.run(['orq', 'perfiles', '--json'], { timeoutMs: 5000 }).catch(() => undefined)
      const p = r?.exitCode === 0 ? orqPerfilesParse(String(r.stdout)) : undefined
      if (p) op = p
      opErr = p ? '' : 'orq perfiles --json no contestó'
    } while (opAgain)
  }
  opLeyendo = leer().finally(() => {
    opLeyendo = undefined
    $.ui.invalidate('ui.render')
  })
  return opLeyendo
}

// El perfil activo y si se tocó: lo más fresco es lo que trae `orq modelos --json` (se relee tras cada cambio).
const opActivo = () => om?.perfil ?? (op ? { activo: op.activo, modificado: op.modificado } : { activo: null, modificado: false })

// Corre una acción de perfiles, relee modelos y perfiles, y confirma con lo que quedó de verdad.
async function orqPerfilRun($: any, argv: string[], ok: string, quedo: () => boolean) {
  opNota = '… guardando'
  opAviso = opBorrar = ''
  $.ui.invalidate('ui.render')
  const r: any = await $.process.run(argv, { timeoutMs: 15000 }).catch((err: any) => ({ exitCode: undefined, stderr: String(err?.message || err), stdout: '' }))
  try {
    opAviso = String(JSON.parse(String(r?.stdout || ''))?.aviso || '')
  } catch {}
  await Promise.all([refreshOrqModelos($), refreshOrqPerfiles($)])
  opNota = r?.exitCode !== 0 ? orqMdlError(r) : quedo() ? ok : '✗ orq dijo que sí, pero al releer no quedó así'
  $.ui.invalidate('ui.render')
}

async function askOrqPerfil($: any, pregunta: string, sugerido: string) {
  const pick = await $.ui.ask(`${pregunta} Escribí el nombre en «Other» o usá el sugerido.`, { options: [sugerido, 'Cancelar'], header: 'orq' }).catch(() => 'Cancelar')
  const nombre = String(pick || '').trim()
  return !nombre || nombre === 'Cancelar' ? '' : nombre
}

const opNombres = () => [...(op?.fabrica || []), ...(op?.mios || [])].map((p) => p.nombre)
const opEsMio = (n: string) => !!op?.mios.some((p) => p.nombre === n)

async function orqPerfilGuardar($: any) {
  opBorrar = ''
  const { activo } = opActivo()
  const nombre = await askOrqPerfil($, '¿Cómo se llama el perfil nuevo? Guarda los modelos y efforts de ahora.', orqPerfilLibre(activo ? `${activo}-mio` : 'mio', opNombres()))
  if (nombre) await orqPerfilRun($, orqPerfilArgv('guardar', nombre), `✓ guardado como ${nombre} (activo)`, () => opEsMio(nombre) && opActivo().activo === nombre)
}

async function orqPerfilDuplicar($: any, origen: string) {
  opBorrar = ''
  const nombre = await askOrqPerfil($, `¿Cómo se llama la copia de ${origen}? Queda en MÍOS sin activarse.`, orqPerfilLibre(`${origen}-copia`, opNombres()))
  if (nombre) await orqPerfilRun($, orqPerfilArgv('duplicar', origen, nombre), `✓ duplicado: ${origen} → ${nombre}`, () => opEsMio(nombre))
}

function orqPerfilBorrar($: any, nombre: string) {
  if (opBorrar !== nombre) {
    opBorrar = nombre
    opNota = opAviso = ''
    return $.ui.invalidate('ui.render')
  }
  void orqPerfilRun($, orqPerfilArgv('borrar', nombre), `✓ borrado: ${nombre}`, () => !opEsMio(nombre))
}

function drawOrqPerfiles($: any, e: any, h: any) {
  const { Box, Button } = $.ui.resolve(e)
  const { t, span, card, chip, w } = h
  if (!op) return card('op-perfiles', '◈ PERFIL', C.purple, [t([span(opErr ? '✗ ' + opErr : 'leyendo orq perfiles…', opErr ? C.red : C.muted)])])
  const { activo, modificado } = opActivo()
  const desc = [...op.fabrica, ...op.mios].find((p) => p.nombre === activo)?.descripcion || ''
  const usar = (n: string) => () => void orqPerfilRun($, orqPerfilArgv('usar', n), `✓ usando ${n}`, () => opActivo().activo === n && !opActivo().modificado)
  const rows: any[] = []
  if (!activo) rows.push(t([span('sin perfil', C.amber, { bold: true }), span(' · lo de ahora no tiene nombre', C.dim)], undefined, { wrap: 'wrap' }))
  else {
    // El nombre y "(modificado)" a la izquierda, ⧉ duplicar a la derecha; si no entra, "(modificado)" baja.
    const libre = w - '⧉ duplicar'.length - 5
    const aparte = modificado && libre - 13 < 8
    rows.push(
      Box({
        key: 'op-bar',
        flexDirection: 'row',
        justifyContent: 'space-between',
        children: [
          t([span('● ' + clip(activo, modificado && !aparte ? libre - 13 : libre), C.lime, { bold: true }), ...(modificado && !aparte ? [span(' (modificado)', C.amber, { bold: true })] : [])]),
          chip('op-dup', '⧉ duplicar', false, C.tabBg, () => void orqPerfilDuplicar($, activo)),
        ],
      }),
    )
    if (aparte) rows.push(t([span('(modificado)', C.amber, { bold: true })]))
  }
  if (desc) rows.push(t([span(desc, C.dim)], undefined, { wrap: 'wrap' }))
  if (opNota) rows.push(t([span(opNota, opNota.startsWith('✓') ? C.lime : opNota.startsWith('✗') ? C.red : C.muted, { bold: !opNota.startsWith('…') })], undefined, { wrap: 'wrap' }))
  if (opAviso) rows.push(t([span('⚠ ' + opAviso, C.amber)], undefined, { wrap: 'wrap' }))
  if (opBorrar) rows.push(t([span(`tocá ✕ otra vez para borrar ${opBorrar}`, C.amber, { bold: true })], undefined, { wrap: 'wrap' }))
  if (opErr) rows.push(t([span('✗ ' + opErr, C.red)]))
  // Con el mouse encima, el chip se ilumina junto con su descripción (que está oculta abajo de la grilla).
  const sel = (n: string, ancho: number) =>
    Box({
      key: 'opbox-' + n,
      width: ancho,
      paddingX: 1,
      backgroundColor: activo === n ? C.tabBg : C.chipDim,
      hover: { scope: 'opd-' + n, backgroundColor: C.tabBg },
      children: [Button({ key: 'op-p-' + n, label: clip((activo === n ? '● ' : '') + n, ancho - 2), plain: true, dimColor: activo !== n, onPress: usar(n) })],
    })
  const colW = Math.floor((w - 1) / 2)
  rows.push(Box({ key: 'op-sec-fabrica', marginTop: 1, children: [t([span('FÁBRICA', C.cyan, { bold: true }), span(` · ${op.fabrica.length}`, C.dim)])] }))
  // De a dos por fila si los dos nombres entran enteros en media columna (con lugar para "● ");
  // un nombre largo va solo y a todo el ancho.
  const entra = (p?: OrqPerfil) => !!p && cellWidth(p.nombre) + 2 <= colW - 2
  let i = 0
  for (const g of orqPerfilGrupos(op.fabrica)) {
    if (g.grupo) rows.push(Box({ key: 'op-g-' + g.grupo, children: [t([span(clip(g.grupo, w - 6), C.violet, { bold: true }), span(` · ${g.perfiles.length}`, C.dim)])] }))
    for (let j = 0; j < g.perfiles.length; ) {
      const par = entra(g.perfiles[j]) && entra(g.perfiles[j + 1]) ? 2 : 1
      const fila = g.perfiles.slice(j, j + par)
      rows.push(Box({ key: 'op-fab-' + i, flexDirection: 'row', columnGap: 1, children: fila.map((p) => sel(p.nombre, entra(p) ? colW : w)) }))
      j += par
      i += par
    }
  }
  for (const p of op.fabrica)
    if (p.descripcion)
      rows.push(
        Box({ key: 'opd-' + p.nombre, display: 'none', hover: { scope: 'opd-' + p.nombre, display: 'flex' }, children: [t([span(p.nombre + ': ', C.cyan, { bold: true }), span(p.descripcion, C.text)], undefined, { wrap: 'wrap' })] }),
      )
  rows.push(
    Box({
      key: 'op-sec-mios',
      flexDirection: 'row',
      justifyContent: 'space-between',
      children: [t([span('MÍOS', C.cyan, { bold: true }), span(` · ${op.mios.length}`, C.dim)]), chip('op-save', '+ guardar como…', false, C.tabBg, () => void orqPerfilGuardar($))],
    }),
  )
  if (!op.mios.length) rows.push(t([span('  ninguno todavía · usá + guardar como…', C.dim)], undefined, { wrap: 'wrap' }))
  for (const p of op.mios) {
    const seguro = opBorrar === p.nombre
    const borrar = w >= 36 ? (seguro ? '✕ ¿seguro?' : '✕ borrar') : seguro ? '✕ ¿?' : '✕'
    rows.push(
      Box({
        key: 'op-mio-' + p.nombre,
        flexDirection: 'row',
        columnGap: 1,
        children: [sel(p.nombre, w - borrar.length - 4), chip('op-del-' + p.nombre, borrar, seguro, C.tabBg, () => orqPerfilBorrar($, p.nombre))],
      }),
    )
  }
  return card('op-perfiles', clip(`◈ PERFIL · ${activo || 'ninguno'}`, w - 2), C.purple, rows)
}

async function refreshOrqModelos($: any) {
  // Si ya hay una lectura en vuelo (p. ej. la de entrar a la solapa) y llega un guardado, se relee al terminar.
  if (omBusy) return void (omAgain = true)
  omBusy = true
  const r = await $.process.run(['orq', 'modelos', '--json'], { timeoutMs: 5000 }).catch(() => undefined)
  omBusy = false
  if (omAgain) {
    omAgain = false
    return refreshOrqModelos($)
  }
  const p = r?.exitCode === 0 ? orqModelosParse(String(r.stdout)) : undefined
  if (p) om = p
  omErr = p ? '' : 'orq modelos --json no contestó'
  $.ui.invalidate('ui.render')
}

// Corre set/reset y vuelve a la lista con el aviso (✓ o el error de orq).
async function orqModelosRun($: any, argv: string[], ok: string) {
  omNota = '… guardando'
  $.ui.invalidate('ui.render')
  const r = await $.process.run(argv, { timeoutMs: 5000 }).catch((err: any) => ({ exitCode: undefined, stderr: String(err?.message || err), stdout: '' }))
  omNota = r?.exitCode === 0 ? ok : orqMdlError(r)
  omTipo = omCuenta = omModelo = omQuery = ''
  await refreshOrqModelos($)
}

// Atajo de un click (una fila o todo un rol): corre `orq modelos set` por cada tipo, en orden, avisa ✓/✗ y relee.
let omCorriendo = false
async function orqModelosAtajo($: any, tipos: readonly string[], que: 'modelo' | 'effort', valor: string, quien: string) {
  if (omCorriendo || !tipos.length) return
  omCorriendo = true
  omNota = '… guardando'
  $.ui.invalidate('ui.render')
  const fallas: { tipo: string; r: any }[] = []
  for (const tipo of tipos) {
    const r: any = await $.process.run(orqModelosSetUno(tipo, que, valor), { timeoutMs: 5000 }).catch((err: any) => ({ exitCode: undefined, stderr: String(err?.message || err), stdout: '' }))
    if (r?.exitCode !== 0) fallas.push({ tipo, r })
  }
  const cambio = que === 'modelo' ? `→ ${valor}` : `· effort ${valor}`
  omNota = !fallas.length
    ? `✓ ${quien} ${cambio}`
    : `${orqMdlError(fallas[0].r)}${tipos.length > 1 ? ` · falló en ${fallas.map((f) => f.tipo).join(', ')} (${tipos.length - fallas.length} de ${tipos.length} quedaron)` : ''}`
  omCorriendo = false
  await refreshOrqModelos($)
}

function drawOrqModelos($: any, e: any, h: any) {
  const { Box, Button, Input } = $.ui.resolve(e)
  const { t, span, card, chip, w } = h
  const out: any[] = []
  const inval = () => $.ui.invalidate('ui.render')
  const WIBOND = () => t([span('⚠ usa la cuenta de TRABAJO (Wibond)', C.red, { bold: true })])
  const nota = () => (omNota ? [t([span(omNota, omNota.startsWith('✓') ? C.lime : omNota.startsWith('✗') ? C.red : C.muted, { bold: !omNota.startsWith('…') })], undefined, { wrap: 'wrap' })] : [])
  if (!om) {
    out.push(card('om-head', '◈ MODELOS · ORQ', C.purple, [t([span(omErr ? '✗ ' + omErr : 'leyendo orq modelos…', omErr ? C.red : C.muted)])]))
    return out
  }
  const cfg = (tipo: string) => om!.config[tipo]
  if (!omTipo) {
    // Chip compacto de un click: el actual con ◆ y fondo, el resto apagado.
    const mini = (key: string, label: string, on: boolean, onPress: () => void) =>
      Box({ key: 'box-' + key, backgroundColor: on ? C.tabBg : undefined, children: [Button({ key, label: (on ? '◆ ' : '') + label, plain: true, dimColor: !on, onPress })] })
    const chipsRow = (key: string, items: any[]) => Box({ key, flexDirection: 'row', columnGap: 1, paddingLeft: 2, children: items })
    // Modelos rápidos de la cuenta de `modelo` y efforts; `todos` dice si un valor ya lo tienen todos los tipos.
    const atajos = (id: string, tipos: string[], modelo: string, quien: string, todos: (que: 'modelo' | 'effort', v: string) => boolean, otro?: () => void) => {
      const rapidos = orqMdlRapidos(modelo, mdl.ids, om!.aliases)
      const ms = rapidos.map((m) => mini(`${id}-m-${m.id}`, m.label, todos('modelo', m.id), () => void orqModelosAtajo($, tipos, 'modelo', m.id, quien)))
      const usado = rapidos.reduce((n, m) => n + cellWidth(m.label) + 1, 2) + (rapidos.some((m) => todos('modelo', m.id)) ? 2 : 0)
      const otroLabel = ['⋯ otro modelo', '⋯ otro', '⋯'].find((l) => usado + cellWidth(l) <= w) || '⋯'
      const efs = om!.efforts.filter((x) => x !== 'auto')
      return [
        chipsRow(id + '-m', [...ms, ...(otro ? [Box({ key: 'box-' + id + '-otro', children: [Button({ key: id + '-otro', label: otroLabel, plain: true, onPress: otro })] })] : [])]),
        chipsRow(id + '-e', efs.map((lvl) => mini(`${id}-e-${lvl}`, OM_EFFORT_CORTO[lvl] || lvl, todos('effort', lvl), () => void orqModelosAtajo($, tipos, 'effort', lvl, quien)))),
      ]
    }
    const abrir = (tipo: string) => () => ((omTipo = tipo), (omCuenta = omModelo = omQuery = omNota = ''), inval())
    const fila = (tipo: string, label: string) => {
      const c = cfg(tipo)
      const origen = orqMdlOrigen(c?.origen)
      const wib = mdlSplit(c?.modelo || '').prefix === 'wibond'
      const quien = tipo === '*' ? 'default' : tipo
      return Box({
        key: 'om-row-' + tipo,
        flexDirection: 'column',
        children: [
          Box({
            key: 'om-head-' + tipo,
            flexDirection: 'row',
            justifyContent: 'space-between',
            children: [
              Button({ key: 'om-t-' + tipo, label: '▸ ' + label, plain: true, onPress: abrir(tipo) }),
              t([span(origen, origen === 'propio' ? C.lime : origen === 'default' ? C.cyan : C.dim)]),
            ],
          }),
          t([span('  ' + (wib ? '⚠ ' : '') + clip(orqMdlEfectivo(c), w - 4), wib ? C.red : origen === 'ninguno' ? C.dim : C.text)]),
          ...atajos('om-q-' + tipo, [tipo], c?.modelo || '', quien, (que, v) => (que === 'modelo' ? c?.modelo === v : c?.effort === v), abrir(tipo)),
        ],
      })
    }
    // "Cambiar todos los de construir / leer / pensar": los mismos chips, aplicados a cada tipo del rol.
    const roles = ORQ_ROLES.map(([rol, tipos]) => [rol, tipos.filter((tp) => om!.tipos.includes(tp))] as [string, string[]]).filter(([, tipos]) => tipos.length)
    const filaRol = ([rol, tipos]: [string, string[]]) => {
      const cs = tipos.map((tp) => cfg(tp))
      const cuenta = orqMdlCuentaComun(cs.map((c) => c?.modelo || ''))
      const modelo = cs.find((c) => mdlSplit(c?.modelo || '').prefix === cuenta)?.modelo || ''
      return Box({
        key: 'om-rol-' + rol,
        flexDirection: 'column',
        children: [
          t([span('» ' + rol, C.cyan, { bold: true }), span(clip(` · ${tipos.length} tipo${tipos.length === 1 ? '' : 's'}`, w - rol.length - 2), C.dim)]),
          ...atajos('om-r-' + rol, tipos, modelo, `${rol} (${tipos.length})`, (que, v) => cs.every((c) => (que === 'modelo' ? c?.modelo : c?.effort) === v)),
        ],
      })
    }
    out.push(drawOrqPerfiles($, e, h))
    out.push(
      card('om-list', '◈ MODELOS · ORQ', C.purple, [
        t([span('modelo y effort de cada tipo de worker', C.muted)], undefined, { wrap: 'wrap' }),
        ...nota(),
        ...(roles.length ? [t([span('cambiar todos los de…', C.muted)]), ...roles.map(filaRol), t([span('─'.repeat(Math.max(0, w)), C.dim)])] : []),
        fila('*', '* default para todos'),
        ...om.tipos.map((tp) => fila(tp, tp)),
        ...(om.tipos.length ? [] : [t([span('orq no informó tipos de worker', C.dim)])]),
        ...(omErr ? [t([span('✗ ' + omErr, C.red)])] : []),
      ]),
    )
    return out
  }
  // Pantalla de un tipo: arriba lo que tiene hoy, volver y (si tiene config propia) volver al default.
  const c = cfg(omTipo)
  const nombre = omTipo === '*' ? 'default para todos' : omTipo
  const atras = () => {
    if (omModelo) omModelo = ''
    else if (omCuenta) (omCuenta = ''), (omQuery = '')
    else omTipo = ''
    inval()
  }
  const paso = omModelo ? 'paso 3 · effort' : omCuenta ? 'paso 2 · modelo' : 'paso 1 · cuenta'
  out.push(
    card('om-tipo', `◈ ${clip(nombre, w - 20)} · ${paso}`, C.purple, [
      t([span('hoy ', C.muted), span(clip(orqMdlEfectivo(c), w - 16), C.text), span(' (' + orqMdlOrigen(c?.origen) + ')', C.dim)]),
      ...(mdlSplit(c?.modelo || '').prefix === 'wibond' ? [WIBOND()] : []),
      Box({
        key: 'om-nav',
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: [
          chip('om-back', '‹ volver', true, C.tabBg, atras),
          ...(c?.origen === 'tipo' ? [chip('om-reset', omTipo === '*' ? '↺ sacar el default' : '↺ volver al default', true, C.chipDim, () => void orqModelosRun($, ['orq', 'modelos', 'reset', omTipo], `✓ ${nombre}: vuelve al default`))] : []),
        ],
      }),
    ]),
  )
  const cuentas = orqMdlCuentas(mdl.ids, mdl.emails)
  const colorDe = (prefix: string) => (prefix === 'wibond' || prefix === 'masia' ? C.red : prefix === 'nan' ? C.lime : prefix === 'ds' ? C.amber : prefix === 'refuseless' ? C.pink : prefix === 'mw' ? C.orange : /^ag/.test(prefix) ? C.cyan : C.violet)
  if (!omCuenta) {
    const rows: any[] = [
      Box({
        key: 'om-c-row-claude',
        flexDirection: 'column',
        children: [Button({ key: 'om-c-claude', label: '▸ Claude (tu plan)', plain: true, onPress: () => ((omCuenta = 'claude'), inval()) }), t([span('  ' + clip(om.aliases.join(' · '), w - 2), C.dim)])],
      }),
    ]
    for (const g of cuentas)
      rows.push(
        Box({
          key: 'om-c-row-' + g.prefix,
          flexDirection: 'column',
          children: [
            Box({
              key: 'om-c-head-' + g.prefix,
              flexDirection: 'row',
              justifyContent: 'space-between',
              children: [
                Button({ key: 'om-c-' + g.prefix, label: '▸ ' + clip(g.label, Math.max(6, w - `${g.prefix}/ ${g.models.length}`.length - 4)), plain: true, onPress: () => ((omCuenta = g.prefix), (omQuery = ''), inval()) }),
                t([span(`${g.prefix}/ ${g.models.length}`, colorDe(g.prefix))]),
              ],
            }),
            ...(g.prefix === 'wibond' ? [WIBOND()] : []),
          ],
        }),
      )
    if (!cuentas.length) rows.push(t([span(mdl.err ? '✖ ' + mdl.err : mdl.busy ? 'leyendo el CPAM…' : 'el CPAM no tiene cuentas con prefijo', mdl.err ? C.red : C.dim)], undefined, { wrap: 'wrap' }))
    out.push(card('om-cuentas', '¿con qué cuenta?', C.violet, rows))
    return out
  }
  const grupo = cuentas.find((g) => g.prefix === omCuenta)
  const etiqueta = omCuenta === 'claude' ? 'Claude (tu plan)' : grupo?.label || omCuenta
  const color = omCuenta === 'claude' ? C.orange : colorDe(omCuenta)
  if (!omModelo) {
    const todos = omCuenta === 'claude' ? om.aliases : grupo?.models || []
    const filtro = todos.length > OM_FILTRO
    const lista = filtro && omQuery ? (mdlFilter([{ key: omCuenta, label: etiqueta, prefix: omCuenta, models: todos }], omQuery)[0]?.models ?? []) : todos
    const rows: any[] = [...(omCuenta === 'wibond' ? [WIBOND()] : [])]
    if (filtro)
      rows.push(
        Box({
          key: 'om-q-field',
          borderStyle: 'round',
          borderColor: C.violet,
          paddingX: 1,
          flexDirection: 'row',
          children: [
            t([span('⌕ ', C.violet, { bold: true })]),
            Input({ key: 'om-q', placeholder: 'filtrar modelos…', value: omQuery, submitLabel: 'Enter', onInput: (v: string) => ((omQuery = v), inval()), onSubmit: (v: string) => ((omQuery = v), inval()) }),
          ],
        }),
      )
    rows.push(
      Box({
        key: 'om-m-list',
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: lista.map((id) => {
          const actual = c?.modelo === id
          return Box({
            key: 'om-mbox-' + id,
            children: [Button({ key: 'om-m-' + id, label: (actual ? '◆ ' : '') + mdlSplit(id).name + (MDL_BROKEN[id] ? ' ⚠' : ''), plain: true, dimColor: !!mdlDim(id) && !actual, onPress: () => ((omModelo = id), inval()) })],
          })
        }),
      }),
    )
    if (!todos.length) rows.push(t([span('esta cuenta no tiene modelos', C.dim)]))
    else if (!lista.length) rows.push(t([span(`nada coincide con "${omQuery}"`, C.dim)]))
    out.push(card('om-modelos', clip(etiqueta, w - 4), omCuenta === 'wibond' ? C.red : color, rows))
    return out
  }
  const dim = mdlDim(omModelo)
  out.push(
    card('om-efforts', 'effort', color, [
      t([span('▶ ', C.lime, { bold: true }), span(clip(omModelo, w - 4), C.text, { bold: true })]),
      ...(mdlSplit(omModelo).prefix === 'wibond' ? [WIBOND()] : []),
      ...(dim ? [t([span(`⚠ ${dim === 'no chat' ? 'no es un modelo de chat' : 'antes falló en Claude Code: ' + dim}`, C.amber)])] : []),
      Box({
        key: 'om-e-list',
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: om.efforts.map((lvl) =>
          chip('om-e-' + lvl, (c?.effort === lvl && c?.modelo === omModelo ? '◆ ' : '') + lvl, true, lvl === 'auto' ? C.chipDim : C.tabBg, () =>
            void orqModelosRun($, orqModelosSet(omTipo, omModelo, lvl), `✓ guardado: ${nombre} → ${omModelo} · ${lvl}`),
          ),
        ),
      }),
    ]),
  )
  return out
}

// ── Solapa OLIMPO del orquestador: mismos endpoints (/api/mapa, /api/tareas, /api/enfocar) que Olimpo web ──
// Lee del server local de Olimpo (127.0.0.1:7790 por defecto, o OLIMPO_PUERTO). Si no está levantado al entrar,
// lo arranca una sola vez con `orq olimpo --sin-ventana` (que se apaga solo tras 3 min de inactividad).
export const OLIMPO_PERFILES = ['todo', 'wibond', 'teco', 'personal'] as const
export type OlimpoPerfil = (typeof OLIMPO_PERFILES)[number]
export const OLIMPO_TAREA_FILTROS = ['en_curso', 'te_necesita', 'esperando_review', 'terminadas', 'todas'] as const
export type OlimpoTareaFiltro = (typeof OLIMPO_TAREA_FILTROS)[number]

export type OlimpoWorker = {
  nombre: string
  tipo: string
  estado: string
  proyecto: string
  modelo: string
  esfuerzo: string
  tiempo: string
  actividad: string
  te_necesita: string
  corte?: { motivo?: string; cuenta?: string }
  padre?: string
  padre_cerrado?: boolean
  revisa?: string
  dueno?: string
}
export type OlimpoProyecto = { id: string; nombre: string; sigla: string; workers: string[]; ultima: string | null }
export type OlimpoFrente = {
  nombre: string
  lider: boolean
  proyecto: string
  principal: string
  workers: string[]
  trabajando: number
  te_necesitan: number
  estado: 'te_necesita' | 'trabajando' | 'listo'
  espera: { de: string; worker?: string; texto: string } | null
  ultimo: { texto: string; cuando: string | null; fuente: string } | null
}
export type OlimpoContexto = { sesion: string; etiqueta: string; tokens: number; nivel: string; propia: boolean }
export type OlimpoWs = { numero: number; nombre: string | null; color: string | null; abiertos: number; llama: boolean }
export type OlimpoPedido = { texto: string; desde: string; fuente: string; sesion: string; en_curso: boolean }
export type OlimpoTopes = { sesion: number; ws: { abiertos: number; tope: number }; pc: { abiertos: number; tope: number }; sin_contar: string[] }
export type OlimpoMapa = {
  ws: number
  perfil: OlimpoPerfil
  orquestador: string
  orquestador_etiqueta: string
  workers: OlimpoWorker[]
  proyectos: OlimpoProyecto[]
  cuelgan: Record<string, string[]>
  hijos: Record<string, string[]>
  frentes: OlimpoFrente[]
  contextos: OlimpoContexto[]
  workspaces: OlimpoWs[]
  pedido: OlimpoPedido | null
  costo_hoy: number | null
  sin_costo_hoy: number
  abiertos: { total: number; fuera_de_perfil: number; sin_respuesta: string[] }
  topes: OlimpoTopes | null
}
export type OlimpoTarea = {
  tarea: string
  proyecto: string
  workers: string[]
  abiertos: string[]
  estado: string
  te_necesita: number
  cuenta_cortada: number
  ultimo: { ts: number; que: string; worker: string } | null
}
export type OlimpoTareas = { tareas: OlimpoTarea[]; en_curso: number; fuera: number; perfil: string }

export const olimpoWsNum = (v: unknown): number | undefined => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^[1-9]$/.test(v.trim()) ? Number(v.trim()) : NaN
  return Number.isInteger(n) && n >= 1 && n <= 9 ? n : undefined
}

const olStr = (v: any) => (typeof v === 'string' ? v : '')
const olStrs = (v: any): string[] => (Array.isArray(v) ? v.filter((x: any) => typeof x === 'string' && x) : [])
const olMapStrs = (v: any): Record<string, string[]> => {
  const out: Record<string, string[]> = {}
  if (!v || typeof v !== 'object') return out
  for (const [k, xs] of Object.entries(v as Record<string, any>)) {
    const arr = olStrs(xs)
    if (k && arr.length) out[k] = arr
  }
  return out
}

export const olimpoMapaParse = (raw: string): OlimpoMapa | undefined => {
  let j: any
  try {
    j = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (!j || typeof j !== 'object' || !j.estado || typeof j.estado !== 'object') return undefined
  const perfil: OlimpoPerfil = OLIMPO_PERFILES.includes(j.perfil) ? j.perfil : 'todo'
  const ws = olimpoWsNum(j.ws) ?? 1
  const workers: OlimpoWorker[] = (Array.isArray(j.estado.workers) ? j.estado.workers : [])
    .filter((w: any) => w && typeof w.nombre === 'string' && w.nombre)
    .map((w: any) => ({
      nombre: w.nombre,
      tipo: olStr(w.tipo),
      estado: olStr(w.estado) || 'unknown',
      proyecto: olStr(w.proyecto),
      modelo: olStr(w.modelo),
      esfuerzo: olStr(w.esfuerzo),
      tiempo: olStr(w.tiempo),
      actividad: olStr(w.actividad),
      te_necesita: olStr(w.te_necesita),
      ...(w.corte && typeof w.corte === 'object' ? { corte: { motivo: olStr(w.corte.motivo) || undefined, cuenta: olStr(w.corte.cuenta) || undefined } } : {}),
      ...(olStr(w.padre) ? { padre: olStr(w.padre) } : {}),
      ...(w.padre_cerrado === true ? { padre_cerrado: true } : {}),
      ...(olStr(w.revisa) ? { revisa: olStr(w.revisa) } : {}),
      ...(olStr(w.dueno) ? { dueno: olStr(w.dueno) } : {}),
    }))
  const proyectos: OlimpoProyecto[] = (Array.isArray(j.proyectos) ? j.proyectos : [])
    .filter((p: any) => p && typeof p.nombre === 'string' && p.nombre)
    .map((p: any) => ({
      id: olStr(p.id) || p.nombre,
      nombre: p.nombre,
      sigla: olStr(p.sigla) || p.nombre.slice(0, 2),
      workers: olStrs(p.workers),
      ultima: typeof p.ultima === 'string' && p.ultima ? p.ultima : null,
    }))
  const frentes: OlimpoFrente[] = (Array.isArray(j.frentes) ? j.frentes : [])
    .filter((f: any) => f && typeof f.nombre === 'string' && f.nombre)
    .map((f: any) => ({
      nombre: f.nombre,
      lider: f.lider === true,
      proyecto: olStr(f.proyecto),
      principal: olStr(f.principal) || f.nombre,
      workers: olStrs(f.workers),
      trabajando: typeof f.trabajando === 'number' ? f.trabajando : 0,
      te_necesitan: typeof f.te_necesitan === 'number' ? f.te_necesitan : 0,
      estado: f.estado === 'te_necesita' || f.estado === 'trabajando' || f.estado === 'listo' ? f.estado : 'trabajando',
      espera:
        f.espera && typeof f.espera === 'object' && olStr(f.espera.texto)
          ? { de: olStr(f.espera.de), ...(olStr(f.espera.worker) ? { worker: olStr(f.espera.worker) } : {}), texto: olStr(f.espera.texto) }
          : null,
      ultimo:
        f.ultimo && typeof f.ultimo === 'object' && olStr(f.ultimo.texto)
          ? { texto: olStr(f.ultimo.texto), cuando: typeof f.ultimo.cuando === 'string' ? f.ultimo.cuando : null, fuente: olStr(f.ultimo.fuente) }
          : null,
    }))
  const contextos: OlimpoContexto[] = (Array.isArray(j.contextos) ? j.contextos : [])
    .filter((c: any) => c && typeof c.tokens === 'number' && c.tokens > 0)
    .map((c: any) => ({
      sesion: olStr(c.sesion),
      etiqueta: olStr(c.etiqueta) || (olStr(c.sesion) ? `sesión ${olStr(c.sesion).slice(0, 8)}` : 'orq'),
      tokens: c.tokens,
      nivel: olStr(c.nivel),
      propia: c.propia === true,
    }))
  const workspaces: OlimpoWs[] = (Array.isArray(j.workspaces) ? j.workspaces : [])
    .filter((x: any) => x && olimpoWsNum(x.numero) !== undefined)
    .map((x: any) => ({
      numero: olimpoWsNum(x.numero)!,
      nombre: typeof x.nombre === 'string' && x.nombre ? x.nombre : null,
      color: typeof x.color === 'string' && x.color ? x.color : null,
      abiertos: typeof x.abiertos === 'number' ? x.abiertos : 0,
      llama: x.llama === true,
    }))
  const pedido: OlimpoPedido | null =
    j.pedido && typeof j.pedido === 'object' && olStr(j.pedido.texto)
      ? { texto: olStr(j.pedido.texto), desde: olStr(j.pedido.desde), fuente: olStr(j.pedido.fuente), sesion: olStr(j.pedido.sesion), en_curso: j.pedido.en_curso === true }
      : null
  const topes: OlimpoTopes | null =
    j.topes && typeof j.topes === 'object' && j.topes.ws && j.topes.pc
      ? {
          sesion: typeof j.topes.sesion === 'number' ? j.topes.sesion : 0,
          ws: { abiertos: Number(j.topes.ws.abiertos) || 0, tope: Number(j.topes.ws.tope) || 0 },
          pc: { abiertos: Number(j.topes.pc.abiertos) || 0, tope: Number(j.topes.pc.tope) || 0 },
          sin_contar: olStrs(j.topes.sin_contar),
        }
      : null
  return {
    ws,
    perfil,
    orquestador: olStr(j.orquestador) || olStr(j.estado.orquestador) || 'cerrado',
    orquestador_etiqueta: olStr(j.orquestador_etiqueta) || (ws === 1 ? 'orquestador' : `orquestador · ws ${ws}`),
    workers,
    proyectos,
    cuelgan: olMapStrs(j.cuelgan),
    hijos: olMapStrs(j.hijos),
    frentes,
    contextos,
    workspaces,
    pedido,
    costo_hoy: typeof j.costo_hoy === 'number' && Number.isFinite(j.costo_hoy) ? j.costo_hoy : null,
    sin_costo_hoy: typeof j.sin_costo_hoy === 'number' ? j.sin_costo_hoy : 0,
    abiertos: {
      total: Number(j.abiertos?.total) || 0,
      fuera_de_perfil: Number(j.abiertos?.fuera_de_perfil) || 0,
      sin_respuesta: olStrs(j.abiertos?.sin_respuesta),
    },
    topes,
  }
}

export const olimpoTareasParse = (raw: string): OlimpoTareas | undefined => {
  let j: any
  try {
    j = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (!j || typeof j !== 'object' || !Array.isArray(j.tareas)) return undefined
  const tareas: OlimpoTarea[] = j.tareas
    .filter((t: any) => t && typeof t.tarea === 'string' && t.tarea)
    .map((t: any) => ({
      tarea: t.tarea,
      proyecto: olStr(t.proyecto),
      workers: olStrs(t.workers),
      abiertos: olStrs(t.abiertos),
      estado: olStr(t.estado) || 'terminada',
      te_necesita: Number(t.te_necesita) || 0,
      cuenta_cortada: Number(t.cuenta_cortada) || 0,
      ultimo:
        t.ultimo && typeof t.ultimo === 'object'
          ? { ts: Number(t.ultimo.ts) || 0, que: olStr(t.ultimo.que), worker: olStr(t.ultimo.worker) }
          : null,
    }))
  return {
    tareas,
    en_curso: Number.isInteger(j.en_curso) ? j.en_curso : tareas.filter((t) => t.estado !== 'terminada').length,
    fuera: Number(j.fuera) || 0,
    perfil: olStr(j.perfil) || 'todo',
  }
}

const olTareaNecesita = (t: OlimpoTarea) => t.estado === 'te_necesita' || t.te_necesita > 0 || t.cuenta_cortada > 0

export const olimpoTareasFiltrar = (tareas: readonly OlimpoTarea[], filtro: OlimpoTareaFiltro): OlimpoTarea[] => {
  if (filtro === 'en_curso') return tareas.filter((t) => t.estado !== 'terminada')
  if (filtro === 'te_necesita') return tareas.filter(olTareaNecesita)
  if (filtro === 'esperando_review') return tareas.filter((t) => t.estado === 'esperando_review')
  if (filtro === 'terminadas') return tareas.filter((t) => t.estado === 'terminada')
  return [...tareas]
}

export const olimpoTareasCuentas = (tareas: readonly OlimpoTarea[]): Record<OlimpoTareaFiltro, number> => ({
  en_curso: tareas.filter((t) => t.estado !== 'terminada').length,
  te_necesita: tareas.filter(olTareaNecesita).length,
  esperando_review: tareas.filter((t) => t.estado === 'esperando_review').length,
  terminadas: tareas.filter((t) => t.estado === 'terminada').length,
  todas: tareas.length,
})

const olPlural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export const olimpoTareasVacio = (d: OlimpoTareas, filtro: OlimpoTareaFiltro): string | null => {
  if (!d.tareas.length)
    return d.fuera > 0 ? `ninguna en este perfil (${olPlural(d.fuera, 'tarea', 'tareas')} en otros)` : 'sin tareas en los últimos 2 días'
  if (olimpoTareasFiltrar(d.tareas, filtro).length) return null
  const c = olimpoTareasCuentas(d.tareas)
  if (filtro === 'en_curso') return `nada en curso · ${olPlural(c.terminadas, 'terminada', 'terminadas')}`
  if (filtro === 'te_necesita') return `ninguna te necesita · ${c.en_curso} en curso`
  if (filtro === 'esperando_review') return `ninguna esperando review · ${c.en_curso} en curso`
  if (filtro === 'terminadas') return 'ninguna terminada en los últimos 2 días'
  return null
}

export const olimpoTokens = (n: number): string =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.max(0, Math.round(n)))

export const olimpoHace = (ts: number, ahoraMs = Date.now()): string => {
  if (!Number.isFinite(ts) || ts <= 0) return ''
  const seg = Math.max(0, ahoraMs / 1000 - ts)
  if (seg < 60) return 'recién'
  if (seg < 3600) return `hace ${Math.floor(seg / 60)}m`
  if (seg < 86400) return `hace ${Math.floor(seg / 3600)}h`
  return `hace ${Math.floor(seg / 86400)}d`
}

export const olimpoCosto = (costo: number | null, sinCosto: number): string => {
  if (costo === null) return '—'
  const fmt = costo === 0 ? '$0' : `$${costo.toFixed(2)}`
  return sinCosto > 0 ? `~${fmt}` : fmt
}

export const olimpoEstadoInfo = (estado: string): { glyph: string; label: string; kind: 'work' | 'bad' | 'ok' | 'dim' } => {
  if (estado === 'blocked') return { glyph: '⚠', label: 'te necesita', kind: 'bad' }
  if (estado === 'cuenta_cortada') return { glyph: '⚠', label: 'sin cuenta', kind: 'bad' }
  if (estado === 'working') return { glyph: '●', label: 'trabajando', kind: 'work' }
  if (estado === 'done') return { glyph: '✓', label: 'listo', kind: 'ok' }
  if (estado === 'idle') return { glyph: '○', label: 'escuchando', kind: 'dim' }
  if (estado === 'cerrado') return { glyph: '○', label: 'cerrado', kind: 'dim' }
  if (estado === 'unknown') return { glyph: '◌', label: 'desconocido', kind: 'dim' }
  return { glyph: '◌', label: estado || 'desconocido', kind: 'dim' }
}

const OLIMPO_CORTE_LABEL: Record<string, string> = {
  sin_saldo: 'sin saldo',
  limite: 'límite de uso',
  clave: 'clave inválida o vencida',
}
const OLIMPO_TAREA_FILTRO_LABEL: Record<OlimpoTareaFiltro, string> = {
  en_curso: 'en curso',
  te_necesita: 'necesita',
  esperando_review: 'review',
  terminadas: 'hechas',
  todas: 'todas',
}
const OLIMPO_TAREA_ESTADO: Record<string, { label: string; kind: 'work' | 'bad' | 'ok' | 'cyan' | 'dim' }> = {
  trabajando: { label: 'trabajando', kind: 'work' },
  te_necesita: { label: 'te necesita', kind: 'bad' },
  esperando_review: { label: 'review', kind: 'cyan' },
  lista: { label: 'lista', kind: 'ok' },
  terminada: { label: 'terminada', kind: 'dim' },
}

let olimpoPort = 7790
let olimpoUrl = 'http://127.0.0.1:7790'
let olimpoSessionWs = 1
let olimpoWs = 1
let olimpoWsResolved = false
let olimpoPerfil: OlimpoPerfil = 'todo'
let olimpoTareaFiltro: OlimpoTareaFiltro = 'en_curso'
let olimpoVerQuietos = false
let olimpoMapa: OlimpoMapa | undefined
let olimpoMapaRaw = ''
let olimpoTareas: OlimpoTareas | undefined
let olimpoTareasRaw = ''
let olimpoErr = ''
let olimpoTareasErr = ''
let olimpoNota = ''
let olimpoBooted = false
let olimpoMapaBusy = false
let olimpoTareasBusy = false

async function resolveOlimpoWs($: any) {
  if (olimpoWsResolved) return
  olimpoWsResolved = true
  const r = await $.process.run(['orq', 'workspace', '--json'], { timeoutMs: 3000 }).catch(() => undefined)
  if (r?.exitCode === 0) {
    try {
      const n = olimpoWsNum(JSON.parse(String(r.stdout))?.ws)
      if (n) {
        olimpoSessionWs = n
        olimpoWs = n
      }
    } catch {}
  }
}

async function olimpoGet($: any, path: string): Promise<{ ok: boolean; status?: number; text: string } | undefined> {
  const r = await $.http.fetch(`${olimpoUrl}${path}`).catch(() => undefined)
  if (!r) return undefined
  return { ok: !!r.ok, status: r.status, text: String(r.text ?? '') }
}

async function refreshOlimpoMapa($: any, force = false) {
  if (olimpoMapaBusy) return
  olimpoMapaBusy = true
  try {
    await resolveOlimpoWs($)
    const q = `/api/mapa?perfil=${encodeURIComponent(olimpoPerfil)}&ws=${olimpoWs}`
    let r = await olimpoGet($, q)
    if (!r && !olimpoBooted) {
      olimpoBooted = true
      olimpoErr = 'levantando Olimpo…'
      $.ui.invalidate('ui.render')
      const boot = await $.process.run(['orq', 'olimpo', '--sin-ventana', '--puerto', String(olimpoPort)], { timeoutMs: 8000 }).catch(() => undefined)
      if (boot?.exitCode === 0) r = await olimpoGet($, q)
    }
    if (!r) {
      const msg = 'Olimpo no responde en ' + olimpoUrl
      if (olimpoErr !== msg) {
        olimpoErr = msg
        $.ui.invalidate('ui.render')
      }
      return
    }
    if (!r.ok) {
      let msg = `Olimpo devolvió ${r.status ?? '?'}`
      try {
        const e = JSON.parse(r.text)?.error
        if (typeof e === 'string' && e) msg = e
      } catch {}
      if (olimpoErr !== msg) {
        olimpoErr = msg
        $.ui.invalidate('ui.render')
      }
      return
    }
    olimpoBooted = false
    if (!force && r.text === olimpoMapaRaw && !olimpoErr) return
    const parsed = olimpoMapaParse(r.text)
    if (!parsed) {
      olimpoErr = 'respuesta inválida de Olimpo'
      $.ui.invalidate('ui.render')
      return
    }
    olimpoMapaRaw = r.text
    olimpoMapa = parsed
    olimpoErr = ''
    $.ui.invalidate('ui.render')
  } finally {
    olimpoMapaBusy = false
  }
}

async function refreshOlimpoTareas($: any, force = false) {
  if (olimpoTareasBusy) return
  olimpoTareasBusy = true
  try {
    await resolveOlimpoWs($)
    const r = await olimpoGet($, `/api/tareas?perfil=${encodeURIComponent(olimpoPerfil)}&ws=${olimpoWs}`)
    if (!r || !r.ok) {
      const msg = r ? `tareas devolvió ${r.status ?? '?'}` : 'sin conexión con tareas'
      if (olimpoTareasErr !== msg) {
        olimpoTareasErr = msg
        $.ui.invalidate('ui.render')
      }
      return
    }
    if (!force && r.text === olimpoTareasRaw && !olimpoTareasErr) return
    const parsed = olimpoTareasParse(r.text)
    if (!parsed) return
    olimpoTareasRaw = r.text
    olimpoTareas = parsed
    olimpoTareasErr = ''
    $.ui.invalidate('ui.render')
  } finally {
    olimpoTareasBusy = false
  }
}

async function refreshOlimpo($: any, force = false) {
  await refreshOlimpoMapa($, force)
  await refreshOlimpoTareas($, force)
}

async function olimpoEnfocar($: any, nombre: string) {
  olimpoNota = ''
  const r = await $.http
    .fetch(`${olimpoUrl}/api/enfocar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, ws: olimpoWs }),
    })
    .catch(() => undefined)
  let bodyOk = false
  if (r?.ok) {
    try {
      bodyOk = JSON.parse(String(r.text ?? ''))?.ok === true
    } catch {}
    if (bodyOk) return
  }
  const fb = await $.process.run(['orq', 'enfocar', nombre], { timeoutMs: 5000 }).catch(() => undefined)
  if (fb?.exitCode !== 0) {
    olimpoNota = r?.ok ? `✗ no pude poner al frente a ${nombre} (¿está cerrado?)` : `✗ no pude enfocar ${nombre}`
    $.ui.invalidate('ui.render')
  }
}

function drawOrqOlimpo($: any, e: any, h: any) {
  const { Box, Button } = $.ui.resolve(e)
  const { t, span, card, chip, w } = h
  const out: any[] = []
  const toneOf = (k: 'work' | 'bad' | 'ok' | 'cyan' | 'dim') => (k === 'work' ? C.amber : k === 'bad' ? C.red : k === 'ok' ? ORQ_GREEN : k === 'cyan' ? C.cyan : C.dim)
  const retry = () => {
    olimpoBooted = false
    olimpoErr = ''
    olimpoNota = ''
    void refreshOlimpo($, true)
  }

  if (!olimpoMapa) {
    const rows: any[] = [t([span(olimpoErr ? '✗ ' + olimpoErr : 'leyendo Olimpo…', olimpoErr ? C.red : C.muted)], undefined, { wrap: 'wrap' })]
    if (olimpoErr) rows.push(Box({ key: 'ol-retry-row', marginTop: 1, flexDirection: 'row', children: [chip('ol-retry', '↻ reintentar', true, C.tabBg, retry)] }))
    out.push(card('ol-head', clip(`◈ OLIMPO · ws ${olimpoWs}`, w - 3), C.purple, rows))
    return out
  }

  const m = olimpoMapa
  const byName = new Map<string, OlimpoWorker>(m.workers.map((wk) => [wk.nombre, wk]))
  const orqInfo = olimpoEstadoInfo(m.orquestador)
  const headRows: any[] = []

  // Fila 1: estado del orquestador + costo de hoy.
  const costoTxt = `hoy ${olimpoCosto(m.costo_hoy, m.sin_costo_hoy)}`
  const leftMax = Math.max(8, w - cellWidth(costoTxt) - 2)
  headRows.push(
    Box({
      key: 'ol-status-row',
      flexDirection: 'row',
      justifyContent: 'space-between',
      children: [
        t([span(`${orqInfo.glyph} ${clip(orqInfo.label, leftMax - 2)}`, toneOf(orqInfo.kind), { bold: orqInfo.kind === 'bad' || orqInfo.kind === 'work' })]),
        t([span(costoTxt, C.dim)]),
      ],
    }),
  )

  // Fila 2: contadores y topes (ws y pc).
  const nWork = m.workers.filter((wk) => wk.estado === 'working').length
  const nNeed = m.workers.filter((wk) => wk.estado === 'blocked' || wk.estado === 'cuenta_cortada').length
  const statsParts: string[] = [`${m.workers.length}w`]
  if (nWork) statsParts.push(`${nWork} act`)
  if (nNeed) statsParts.push(`${nNeed} ⚠`)
  if (m.topes) statsParts.push(`ws ${m.topes.ws.abiertos}/${m.topes.ws.tope} · pc ${m.topes.pc.abiertos}/${m.topes.pc.tope}`)
  headRows.push(t([span(clip(statsParts.join(' · '), w), C.muted)]))

  // Avisos de perfil / lados mudos / error de red / nota de foco.
  if (m.abiertos.fuera_de_perfil > 0) headRows.push(t([span(`+${m.abiertos.fuera_de_perfil} en otros perfiles`, C.amber)], undefined, { wrap: 'wrap' }))
  const mudos = [...new Set([...m.abiertos.sin_respuesta, ...(m.topes?.sin_contar ?? [])])]
  if (mudos.length) headRows.push(t([span(`⚠ sin respuesta: ${mudos.join(', ')}`, C.amber)], undefined, { wrap: 'wrap' }))
  if (olimpoErr)
    headRows.push(
      Box({
        key: 'ol-err-row',
        flexDirection: 'row',
        justifyContent: 'space-between',
        children: [t([span(clip('✗ ' + olimpoErr, w - 12), C.red)]), chip('ol-retry', '↻', true, C.tabBg, retry)],
      }),
    )
  if (olimpoNota) headRows.push(t([span(olimpoNota, C.red)], undefined, { wrap: 'wrap' }))

  // Selector de perfil (wibond / teco / personal / todo).
  const pickPerfil = (p: OlimpoPerfil) => () => {
    if (olimpoPerfil === p) return
    olimpoPerfil = p
    olimpoMapaRaw = ''
    olimpoTareasRaw = ''
    $.ui.invalidate('ui.render')
    void refreshOlimpo($, true)
  }
  headRows.push(
    Box({
      key: 'ol-perfiles',
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 1,
      children: OLIMPO_PERFILES.map((p) => chip('ol-p-' + p, (olimpoPerfil === p ? '◆ ' : '') + p, olimpoPerfil === p, C.tabBg, pickPerfil(p))),
    }),
  )

  // Selector de workspace (si hay más de uno).
  if (m.workspaces.length > 1) {
    const pickWs = (n: number) => () => {
      if (olimpoWs === n) return
      olimpoWs = n
      olimpoMapaRaw = ''
      olimpoTareasRaw = ''
      $.ui.invalidate('ui.render')
      void refreshOlimpo($, true)
    }
    headRows.push(
      Box({
        key: 'ol-ws-tabs',
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: m.workspaces.map((ws) => {
          const on = ws.numero === olimpoWs
          const lbl = `${ws.llama ? '⚠ ' : ''}${ws.nombre ? clip(ws.nombre, 8) : `ws${ws.numero}`}${ws.abiertos ? `·${ws.abiertos}` : ''}`
          return chip('ol-ws-' + ws.numero, (on ? '◆ ' : '') + lbl, on, ws.llama ? C.red : C.tabBg, pickWs(ws.numero))
        }),
      }),
    )
  }

  // Contexto de orquestadores abiertos.
  if (m.contextos.length) {
    headRows.push(t([span('CONTEXTO ORQ', C.cyan, { bold: true })]))
    for (const c of m.contextos) {
      const col = c.nivel === 'tope' ? C.red : c.nivel === 'alto' ? C.amber : c.nivel === 'aviso' ? C.cyan : C.muted
      const right = `${olimpoTokens(c.tokens)}${c.nivel ? ' ' + c.nivel : ''}`
      const left = `${c.etiqueta}${c.propia ? ' ★' : ''}`
      headRows.push(
        Box({
          key: 'ol-ctx-' + (c.sesion || c.etiqueta),
          flexDirection: 'row',
          justifyContent: 'space-between',
          children: [t([span(clip(left, Math.max(6, w - cellWidth(right) - 2)), c.propia ? C.text : C.dim)]), t([span(right, col, { bold: c.nivel === 'tope' || c.nivel === 'alto' })])],
        }),
      )
    }
  }

  // Última orden.
  if (m.pedido) {
    const meta = [m.pedido.desde.slice(11, 16) || m.pedido.desde, m.pedido.sesion].filter(Boolean).join(' · ')
    headRows.push(t([span('ÚLTIMA ORDEN', C.cyan, { bold: true }), ...(meta ? [span(' · ' + clip(meta, Math.max(4, w - 15)), C.dim)] : [])]))
    headRows.push(t([span('» ' + clip(m.pedido.texto, 140), C.text)], undefined, { wrap: 'wrap' }))
  }

  const wsBadge = m.ws === olimpoSessionWs ? `ws ${m.ws}` : `ws ${m.ws} (tuyo: ${olimpoSessionWs})`
  out.push(card('ol-head', clip(`◈ OLIMPO · ${wsBadge}`, w - 3), C.purple, headRows))

  // Tarjeta TE NECESITA (solo cuando hay workers bloqueados o con cuenta cortada).
  const llaman = m.workers.filter((wk) => wk.estado === 'blocked' || wk.estado === 'cuenta_cortada')
  if (llaman.length) {
    const needRows: any[] = []
    for (const wk of llaman) {
      const motivo =
        wk.estado === 'cuenta_cortada'
          ? `cuenta cortada${wk.corte?.cuenta ? ` (${wk.corte.cuenta}/)` : ''}${wk.corte?.motivo ? ' · ' + (OLIMPO_CORTE_LABEL[wk.corte.motivo] || wk.corte.motivo) : ''}`
          : wk.te_necesita || wk.actividad || 'esperando respuesta'
      const maxN = Math.max(6, w - cellWidth(wk.tiempo) - 4)
      needRows.push(
        Box({
          key: 'ol-need-' + wk.nombre,
          flexDirection: 'column',
          children: [
            Box({
              key: 'ol-need-h-' + wk.nombre,
              flexDirection: 'row',
              justifyContent: 'space-between',
              children: [
                Button({ key: 'ol-need-go-' + wk.nombre, label: `⚠ ${clip(wk.nombre, maxN)}`, plain: true, onPress: () => void olimpoEnfocar($, wk.nombre) }),
                ...(wk.tiempo ? [t([span(wk.tiempo, C.dim)])] : []),
              ],
            }),
            t([span('  ' + clip(motivo, 120), C.red)], undefined, { wrap: 'wrap' }),
          ],
        }),
      )
    }
    out.push(card('ol-necesita', clip(`⚠ TE NECESITA · ${llaman.length}`, w - 3), C.red, needRows))
  }

  // Tarjeta FRENTES.
  const frentesRows: any[] = []
  if (!m.frentes.length) {
    frentesRows.push(t([span(`sin frentes abiertos en ws ${m.ws}`, C.dim)], undefined, { wrap: 'wrap' }))
  } else {
    for (const f of m.frentes) {
      const kind = f.estado === 'te_necesita' ? 'bad' : f.estado === 'trabajando' ? 'work' : 'ok'
      const glyph = f.estado === 'te_necesita' ? '⚠' : f.estado === 'trabajando' ? '●' : '✓'
      const target = f.espera?.worker || f.principal
      const extra = [f.proyecto, f.workers.length > 1 ? `${f.workers.length}w` : ''].filter(Boolean).join(' · ')
      const right = clip(extra, Math.max(4, Math.floor(w * 0.42)))
      const leftW = Math.max(6, w - cellWidth(right) - (right ? 2 : 0))
      const pref = `${glyph} ${f.lider ? '★ ' : ''}`
      frentesRows.push(
        Box({
          key: 'ol-f-row-' + f.nombre,
          flexDirection: 'column',
          children: [
            Box({
              key: 'ol-f-h-' + f.nombre,
              flexDirection: 'row',
              justifyContent: 'space-between',
              children: [
                Button({ key: 'ol-f-' + f.nombre, label: pref + clip(f.nombre, Math.max(4, leftW - cellWidth(pref))), plain: true, onPress: () => void olimpoEnfocar($, target) }),
                ...(right ? [t([span(right, C.dim)])] : []),
              ],
            }),
            ...(f.espera ? [t([span('  → ' + clip(f.espera.texto, 120), f.espera.de === 'gon' ? C.red : C.cyan)], undefined, { wrap: 'wrap' })] : []),
            ...(f.ultimo ? [t([span('  ┄ ' + clip(f.ultimo.texto, 120), C.dim)], undefined, { wrap: 'wrap' })] : []),
          ],
        }),
      )
    }
  }
  out.push(card('ol-frentes', clip(`◈ FRENTES · ${m.frentes.length}`, w - 3), m.frentes.some((f) => f.estado === 'te_necesita') ? C.amber : C.purple, frentesRows))

  // Tarjeta PROYECTOS y workers abiertos (con reviews colgados e hijos).
  const activos = m.proyectos.filter((p) => p.workers.length > 0)
  const quietos = m.proyectos.filter((p) => p.workers.length === 0)
  const proyRows: any[] = []
  const drawWorker = (nombre: string, indent: number, tag = ''): any[] => {
    const wk = byName.get(nombre)
    if (!wk) return []
    const st = olimpoEstadoInfo(wk.estado)
    const pref = ' '.repeat(indent) + (tag ? `↳ ${tag} ` : '') + st.glyph + ' '
    const tStr = wk.tiempo
    const maxName = Math.max(5, w - cellWidth(pref) - cellWidth(tStr) - (tStr ? 1 : 0))
    const modeloCorto = wk.modelo ? mdlSplit(wk.modelo).name : ''
    const det = [wk.tipo, modeloCorto].filter(Boolean).join(' · ')
    const items: any[] = [
      Box({
        key: 'ol-w-row-' + wk.nombre,
        flexDirection: 'row',
        justifyContent: 'space-between',
        children: [
          Button({ key: 'ol-w-' + wk.nombre, label: pref + clip(wk.nombre, maxName), plain: true, onPress: () => void olimpoEnfocar($, wk.nombre) }),
          ...(tStr ? [t([span(tStr, C.dim)])] : []),
        ],
      }),
    ]
    if (det && indent === 0) items.push(t([span('  ' + clip(det, w - 2), C.dim)]))
    for (const rev of m.cuelgan[wk.nombre] ?? []) items.push(...drawWorker(rev, indent + 2, 'rev'))
    for (const hijo of m.hijos[wk.nombre] ?? []) items.push(...drawWorker(hijo, indent + 2, ''))
    return items
  }
  if (!activos.length) {
    proyRows.push(t([span('sin proyectos con workers abiertos', C.dim)], undefined, { wrap: 'wrap' }))
  } else {
    for (const p of activos) {
      proyRows.push(t([span(`[${clip(p.sigla, 3)}] `, C.violet, { bold: true }), span(clip(p.nombre, Math.max(6, w - 10)), C.cyan, { bold: true }), span(` · ${p.workers.length}`, C.dim)]))
      for (const wn of p.workers) proyRows.push(...drawWorker(wn, 0))
    }
  }
  if (quietos.length) {
    proyRows.push(
      Button({
        key: 'ol-quietos-toggle',
        label: `${olimpoVerQuietos ? '▾' : '▸'} ${olPlural(quietos.length, 'proyecto quieto', 'proyectos quietos')}`,
        plain: true,
        dimColor: true,
        onPress: () => {
          olimpoVerQuietos = !olimpoVerQuietos
          $.ui.invalidate('ui.render')
        },
      }),
    )
    if (olimpoVerQuietos) {
      for (const p of quietos) {
        const ult = p.ultima ? p.ultima.slice(5, 16).replace('T', ' ') : ''
        proyRows.push(
          Box({
            key: 'ol-pq-' + p.id,
            flexDirection: 'row',
            justifyContent: 'space-between',
            children: [
              t([span(`  [${clip(p.sigla, 3)}] ${clip(p.nombre, Math.max(6, w - cellWidth(ult) - 9))}`, C.dim)]),
              ...(ult ? [t([span(ult, C.dim)])] : []),
            ],
          }),
        )
      }
    }
  }
  out.push(card('ol-proy', clip(`◈ PROYECTOS · ${activos.length} act`, w - 3), C.violet, proyRows))

  // Tarjeta TAREAS (/api/tareas).
  const tarRows: any[] = []
  let tarTitulo = '◈ TAREAS'
  if (!olimpoTareas) {
    tarRows.push(t([span(olimpoTareasErr ? '✗ ' + olimpoTareasErr : 'leyendo tareas…', olimpoTareasErr ? C.red : C.muted)], undefined, { wrap: 'wrap' }))
  } else {
    const td = olimpoTareas
    const cnts = olimpoTareasCuentas(td.tareas)
    tarTitulo = `◈ TAREAS · ${td.en_curso} en curso`
    if (td.fuera > 0) tarRows.push(t([span(`+${td.fuera} en otros perfiles`, C.dim)]))
    tarRows.push(
      Box({
        key: 'ol-t-filtros',
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: OLIMPO_TAREA_FILTROS.map((f) =>
          chip('ol-tf-' + f, `${olimpoTareaFiltro === f ? '◆ ' : ''}${OLIMPO_TAREA_FILTRO_LABEL[f]} ${cnts[f]}`, olimpoTareaFiltro === f, C.tabBg, () => {
            olimpoTareaFiltro = f
            $.ui.invalidate('ui.render')
          }),
        ),
      }),
    )
    const filtradas = olimpoTareasFiltrar(td.tareas, olimpoTareaFiltro)
    const msgVacio = olimpoTareasVacio(td, olimpoTareaFiltro)
    if (msgVacio) {
      tarRows.push(t([span(msgVacio, C.dim)], undefined, { wrap: 'wrap' }))
    } else {
      const maxT = 12
      for (const tk of filtradas.slice(0, maxT)) {
        const est = OLIMPO_TAREA_ESTADO[tk.estado] || { label: tk.estado, kind: 'dim' as const }
        const leftLbl = `#${tk.tarea}${tk.proyecto ? ' ' + tk.proyecto : ''}`
        const maxLeft = Math.max(6, w - cellWidth(est.label) - 2)
        const mov = tk.ultimo ? [tk.ultimo.que, tk.ultimo.worker].filter(Boolean).join(' ') : ''
        const cuando = tk.ultimo ? olimpoHace(tk.ultimo.ts) : ''
        const det = [`${tk.workers.length}w`, tk.abiertos.length ? `${tk.abiertos.length} ab` : '0 ab', mov, cuando].filter(Boolean).join(' · ')
        const alertas: string[] = []
        if (tk.te_necesita > 0 && tk.estado !== 'te_necesita') alertas.push(`● ${tk.te_necesita} te necesita`)
        if (tk.cuenta_cortada > 0) alertas.push('⚠ sin cuenta')
        tarRows.push(
          Box({
            key: 'ol-t-' + tk.tarea + '-' + tk.proyecto,
            flexDirection: 'column',
            children: [
              Box({
                key: 'ol-th-' + tk.tarea + '-' + tk.proyecto,
                flexDirection: 'row',
                justifyContent: 'space-between',
                children: [
                  t([span(clip(leftLbl, maxLeft), C.text, { bold: tk.estado !== 'terminada' })]),
                  t([span(est.label, toneOf(est.kind), { bold: est.kind === 'bad' || est.kind === 'work' })]),
                ],
              }),
              ...(alertas.length ? [t([span('  ' + alertas.join(' · '), C.red, { bold: true })], undefined, { wrap: 'wrap' })] : []),
              t([span('  ' + clip(det, w - 2), C.dim)]),
            ],
          }),
        )
      }
      if (filtradas.length > maxT) tarRows.push(t([span(`  +${filtradas.length - maxT} tareas más`, C.dim)]))
    }
    if (olimpoTareasErr) tarRows.push(t([span('✗ ' + olimpoTareasErr, C.red)]))
  }
  out.push(card('ol-tareas', clip(tarTitulo, w - 3), C.cyan, tarRows))

  return out
}

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const heatColor = (n: number) => (n <= 0 ? 0x3a2d52 : n === 1 ? RGB.violet : n <= 3 ? RGB.purple : n <= 6 ? RGB.lime : n <= 10 ? RGB.orange : RGB.red)

const commitStats = (weeks: number) => {
  const today = new Date()
  let total = 0
  for (let i = 0; i < weeks * 7; i++) total += commitDays[dayKey(new Date(today.getTime() - i * 86400000))] || 0
  let streak = 0
  for (let i = commitDays[dayKey(today)] ? 0 : 1; commitDays[dayKey(new Date(today.getTime() - i * 86400000))]; i++) streak++
  return { total, streak, today: commitDays[dayKey(today)] || 0 }
}

const heatCells = (cols: number, weeks: number) => {
  const today = new Date()
  const dow = today.getDay()
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.35)
  return glyphs(cols, 7, (x, y) => {
    if (x % 2 === 1) return undefined
    const w = weeks - 1 - x / 2
    const back = w * 7 + (dow - y)
    if (w < 0 || back < 0) return undefined
    const n = commitDays[dayKey(new Date(today.getTime() - back * 86400000))] || 0
    const c = heatColor(n)
    return [0x25a0, back === 0 ? mix(n ? c : RGB.purple, 0xffffff, 0.25 + 0.45 * pulse) : c]
  })
}

const sparkCells = (cols: number, rows: number) => {
  const h = rows * 2
  const level = (hist: number[], x: number) => {
    const v = hist[hist.length - cols + x]
    return typeof v === 'number' ? h - 1 - Math.round((v / 100) * (h - 1)) : undefined
  }
  return cells(cols, rows, (x, y) => {
    const g = level(gpuHist, x)
    const c = level(cpuHist, x)
    if (c !== undefined && y === c) return RGB.lime
    if (g !== undefined && y >= g) return y === g ? RGB.purple : RGB.deep
    return RGB.none
  })
}

const SCAN_W = 18
const VERBS: Record<string, string[]> = {
  thinking: ['Sincronizando', 'Consultando a MAGI', 'Analizando patrón', 'Calculando'],
  requesting: ['Conectando cable umbilical', 'Enlazando con MAGI'],
  responding: ['Transmitiendo', 'Redactando informe'],
  'tool-input': ['Preparando despliegue', 'Armando la orden'],
  'tool-use': ['Desplegando', 'Ejecutando operación'],
}
const SCAN_COLOR: Record<string, number> = {
  get thinking() { return RGB.purple },
  get requesting() { return RGB.amber },
  get responding() { return RGB.cyan },
  get 'tool-input'() { return RGB.lime },
  get 'tool-use'() { return RGB.lime },
}

const mix = (a: number, b: number, k: number) => {
  const t = Number.isFinite(k) ? Math.max(0, Math.min(1, k)) : 0
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t)
  return (ch(16) << 16) | (ch(8) << 8) | ch(0)
}

const scanCells = (mode: string) => {
  const span = SCAN_W - 1
  const pos = frame % (span * 2)
  const head = pos <= span ? pos : span * 2 - pos
  const dir = pos <= span ? 1 : -1
  const hue = SCAN_COLOR[mode] || RGB.purple
  return glyphs(SCAN_W, 1, (x) => {
    const behind = (head - x) * dir
    if (x === head) return [0x28ff, 0xffffff]
    if (behind > 0 && behind < TRAIL.length) return [TRAIL[behind], mix(hue, RGB.trail, behind / TRAIL.length)]
    if (hash(x, 0, Math.floor(frame / 2)) > 0.8) return [0x2802, RGB.spark]
    return undefined
  })
}

const effortGeom = (cols: number) => {
  const segW = Math.max(3, Math.floor((cols - 4 - 4) / 5))
  return { segW, step: segW + 1 }
}

const effortCells = (cols: number) => {
  const lvl = effortLevel()
  const shown = effortShown()
  const { segW, step } = effortGeom(cols)
  const charging = now() - effortAt < 1100
  return cells(cols, 2, (x, py) => {
    const sx = x - (3 - py)
    if (sx < 0) return RGB.none
    const seg = Math.floor(sx / step)
    const inner = sx % step
    if (seg > 4 || inner >= segW) return RGB.none
    const hue = EFFORTS[seg].hue
    const fillK = Math.max(0, Math.min(1, shown - seg))
    const lit = inner < fillK * segW
    const edge = py === 0 || py === 3 || inner === 0 || inner === segW - 1
    if (!lit) return edge ? mix(hue, RGB.ink, 0.72) : RGB.none
    if (lvl === 5 && seg === 4) return (sx + py + Math.floor(frame / 2)) % 4 < 2 ? RGB.red : 0x3a0a10
    let col = mix(mix(hue, RGB.ink, 0.25), hue, inner / Math.max(1, segW - 1))
    if (py === 0) col = mix(col, 0xffffff, 0.35)
    if (py === 3) col = mix(col, RGB.ink, 0.35)
    if (seg === lvl - 1) {
      const pulse = 0.5 + 0.5 * Math.sin(frame * (working ? 0.5 : 0.22))
      const sweep = (frame * (working ? 0.8 : 0.35)) % (segW + 6) - 3
      col = mix(col, 0xffffff, 0.15 * pulse + 0.55 * Math.exp(-(((inner - sweep) / 1.6) ** 2)))
    }
    if (charging && Math.abs(inner - fillK * segW) < 1.5) col = mix(col, 0xffffff, 0.7)
    return col
  })
}

function draw($: any, e: any) {
  const { Box, Text, Raster, Button, Link, Input, Image } = $.ui.resolve(e)
  const dock = e.props.placement === 'dock' && (e.props.scroll?.bodyRows || 0) > 0
  for (const k of Object.keys(cardMax)) delete cardMax[k]
  cardHits = []
  const cols = Math.max(20, (e.props.bodyColumns || 40) - (dock ? 1 : 0))
  const compact = !dock
  const narrow = compact && cols < 56
  const w = cols - 4
  const t = (children: any[], color = C.text, extra: any = {}) => Text({ wrap: 'truncate', color, children, ...extra })
  const span = (s: string, color: string, extra: any = {}) => Text({ color, children: [s], ...extra })
  const foldBtn = (key: string) =>
    Button({
      key: 'fold-' + key,
      label: folded.has(key) ? '▸' : '▾',
      plain: true,
      dimColor: true,
      onPress: async () => {
        if (folded.has(key)) folded.delete(key)
        else folded.add(key)
        $.ui.invalidate('ui.render')
        await $.store.set('folded', [...folded]).catch(() => undefined)
        await savePrefs($, { folded: [...folded] })
      },
    })
  const titleRow = (key: string, parts: any[], color: string) =>
    Box({ key: 'title-' + key, flexDirection: 'row', justifyContent: 'space-between', children: [t(parts, color), foldBtn(key)] })
  const card = (key: string, title: string, color: string, rows: any[]) =>
    Box({ key, flexDirection: 'column', borderStyle: 'round', borderColor: color, paddingX: 1, children: [titleRow(key, [span(title, color, { bold: true })], color), ...(folded.has(key) ? [] : rows)] })
  const kv = (left: any[], right: any[]) => Box({ flexDirection: 'row', justifyContent: 'space-between', children: [t(left), t(right)] })
  const kvBtn = (left: any[], btn: any) => Box({ flexDirection: 'row', justifyContent: 'space-between', children: [t(left), btn] })
  const scard = (key: string, title: string, color: string, rows: any[], max: number) => {
    const content = measure(rows, w)
    if (!dock || content <= max || folded.has(key)) return card(key, title, color, rows)
    const cmax = content - max
    const off = Math.max(0, Math.min(cardScroll[key] || 0, cmax))
    cardScroll[key] = off
    cardMax[key] = cmax
    const thumb = Math.max(1, Math.round((max * max) / content))
    const at = Math.round(((max - thumb) * off) / cmax)
    const rail: any[] = []
    for (let i = 0; i < max; i++) rail.push(Text({ color: i >= at && i < at + thumb ? color : C.dim, children: [i >= at && i < at + thumb ? '┃' : '│'] }))
    return Box({
      key,
      flexDirection: 'column',
      borderStyle: 'round',
      borderColor: color,
      paddingLeft: 1,
      children: [
        Box({ key: 'title-' + key, flexDirection: 'row', justifyContent: 'space-between', paddingRight: 1, children: [t([span(title, color, { bold: true }), span(`  ↕ ${off + 1}-${off + max}/${content}`, C.dim)], color), foldBtn(key)] }),
        Box({
          key: key + '-win',
          flexDirection: 'row',
          height: max,
          overflow: 'hidden',
          children: [
            Box({ key: key + '-clip', flexDirection: 'column', flexGrow: 1, overflow: 'hidden', children: [Box({ key: key + '-in', flexDirection: 'column', flexShrink: 0, marginTop: -off, children: rows })] }),
            Box({ key: key + '-rail', flexDirection: 'column', width: 1, children: rail }),
          ],
        }),
      ],
    })
  }
  // Cuerpo con scroll propio en el dock: la cabecera (y el pie, si hay) quedan fijos y la rueda o las
  // teclas de scroll mueven el resto (hook ui.scroll), con la barrita de posición a la derecha.
  const scrollFrame = (head: any[], body: any[], footBox: any, rows: number) => {
    const view = Math.max(3, rows - measure(head, cols) - measure(footBox, cols))
    const content = measure(body, cols)
    cardHits = []
    let y = measure(head, cols) - bodyOffset
    for (const item of body) {
      const hgt = measure(item, cols)
      const k = item?.props?.key
      if (k && cardMax[k] !== undefined) cardHits.push({ key: k, top: y, bottom: y + hgt })
      y += hgt
    }
    bodyWin = { top: measure(head, cols), bottom: measure(head, cols) + view }
    lastView = view
    lastContent = content
    bodyMax = Math.max(0, content - view)
    bodyOffset = Math.max(0, Math.min(bodyOffset, bodyMax))
    const rail: any[] = []
    if (bodyMax > 0) {
      const thumb = Math.max(1, Math.round((view * view) / content))
      const at = Math.round(((view - thumb) * bodyOffset) / bodyMax)
      for (let i = 0; i < view; i++) rail.push(Text({ color: i >= at && i < at + thumb ? C.purple : C.dim, children: [i >= at && i < at + thumb ? '┃' : '│'] }))
    }
    return Box({
      flexDirection: 'column',
      height: rows,
      children: [
        Box({ key: 'head', flexDirection: 'column', flexShrink: 0, children: head }),
        Box({
          key: 'body',
          flexDirection: 'row',
          flexGrow: 1,
          flexShrink: 1,
          minHeight: 0,
          overflow: 'hidden',
          children: [
            Box({ key: 'body-clip', flexDirection: 'column', flexGrow: 1, overflow: 'hidden', children: [Box({ key: 'body-in', flexDirection: 'column', flexShrink: 0, marginTop: -bodyOffset, children: body })] }),
            ...(rail.length ? [Box({ key: 'body-bar', flexDirection: 'column', width: 1, children: rail })] : []),
          ],
        }),
        ...(footBox ? [footBox] : []),
      ],
    })
  }
  const chip = (key: string, label: string, active: boolean, bg: string, onPress: () => void) =>
    Box({ key: 'box-' + key, paddingX: 1, backgroundColor: active ? bg : C.chipDim, children: [Button({ key, label, plain: true, dimColor: !active, onPress })] })

  const orqFlap = (id: string, label: string, on: boolean) =>
    Box({ key: 'flapbox-' + id, paddingX: 1, backgroundColor: on ? C.tabBg : undefined, children: [Button({ key: 'flap-' + id, label: on ? `◆ ${label}` : label, plain: true, dimColor: !on, onPress: () => setOrqView($, id !== 'nerv') })] })
  const flaps = orqOn
    ? [
        Box({ key: 'flaps', flexDirection: 'row', columnGap: 1, children: [orqFlap('nerv', 'NERV', !orqView), orqFlap('orq', 'ORQ', orqView)] }),
        t([span('─'.repeat(Math.max(0, cols)), C.dim)]),
      ]
    : []
  // Pestañas de adentro de ORQ, con el mismo look que las numeradas de NERV (1: MAGI 2: GIT…).
  const orqTabW = Math.floor((cols - 2) / 3)
  const orqTab = (id: 'flujo' | 'modelos' | 'olimpo', label: string, hotkey: string) =>
    Box({
      key: 'orqtabbox-' + id,
      width: orqTabW,
      justifyContent: 'center',
      backgroundColor: orqSub === id ? C.tabBg : undefined,
      children: [Button({ key: 'orqtab-' + id, label: clip(orqSub === id ? `◆ ${label}` : label, Math.max(1, orqTabW - 3)), hotkey, plain: true, dimColor: orqSub !== id, onPress: () => setOrqView($, true, id) })],
    })
  // `ind` es la posición del scroll ('↕ 12-40/60'), al final de la línea de abajo de las pestañas.
  const orqHead = (ind: string) => [
    ...flaps,
    Box({ key: 'orqtabs', flexDirection: 'row', columnGap: 1, children: [orqTab('flujo', 'FLUJO', '1'), orqTab('modelos', 'MODELOS', '2'), orqTab('olimpo', 'OLIMPO', '3')] }),
    ind ? Box({ key: 'orq-scroll', children: [t([span('─'.repeat(Math.max(0, cols - cellWidth(ind) - 1)) + ' ', C.dim), span(ind, C.muted)])] }) : t([span('─'.repeat(Math.max(0, cols)), C.dim)]),
  ]
  // ORQ en el dock scrollea como las pestañas de NERV: cabecera fija y el resto se mueve.
  const orqFrame = (body: any[]) => {
    const rows = e.props.scroll?.bodyRows || 0
    if (!dock) return Box({ flexDirection: 'column', children: [...orqHead(''), ...body] })
    const view = Math.max(3, rows - measure(orqHead(''), cols))
    const content = measure(body, cols)
    const max = Math.max(0, content - view)
    const off = Math.max(0, Math.min(bodyOffset, max))
    return scrollFrame(orqHead(max ? `↕ ${off + 1}-${off + view}/${content}` : ''), body, undefined, rows)
  }
  if (orqView) {
    // Cada vista de ORQ (y cada tipo abierto en MODELOS) arranca arriba de todo.
    const vista = `orq-${orqSub}-${orqSub === 'modelos' ? omTipo : ''}`
    if (vista !== bodyTab) {
      bodyTab = vista
      bodyOffset = 0
    }
  }
  if (orqView && orqSub === 'modelos') {
    g0nShown = -1
    return orqFrame([Box({ key: 'om', flexDirection: 'column', children: drawOrqModelos($, e, { t, span, card, chip, w }) })])
  }
  if (orqView && orqSub === 'olimpo') {
    g0nShown = -1
    return orqFrame([Box({ key: 'ol', flexDirection: 'column', children: drawOrqOlimpo($, e, { t, span, card, chip, w }) })])
  }
  if (orqView) {
    // El cartel de ORQ usa el reloj y el contador de cuadros del g0n: sólo hay uno de los dos a la vista.
    const banner: any[] = []
    g0nShown = -1
    if (Image && e.surface === 'terminal') {
      // En la Herdr app el cartel queda quieto en un cuadro: cambiar de imagen cada 70 ms hacía que
      // desapareciera un instante mientras la app cargaba la siguiente, y el flujo saltaba.
      const f = inHerdrApp ? 0 : g0nFrame()
      g0nShown = inHerdrApp ? -1 : f
      const source = imgSource($, `${$.plugin.root}/assets/orq/${themeId}/${String(f).padStart(2, '0')}.png`)
      // Mientras la imagen carga se reserva su lugar, así el flujo no se mueve cuando aparece.
      banner.push(
        source
          ? Box({ key: 'orq-banner', children: [Image({ key: 'orq-img', source, columns: Math.max(1, cols - 2), rows: 6, alt: ' ' })] })
          : Box({ key: 'orq-banner', height: 6, children: [t([' '])] }),
      )
    }
    const tones: Record<OrqTone, string> = { text: C.text, dim: C.dim, line: C.dim, pulse: C.lime, tail: C.violet, orq: C.purple, work: C.amber, ok: ORQ_GREEN, bad: C.red, gray: C.muted, hot: C.lime }
    const { rows, hits } = orqDraw(Math.max(1, cols - 1), orqVista(orqState, orqPropio, working), frame)
    // Corta la fila en tramos del mismo color, sin los espacios del final.
    const runs = (row: OrqCell[], from: number, to: number) => {
      const parts: any[] = []
      for (let i = from; i < to; ) {
        let j = i + 1
        while (j < to && row[j].tone === row[i].tone && row[j].bold === row[i].bold) j++
        parts.push(span(row.slice(i, j).map((c) => c.ch).join(''), tones[row[i].tone], { bold: row[i].bold }))
        i = j
      }
      return parts
    }
    const end = (row: OrqCell[]) => {
      let n = row.length
      while (n > 0 && row[n - 1].ch === ' ') n--
      return n
    }
    const flow = rows.map((row, y) => {
      const h = hits.find((x) => x.y === y)
      if (!h) return t(end(row) ? runs(row, 0, end(row)) : [' '])
      const press = () => void $.process.run(['orq', 'enfocar', h.nombre], { timeoutMs: 5000 }).catch(() => undefined)
      return Box({ key: 'orq-row-' + h.nombre, flexDirection: 'row', children: [t(runs(row, 0, h.x0)), Button({ key: 'orq-w-' + h.nombre, plain: true, onPress: press, children: runs(row, h.x0, h.x1) }), ...(end(row) > h.x1 ? [t(runs(row, h.x1, end(row)))] : [])] })
    })
    return orqFrame([...banner, t([' ']), Box({ key: 'orq-flow', flexDirection: 'column', children: flow })])
  }
  const out: any[] = [...flaps]
  const alert = battery()
  const ink = C.ink
  const magi = ['メルキオール', 'バルタザール', 'カスパー']
  const vote = (i: number) => {
    if (alert || (patternBlue && i === 2)) return { word: '否決', fg: blink() ? C.lime : C.purple, bg: C.chipDim, on: true }
    if (working && Math.floor(frame / 6) % 3 === i) return { word: '審議', fg: C.lime, bg: C.chipDim, on: true }
    if (working) return { word: '待機', fg: C.dim, bg: C.chipDim, on: false }
    return { word: '承認', fg: C.muted, bg: C.chipDim, on: false }
  }
  // En la Herdr app el cartel g0n ya está en la barra lateral (mod nerv-g0n): acá quedaría repetido.
  if (!g0nShownIn(tab) || inHerdrApp) g0nShown = -1
  else if (Image && e.surface === 'terminal') {
    const f = g0nFrame()
    g0nShown = f
    const source = imgSource($, `${$.plugin.root}/assets/g0n/${themeId}/${String(f).padStart(2, '0')}.png`)
    if (source) out.push(Box({ key: 'g0n', children: [Image({ key: 'g0n-img', source, columns: Math.max(1, cols - 2), rows: 6, alt: ' ' })] }))
  }
  out.push(
    Box({
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginRight: 2,
      children: [
        t([
          span(' NERV ', ink, { bold: true, backgroundColor: alert && blink() ? C.lime : C.purple }),
          ...(narrow ? [span(' MAGI ', C.dim), ...[0, 1, 2].map((i) => span(vote(i).on ? '◆' : '◇', vote(i).fg, { bold: vote(i).on }))] : [span(' ネルフ', C.orange, { bold: true }), span(' ⟋ MAGI', C.dim)]),
        ]),
        t([
          ...(compact && !narrow ? [0, 1, 2].map((i) => span(` ${'メバカ'[i]}·${vote(i).word} `, vote(i).fg, { bold: vote(i).on })) : []),
          ...(compact ? [span(' ', C.dim)] : []),
          working
            ? span(` ${SPIN[frame % 4]} OPERANDO `, ink, { bold: true, backgroundColor: C.lime })
            : span(' ◎ EN ESPERA ', C.muted, { backgroundColor: C.chip }),
        ]),
      ],
    }),
  )
  if (!compact)
  out.push(
    Box({
      flexDirection: 'row',
      columnGap: 1,
      children: magi.map((name, i) => {
        const v = vote(i)
        const cw = Math.floor((cols - 2) / 3)
        return Box({
          key: 'magi-' + i,
          width: cw,
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: v.bg,
          children: [t([span(name, v.on ? v.fg : C.muted, { bold: v.on })], v.fg), t([span(v.on ? `◆ ${v.word}` : v.word, v.fg, { bold: v.on })], v.fg)],
        })
      }),
    }),
  )
  const tabLabel = (x: (typeof TABS)[number]) => (tab === x.id ? `◆ ${x.label}` : x.label)
  const oneRow = TABS.reduce((n, x) => n + tabLabel(x).length + 4, 0) <= cols
  const perRow = compact && oneRow ? TABS.length : 3
  const cellW = perRow === TABS.length ? Math.max(...TABS.map((x) => tabLabel(x).length + 3)) + 1 : Math.floor((cols - (perRow - 1)) / perRow)
  const pickTab = (x: (typeof TABS)[number]) => {
    tab = x.id
    $.store.set('tab', tab).catch(() => undefined)
    if (x.id === 'hw') refreshHw($)
    if (x.id === 'live') void refreshLive($)
    if (x.id === 'forge') refreshForge($)
    if (x.id === 'nodd') refreshNodd($)
    if (x.id === 'edd') void refreshEdd($)
    if (x.id === 'cortex') refreshCortex($)
    if (x.id === 'yt') ytPoll($)
    if (x.id === 'models') void refreshModels($)
    $.ui.invalidate('ui.render')
  }
  const togglePin = () => {
    pinned = pinned === tab ? '' : tab
    void savePrefs($, { pinned: pinned || null })
    $.ui.invalidate('ui.render')
  }
  const tabButton = (x: (typeof TABS)[number]) =>
    Box({
      key: 'tabbox-' + x.id,
      width: cellW,
      justifyContent: 'center',
      backgroundColor: tab === x.id ? C.tabBg : undefined,
      children: [
        Button({
          key: 'tab-' + x.id,
          label: tabLabel(x),
          hotkey: x.hotkey,
          plain: true,
          dimColor: tab !== x.id,
          onPress: () => pickTab(x),
        }),
      ],
    })
  if (narrow)
    out.push(
      Box({
        key: 'tabrow-narrow',
        flexDirection: 'row',
        columnGap: 1,
        children: TABS.map((x) =>
          Box({
            key: 'tabbox-' + x.id,
            backgroundColor: tab === x.id ? C.tabBg : undefined,
            children: [Button({ key: 'tab-' + x.id, label: tab === x.id ? `◆ ${x.label}` : x.hotkey, ...(tab === x.id ? { hotkey: x.hotkey } : {}), plain: true, dimColor: tab !== x.id, onPress: () => pickTab(x) })],
          }),
        ),
      }),
    )
  const pinButton = Button({ key: 'tab-pin', label: pinned === tab ? '📌 fijada' : '📌 fijar', plain: true, dimColor: pinned !== tab, onPress: togglePin })
  const pinFits = !narrow && TABS.length % perRow !== 0
  if (!narrow)
    for (let i = 0; i < TABS.length; i += perRow) {
      const row = TABS.slice(i, i + perRow).map(tabButton)
      if (pinFits && i + perRow >= TABS.length) row.push(Box({ key: 'tabbox-pin', width: cellW, justifyContent: 'center', children: [pinButton] }))
      out.push(Box({ key: 'tabrow-' + i, flexDirection: 'row', columnGap: 1, marginTop: i === 0 && !compact ? 1 : 0, children: row }))
    }
  if (!narrow && !pinFits) out.push(Box({ key: 'tab-pinrow', flexDirection: 'row', justifyContent: 'flex-end', children: [pinButton] }))
  out.push(t([span('─'.repeat(Math.max(0, cols)), C.dim)]))
  const headN = out.length
  if (tab !== bodyTab) {
    bodyTab = tab
    bodyOffset = 0
  }

  if (tab === 'magi') {
    if (recap)
      out.push(
        card('recap', '⟲ ÚLTIMA MISIÓN', C.cyan, [
          t([span(`la sesión anterior se cortó ${ago(now() - recap.at)}`, C.muted)]),
          t([span('» ' + clip(recap.prompt, w * 2 - 2), C.text)], C.text, { wrap: 'wrap' }),
          Button({
            key: 'recap-ok',
            label: 'entendido',
            hotkey: 'x',
            plain: true,
            dimColor: true,
            onPress: () => {
              recap = undefined
              $.ui.invalidate('ui.render')
            },
          }),
        ]),
      )
    gauges = []
    const ctx = usage?.context?.percent
    const five = pct('five_hour')
    const seven = pct('seven_day')
    const gw = Math.max(6, w - 14)
    const gauge = (name: string, p: number | undefined) =>
      typeof p === 'number' && e.surface === 'terminal' && Raster
        ? (gauges.push({ key: 'gauge-' + name, p, w: gw, hue: heat(p) }),
          Box({ key: 'gbox-' + name, flexDirection: 'row', children: [t([span(name.padEnd(6), C.muted)]), Raster({ key: 'gauge-' + name, columns: gw, rows: 1, cells: gaugeCells(p, gw, heat(p)) }), t([span(` ${Math.round(p)}%`.padStart(5), C.text)])] }))
        : t([span(name.padEnd(6), C.muted), span('┈'.repeat(gw), C.dim), span(typeof p === 'number' ? ` ${Math.round(p)}%`.padStart(5) : '   –', C.text)])
    const acctRows: any[] = []
    if (acctNow()) {
      const pendAcct = pendingRelaunch?.kind === 'account' ? pendingRelaunch.acctId : undefined
      acctRows.push(
        kvBtn(
          [span('CUENTA ', C.muted), span(clip(acctName(pendAcct || acctNow()), w - (pendAcct ? 28 : 18)), pendAcct ? C.amber : C.text, { bold: true }), ...(pendAcct ? [span(' pendiente', C.amber)] : [])],
          pendAcct
            ? Button({ key: 'acct-cancel-pend', label: '✕ cancelar', plain: true, onPress: () => cancelPendingRelaunch($) })
            : Button({ key: 'acct-menu', label: acctMenu ? '▴' : 'cambiar ▾', plain: true, dimColor: !acctMenu, onPress: () => acctToggle($) }),
        ),
      )
      if (acctMenu)
        for (const a of acctOptions(acctNow(), mdl.ids))
          acctRows.push(Box({ key: 'acct-' + a.id, flexDirection: 'row', children: [t([span('  → ', C.dim)]), Button({ key: 'acct-go-' + a.id, label: `${acctName(a.id)} · ${a.tag}`, plain: true, onPress: () => void switchAccount($, a.id) })] }))
      if (acctNote) acctRows.push(t([span('  ' + acctNote, C.amber)], C.amber, { wrap: 'wrap' }))
    }
    const pilotPend = pendingRelaunch?.kind === 'model' ? pendingRelaunch.label : mdlPending ? shortModel(mdlPending) : ''
    const syncRows = [
      ...acctRows,
      t([
        span('PILOT ', C.muted),
        span(clip(pilotPend || model || '?', w - (pilotPend ? 17 : 6)), pilotPend ? C.amber : C.text, { bold: true }),
        ...(pilotPend ? [span(' pendiente', C.amber)] : []),
      ]),
      gauge('SYNC', ctx),
      gauge('5H', five),
      gauge('7D', seven),
    ]
    if (typeof usage?.cost?.usd === 'number') syncRows.push(t([span('COSTO ', C.muted), span(`US$ ${usage.cost.usd.toFixed(2)}`, C.text)]))
    if (alert) {
      const rem = remaining()
      syncRows.push(t([span(blink() ? '▲ ACTIVE TIME REMAINING' : '△ ACTIVE TIME REMAINING', C.red, { bold: true })]))
      syncRows.push(t([span(rem ? `  ~${mmss(rem)} al ritmo actual` : '  cable umbilical cortado', C.pink)]))
    }
    out.push(card('sync', alert ? '⚠ BATERÍA INTERNA' : account ? `⬢ SINCRONIZACIÓN · ${account}` : '⬢ SINCRONIZACIÓN', alert ? (blink() ? C.lime : C.purple) : C.purple, syncRows))

    const act: any[] = []
    if (activity) act.push(t([span('▶ ', C.lime), span(activity.tool + ' ', C.lime, { bold: true }), span(clip(activity.label, w - activity.tool.length - 10), C.text), span(' ' + mmss(now() - activity.start), C.muted)]))
    else if (working) act.push(t([span(`${SPIN[frame % 4]} pensando `, C.purple), span(mmss(now() - turnStart), C.muted)]))
    else act.push(t([span('◎ esperando tu próxima orden', C.muted)]))
    if (working && lastProgress && now() - lastProgress > 300000) act.push(t([span(`⏸ sin avance hace ${mmss(now() - lastProgress)}`, C.amber)]))
    if (unverified.size) {
      act.push(t([span(`⚠ ${unverified.size} archivo${unverified.size > 1 ? 's' : ''} sin verificar`, C.amber, { bold: true })]))
      for (const f of [...unverified].slice(-3)) act.push(t([span('  · ' + clip(base(f), w - 4), C.muted)]))
    } else act.push(t([span('✔ cambios verificados', C.lime)]))
    if (patternBlue) {
      act.push(t([span(blink() ? '◆ PATTERN BLUE' : '◇ PATTERN BLUE', C.orange, { bold: true }), span(` · ${patternBlue.count}× ${patternBlue.tool}`, C.orange)]))
      act.push(t([span('  ' + clip(patternBlue.text, w - 2), C.muted)]))
    }
    out.push(card('act', '▶ ACTIVIDAD', patternBlue ? C.orange : C.violet, act))

    const live = [...tasks.values()].filter((a) => !a.end || now() - a.end < 600000).slice(-6)
    if (live.length) {
      const running = live.filter((a) => !a.end).length
      out.push(
        card(
          'tasks',
          `◌ TAREAS · ${running} corriendo`,
          C.purple,
          live.map((a) => {
            const [g, col] = !a.end ? [SPIN[frame % 4], C.purple] : a.status === 'completed' || !a.status ? ['✔', C.lime] : a.status === 'killed' ? ['■', C.muted] : ['✖', C.red]
            return t([span(g + ' ', col), span(a.kind === 'agent' ? '⬡ ' : '$ ', C.dim), span(clip(a.desc, w - 12), a.end ? C.muted : C.text), span(' ' + mmss((a.end || now()) - a.start), C.dim)])
          }),
        ),
      )
    }


    if (sessionTasks.length) {
      const open = (x: { status: string }) => x.status !== 'completed'
      const stuck = (x: { blockedBy: string[] }) => x.blockedBy.some((id) => sessionTasks.some((y) => y.id === id && open(y)))
      const doing = sessionTasks.filter((x) => x.status === 'in_progress')
      const waiting = sessionTasks.filter((x) => x.status === 'pending' && stuck(x))
      const next = sessionTasks.filter((x) => x.status === 'pending' && !stuck(x))
      const done = sessionTasks.filter((x) => !open(x))
      const row = (x: { id: string; subject: string }, mark: string, mc: string, tc: string, tail = '') =>
        t([span(x.id.padStart(2) + ' ', C.dim), span(mark + ' ', mc), span(clip(x.subject, Math.max(8, w - 6 - tail.length)), tc), ...(tail ? [span(tail, C.dim)] : [])])
      const head = (label: string, n: number) => t([span('─ ' + label + ' ', C.dim), span(String(n), C.muted)])
      const rows: any[] = doing.map((x) => row(x, '▶', C.orange, C.text, ''))
      if (next.length) rows.push(head('pendientes', next.length), ...next.map((x) => row(x, '□', C.muted, C.text)))
      if (waiting.length) rows.push(head('bloqueadas', waiting.length), ...waiting.map((x) => row(x, '⊘', C.dim, C.muted, ' ← ' + x.blockedBy.filter((id) => sessionTasks.some((y) => y.id === id && open(y))).map((id) => '#' + id).join(' '))))
      if (done.length) rows.push(t([span('✓ ', C.lime), span(`${done.length} hecha${done.length > 1 ? 's' : ''}`, C.muted), ...(done.length ? [span(' · última: ' + clip(done.at(-1)!.subject, Math.max(6, w - 22)), C.dim)] : [])]))
      const bar = Math.max(3, Math.min(8, w - 36))
      const k = Math.round((done.length / sessionTasks.length) * bar)
      out.push(scard('session-tasks', `▣ TAREAS ${done.length}/${sessionTasks.length} ${'■'.repeat(k)}${'·'.repeat(bar - k)}`, doing.length ? C.orange : C.violet, rows, 12))
    }
    if (health.when) out.push(t([span(health.ok ? '♥ ' : '✖ ', health.ok ? C.lime : C.red), span(clip(health.text, w - 10), health.ok ? C.muted : C.red), span(' ' + health.when, C.dim)]))
    out.push(
      Box({
        flexDirection: 'row',
        columnGap: 2,
        children: [
          Button({
            key: 'refresh',
            label: '↻ refrescar',
            hotkey: 'r',
            plain: true,
            dimColor: true,
            onPress: async () => {
              await refreshPRs($)
              await refreshLocal($)
              $.ui.invalidate('ui.render')
            },
          }),
          Button({
            key: 'quiet',
            label: '◌ silenciar',
            hotkey: 'q',
            plain: true,
            dimColor: true,
            onPress: async () => {
              quiet = true
              await $.store.set('quiet', true).catch(() => undefined)
              await savePrefs($, { quiet: true })
              await $.ui.close({ id: PANE }).catch(() => undefined)
              paneOpen = false
            },
          }),
        ],
      }),
    )
    out.push(
      Box({
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: [
          t([span('◈ UNIDAD', C.muted, { bold: true })]),
          ...THEME_IDS.map((id) => chip('theme-' + id, THEMES[id].label, themeId === id, THEMES[id].tabBg, () => void setTheme($, id))),
        ],
      }),
    )
  }

  if (tab === 'git') {
    const g = gitInfo
    const gi: any[] = []
    if (!g.ok && !ws) gi.push(t([span('no es un repo de git · leyendo tus proyectos…', C.muted)]))
    else if (!g.ok && ws)
      for (const rp of ws.repos)
        gi.push(
          t([
            span('⎇ ', C.purple),
            span(clip(rp.name, Math.max(8, w - 26)), C.text, { bold: true }),
            span(' ' + clip(rp.branch, 10), C.dim),
            span(rp.dirty ? `  ● ${rp.dirty}` : '  ✔', rp.dirty ? C.orange : C.lime),
            span(' ' + ago(now() - rp.ct * 1000).replace('hace ', ''), C.dim),
          ]),
        )
    else {
      gi.push(t([span('⎇ ', C.purple), span(clip(branch || '?', w - 20), C.text, { bold: true }), span(g.upstream ? `  → ${clip(g.upstream, 14)}` : '  sin upstream', C.dim)]))
      gi.push(
        t([
          span(`▲ ${g.ahead} `, g.ahead ? C.lime : C.dim),
          span(`▼ ${g.behind} `, g.behind ? C.amber : C.dim),
          span(g.dirty ? `  ● ${g.dirty} cambio${g.dirty > 1 ? 's' : ''} sin commitear` : '  ✔ limpio', g.dirty ? C.orange : C.lime),
        ]),
      )
    }
    out.push(card('git-branch', g.ok ? '⎇ RAMA' : '⎇ PROYECTOS', C.purple, gi))
    const act: any[] = []
    if (e.surface === 'terminal' && Raster && Object.keys(commitDays).length) {
      const weeks = Math.max(4, Math.floor((w + 1) / 2))
      const st = commitStats(weeks)
      act.push(t([span('▤ ', C.purple), span(`${st.total} commits`, C.text, { bold: true }), span(` · ${weeks} sem`, C.dim), span(st.streak ? `  ▲ racha ${st.streak} d` : '', C.orange), span(`  hoy ${st.today}`, st.today ? C.lime : C.dim)]))
      act.push(Raster({ key: 'heat', columns: weeks * 2 - 1, rows: 7, cells: heatCells(weeks * 2 - 1, weeks) }))
      act.push(t([span('frío ', C.dim), ...[0, 1, 2, 5, 8, 12].map((n) => span('■', '#' + heatColor(n).toString(16).padStart(6, '0'))), span(' caliente', C.dim)]))
    }
    if (!act.length) act.push(t([span('sin commits en las últimas semanas', C.muted)]))
    out.push(card('git-heat', '▤ COMMITS', C.violet, act))
    if (!g.ok && ws?.recent.length)
      out.push(
        scard(
          'git-log',
          '◷ ÚLTIMOS COMMITS',
          C.purple,
          ws.recent.map((c: any) => t([span(clip(c.repo, 14) + ' ', C.orange), span(clip(c.s || '', w - 24), C.text), span(' ' + ago(now() - c.ct * 1000).replace('hace ', ''), C.dim)])),
          6,
        ),
      )
    if (g.recent.length)
      out.push(
        scard(
          'git-log',
          '◷ ÚLTIMOS COMMITS',
          C.purple,
          g.recent.map((c: string[]) => t([span(c[0] + ' ', C.orange), span(clip(c[1] || '', w - 20), C.text), span(' ' + (c[2] || '').replace(/ ago$/, ''), C.dim)])),
          6,
        ),
      )
    const prRows: any[] = []
    if (prError) prRows.push(t([span(prError, C.muted)]))
    else if (!prs) prRows.push(t([span('consultando…', C.muted)]))
    else if (!prs.length) prRows.push(t([span('ninguna abierta', C.muted)]))
    else
      for (const p of prs) {
        const checks = p.statusCheckRollup || []
        const failed = checks.some((c: any) => ['FAILURE', 'ERROR', 'CANCELLED', 'TIMED_OUT'].includes(c.conclusion || c.state))
        const pending = checks.some((c: any) => ['PENDING', 'QUEUED', 'IN_PROGRESS', 'EXPECTED'].includes(c.status || c.state))
        const cic = !checks.length ? ['·', C.dim] : failed ? ['✖', C.red] : pending ? ['◌', C.amber] : ['●', C.lime]
        const rv = p.reviewDecision === 'APPROVED' ? ['✔', C.lime] : p.reviewDecision === 'CHANGES_REQUESTED' ? ['✎', C.red] : p.isDraft ? ['◇', C.dim] : ['◌', C.amber]
        const who = p.author?.login && p.author.login !== ghMe ? ` @${p.author.login}` : ''
        prRows.push(
          Box({
            key: 'prr-' + (p.repo || '') + p.number,
            flexDirection: 'row',
            children: [t([span(rv[0] + ' ', rv[1]), span(cic[0] + ' ', cic[1])]), Link({ key: 'pr-' + (p.repo || '') + p.number, href: p.url, label: clip(`${p.repo ? p.repo + ' ' : ''}#${p.number} ${p.title}${who}`, w - 5) })],
          }),
        )
      }
    const counts = prs?.length ? ` · ${prs.length} abiertas` : ''
    out.push(scard('prs', `⎇ ${prsWide ? 'TUS PRs' : 'PRs'}${counts}${!prsWide && branch ? ' · ' + clip(branch, w - 24) : ''}`, C.violet, prRows, 8))
  }

  if (tab === 'forge') drawForge($, e, out, { t, span, card, scard, chip, w, cols })
  if (tab === 'edd') drawEdd($, e, out, { t, span, card, scard, chip, w })
  if (tab === 'models') drawModels($, e, out, { t, span, card, chip, w })
  if (tab === 'side') drawSide($, e, out, { t, span, card, scard, chip, w, dock })

  if (tab === 'yt') {
    const n = yt.now
    const cur = n ? yt.queue[n.idx] : undefined
    const wrap2 = (txt: string, n2: number) => {
      if (ytCells(txt) <= n2) return [txt]
      const head = ytClip(txt, n2 + 1).slice(0, -1)
      let cut = head.lastIndexOf(' ')
      if (cut < head.length * 0.5) cut = head.length
      return [txt.slice(0, cut).trimEnd(), ytClip(txt.slice(cut).trim(), n2)]
    }
    // Fila de un texto y, a la derecha, algo que no se achica ni se parte: lo que cede es el texto.
    const ytRow = (key: string, left: any, right: any[]) =>
      Box({ key, flexDirection: 'row', justifyContent: 'space-between', children: [Box({ key: key + '-l', flexShrink: 1, overflow: 'hidden', children: [left] }), Box({ key: key + '-r', flexDirection: 'row', flexShrink: 0, marginLeft: 1, children: right })] })
    const nowRows: any[] = []
    if (n) {
      if (cur?.id) void ytThumbFor($, cur.id)
      const thumbSrc = Image && cur?.id && ytThumb[cur.id] === 'ok' && w >= 20 ? imgSource($, ytThumbPath(cur.id)) : undefined
      const tw = w - 2
      // La imagen del video va sola, a todo el ancho de la tarjeta (16:9 con celdas de 1:2).
      if (thumbSrc) {
        const cols = Math.max(1, w - 2)
        nowRows.push(Box({ key: 'yt-thumb-box', marginBottom: 1, children: [Image({ key: 'yt-thumb-' + cur!.id, source: thumbSrc, columns: cols, rows: Math.max(4, Math.round((cols * 9) / 32)), alt: '♪' })] }))
      }
      const info: any[] = wrap2(cur?.title || n.title || 'cargando…', tw).map((line) => t([span(line, C.text, { bold: true })]))
      if (cur?.ch) info.push(t([span(ytClip(cur.ch, tw), C.muted)]))
      nowRows.push(Box({ key: 'yt-head', flexDirection: 'column', children: info }))
      if (n.dur) {
        const bw = Math.max(6, w - 3)
        const f = Math.max(0, Math.min(bw, Math.round(((n.pos || 0) / n.dur) * bw)))
        const hue = n.pause ? C.amber : C.lime
        nowRows.push(t([span('━'.repeat(f), hue), span('●', hue), span('┈'.repeat(bw - f), C.dim)]))
        nowRows.push(kv([span(clockOf(n.pos || 0), C.muted)], [span(clockOf(n.dur), C.dim)]))
      } else nowRows.push(t([span('◌ cargando el audio…', C.amber)]))
      nowRows.push(
        Box({
          key: 'yt-ctl',
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          children: [
            Box({
              key: 'yt-transport',
              flexDirection: 'row',
              children: [
                chip('yt-prev', YT_ICON.prev, true, C.tabBg, () => void ytCtl($, ['playlist-prev'])),
                chip('yt-pause', n.pause ? '▶' : YT_ICON.pause, true, n.pause ? C.amber : C.tabBg, () => void ytCtl($, ['cycle', 'pause'])),
                chip('yt-next', YT_ICON.next, true, C.tabBg, () => void ytCtl($, ['playlist-next'])),
                chip('yt-stop', '■', true, C.tabBg, () => void ytCtl($, ['quit'])),
                chip('yt-video', 'video', ytVideo, C.tabBg, () => void ytVideoToggle($)),
              ],
            }),
            Box({
              key: 'yt-vol',
              flexDirection: 'row',
              children: [
                chip('yt-voldown', '−', true, C.tabBg, () => void ytCtl($, ['add', 'ao-volume', -5])),
                Box({
                  key: 'yt-vol-box',
                  width: 6,
                  paddingLeft: 1,
                  children: [
                    Input({
                      key: 'yt-vol-in-' + ytVolKey,
                      placeholder: '0-100',
                      value: ytVolDraft ?? String(Math.round(n.vol ?? 0)),
                      submitLabel: 'ok',
                      onInput: (v: string) => (ytVolDraft = v),
                      onSubmit: (v: string) => {
                        ytVolDraft = undefined
                        ytVolKey++
                        const num = Number(String(v).replace(/[^\d.]/g, ''))
                        if (String(v).trim() && Number.isFinite(num)) {
                          const target = Math.max(0, Math.min(100, Math.round(num)))
                          if (yt.now) yt.now.vol = target
                          void ytCtl($, ['set_property', 'ao-volume', target])
                        } else $.ui.invalidate('ui.render')
                      },
                    }),
                  ],
                }),
                t([span('% ', C.muted)]),
                chip('yt-volup', '+', true, C.tabBg, () => void ytCtl($, ['add', 'ao-volume', 5])),
              ],
            }),
          ],
        }),
      )
      if (ytNote) nowRows.push(t([span('◌ ' + ytNote, C.amber)]))
      else if (n.idx + 1 < yt.queue.length) {
        const label = w < 38 ? '✕ limpiar' : '✕ limpiar cola'
        nowRows.push(ytRow('yt-next-row', t([span('↳ ', C.dim), span(ytClip(yt.queue[n.idx + 1].title, w - label.length - 5), C.dim)]), [chip('yt-clear', label, false, C.tabBg, () => void ytClear($))]))
      }
    } else nowRows.push(t([span('nada sonando · buscá algo abajo', C.muted)]))
    out.push(card('yt-now', n ? (n.pause ? '♪ EN PAUSA' : '♪ SONANDO') : '♪ YOUTUBE', n ? (n.pause ? C.amber : C.lime) : C.purple, nowRows))
    if (n && yt.queue.length > 1)
      out.push(
        scard(
          'yt-queue',
          `≡ COLA · ${n.idx + 1}/${yt.queue.length}`,
          n.pause ? C.amber : C.lime,
          yt.queue.map((q, k) => {
            const on = k === n.idx
            const dur = on && q.d ? clockOf(q.d) : ''
            // 3 del número, 1 de separación y lo de la derecha: la duración o el chip de la ✕ (3).
            const room = w - 4 - (on ? dur.length : 3)
            return ytRow(
              'yq-' + k,
              Button({ key: 'yq-go-' + k, label: `${(on ? '▶' : String(k + 1)).padStart(2)} ${ytClip(q.title, Math.max(8, room))}`, plain: true, dimColor: k < n.idx, onPress: () => void ytCtl($, ['playlist-play-index', k]) }),
              [on ? t([span(dur, C.lime)]) : chip('yq-rm-' + k, '✕', false, C.tabBg, () => void ytCtl($, ['playlist-remove', k]))],
            )
          }),
          8,
        ),
      )
    const recentChips = ytRecent.filter((q) => q !== yt.query).slice(0, 3)
    out.push(
      card('yt-search', '⌕ BUSCAR', C.violet, [
        Box({
          key: 'yt-q-row',
          flexDirection: 'row',
          alignItems: 'center',
          children: [
            Box({
              key: 'yt-q-field',
              flexGrow: 1,
              borderStyle: 'round',
              borderColor: C.violet,
              paddingX: 1,
              flexDirection: 'row',
              children: [
                t([span('⌕ ', C.violet, { bold: true })]),
                Input({
                  key: 'yt-q',
                  placeholder: 'clickeá y escribí…',
                  value: ytDraft,
                  submitLabel: 'Enter',
                  onInput: (v: string) => (ytDraft = v),
                  onSubmit: (v: string) => {
                    const q = v.trim()
                    if (q) void ytSearch($, q)
                  },
                }),
              ],
            }),
            Box({
              key: 'box-yt-go',
              marginLeft: 1,
              paddingX: 1,
              backgroundColor: C.violet,
              children: [
                Button({
                  key: 'yt-go',
                  label: 'BUSCAR',
                  plain: true,
                  dimColor: false,
                  onPress: () => {
                    const q = ytDraft.trim()
                    if (q) void ytSearch($, q)
                    else $.ui.toast('escribí un tema, artista o playlist en el campo')
                  },
                }),
              ],
            }),
          ],
        }),
        t([span('o elegí un atajo:', C.dim)]),
        Box({
          key: 'yt-chips',
          flexDirection: 'row',
          flexWrap: 'wrap',
          columnGap: 1,
          children: [
            chip('yt-fav', YT_ICON.heart + ' me gusta', yt.query === 'me gusta', C.tabBg, () => void ytLoad($, ':ytfav', 'me gusta')),
            chip('yt-rec', '★ para vos', yt.query === 'para vos', C.tabBg, () => void ytLoad($, ':ytrec', 'para vos')),
            ...recentChips.map((q, i) => chip('yt-rq-' + i, ytClip(q, 14), false, C.tabBg, () => ((ytDraft = q), void ytSearch($, q)))),
            chip('yt-tui', '⧉ abrir yt', false, C.tabBg, () => void $.process.run(['setsid', '-f', 'uwsm-app', '--', 'ghostty', '--title=yt', '-e', `${home}/.local/bin/yt`, ...(yt.query ? [yt.query] : [])], { timeoutMs: 5000 }).catch(() => undefined)),
          ],
        }),
      ]),
    )
    const resRows: any[] = yt.busy ? [t([span(`◌ buscando «${clip(yt.query, w - 16)}»…`, C.amber)])] : yt.err ? [t([span('✖ ' + yt.err, C.red)])] : []
    yt.results.forEach((r, i) => {
      const playing = !!cur && cur.id === r.id
      const dur = r.d ? clockOf(r.d) + ' ' : ''
      // 3 del número, 1 de separación, la duración y el chip del + (3).
      resRows.push(
        ytRow('yt-r-' + r.id, Button({ key: 'yt-play-' + r.id, label: `${(playing ? '▶' : String(i + 1)).padStart(2)} ${ytClip(r.title, Math.max(8, w - 7 - dur.length))}`, plain: true, dimColor: false, onPress: () => void ytPlay($, i) }), [
          t([span(dur, playing ? C.lime : C.dim)]),
          chip('yt-add-' + r.id, '+', false, C.tabBg, () => void ytInsert($, r, false)),
        ]),
      )
    })
    if (yt.results.length || yt.busy || yt.err) out.push(scard('yt-results', yt.query ? `≡ ${clip(yt.query.toUpperCase(), w - 10)}` : '≡ RESULTADOS', C.violet, resRows, 10))
  }

  if (tab === 'cortex') {
    const s = cortex.stats
    const tally = cxTally(cxLog.events)
    const both = cxLog.events.some((ev) => ev.ws === 'wibond')
    const num = (n: number, color: string, pad: number) => span(String(n).padStart(pad), n ? color : C.dim, n ? { bold: true } : {})
    const row = (label: string, k: 'brought' | 'reads' | 'saves' | 'nudges', color: string) =>
      t([span(label.padEnd(14), C.muted), num(tally.personal[k], color, 9), ...(both ? [num(tally.wibond[k], C.cyan, 8)] : [])])
    const ICON: Record<string, [string, string]> = { context: ['◉', C.purple], hint: ['◈', C.cyan], nudge: ['⚑', C.amber], memoria_save: ['✚', C.lime], memoria_update: ['✎', C.lime] }
    const lastRows = cxLog.events.slice(-6).reverse().map((ev) => {
      const [g, gc] = ICON[ev.kind === 'tool' ? ev.tool : ev.kind] || (CX_READS.has(ev.tool) ? ['⌕', C.violet] : ['·', C.dim])
      const ids = ev.ids.slice(0, 2).map((id) => `#${id}`).join(' ') + (ev.ids.length > 2 ? ` +${ev.ids.length - 2}` : '')
      const what = ev.kind === 'nudge' ? 'pidió guardar lo aprendido' : ev.titles[0] || (ev.kind === 'tool' ? ev.tool.replace(/^memoria_/, '') : ev.kind)
      const head = `${ev.ts.slice(11, 16)} `
      const tag = ev.ws === 'wibond' ? 'wb ' : ''
      const room = Math.max(6, w - head.length - tag.length - 2 - (ids ? ids.length + 1 : 0))
      return t([span(head, C.dim), span(tag, C.cyan), span(g + ' ', gc, { bold: true }), span(ids ? ids + ' ' : '', C.orange), span(clip(what, room), C.text)])
    })
    const activity = card('cx-activity', '◎ ACTIVIDAD · HOY', C.cyan, [
      ...(cxLog.missing
        ? [t([span('sin registro de cortex-recall todavía', C.dim)])]
        : !cxLog.events.length
          ? [t([span('sin actividad hoy · esperando al hook', C.dim)])]
          : [
              t([span(''.padEnd(14), C.dim), span('PERSONAL'.padStart(9), C.purple, { bold: true }), ...(both ? [span('WIBOND'.padStart(8), C.cyan, { bold: true })] : [])]),
              row('TRAÍDAS', 'brought', C.lime),
              row('CONSULTAS', 'reads', C.text),
              row('GUARDADAS', 'saves', C.lime),
              row('RECORDATORIOS', 'nudges', C.amber),
              t([span('─ LO ÚLTIMO ' + '─'.repeat(Math.max(0, w - 12)), C.dim)]),
              ...lastRows,
            ]),
    ])
    if (!s) out.push(card('cx-main', '◉ CORTEX', C.purple, [t([span(cortex.err ? '✖ ' + cortex.err : 'leyendo Cortex…', cortex.err ? C.red : C.muted)])]), activity)
    else {
      out.push(
        card('cx-main', '◉ CORTEX · MEMORIA', C.purple, [
          kv([span('MEMORIAS ', C.muted), span(String(s.total_memories), C.text, { bold: true })], [span(`${s.total_projects} proyectos`, C.muted)]),
          kv([span('SESIONES ', C.muted), span(String(s.total_sessions), C.text)], [span(s.active_sessions ? `● ${s.active_sessions} activas` : '○ ninguna activa', s.active_sessions ? C.lime : C.dim)]),
          kv([span('7 DÍAS ', C.muted), span(`+${s.last_7_days}`, C.lime, { bold: true })], [span('30 DÍAS ', C.muted), span(`+${s.last_30_days}`, C.text)]),
          kv([span('RACHA ', C.muted), span(`${s.current_streak} días`, C.orange, { bold: true })], [span(`${s.active_days} días activos`, C.dim)]),
          ...(cortex.err ? [t([span('✖ ' + cortex.err, C.red)])] : []),
        ]),
        activity,
      )
      const bugs = s.bug_fix_count ?? 0
      const decisions = s.decisions_count ?? 0
      const hours = (bugs * 30) / 60
      const tokens = bugs * 2000 + decisions * 500 + Math.max(0, (s.total_memories ?? 0) - bugs - decisions) * 200
      const usd = hours * 30 + (tokens / 1_000_000) * 3
      const ars = usd * blue.ars
      const fmt = (n: number) => Math.round(n).toLocaleString('es-AR')
      const short = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace('.', ',')}M` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.round(n)))
      out.push(
        card('cx-savings', '◆ AHORRO', C.lime, [
          kv([span('USD ', C.muted), span(fmt(usd), C.lime, { bold: true })], [span('ARS ', C.muted), span(short(ars), C.lime, { bold: true })]),
          kv([span('DEBUG ', C.muted), span(`${fmt(hours)} h`, C.text)], [span(`${bugs} bugs × 30 min`, C.dim)]),
          kv([span('TOKENS ', C.muted), span(short(tokens), C.text)], [span(`USD ${((tokens / 1_000_000) * 3).toFixed(2).replace('.', ',')}`, C.dim)]),
          t([span(blue.live ? `blue hoy $${fmt(blue.ars)}` : `blue de referencia $${fmt(blue.ars)}`, C.dim), span(' · USD 30/h · USD 3/MTok', C.dim)]),
        ]),
      )
      const hue: Record<string, string> = { bug_fix: C.red, discovery: C.cyan, config: C.violet, architecture: C.purple, decision: C.orange, lesson: C.amber, pattern: C.lime, preference: C.pink }
      const bars = (rows: { name: string; count: number }[], color: (r: any) => string, mark: (r: any) => boolean, lw: number) => {
        const top = Math.max(1, ...rows.map((r) => r.count))
        const bw = Math.max(4, w - lw - 7)
        return rows.map((r) => {
          const f = Math.max(1, Math.min(bw, Math.round((r.count / top) * bw)))
          return t([span(clip(r.name, lw).padEnd(lw) + ' ', mark(r) ? C.lime : C.muted, mark(r) ? { bold: true } : {}), span('━'.repeat(f), color(r)), span('┈'.repeat(bw - f), C.dim), span(` ${r.count}`.padStart(5), C.text)])
        })
      }
      const types = (s.by_type || []).map((x: any) => ({ name: CORTEX_TYPES[x.type] || x.type, type: x.type, count: x.count }))
      if (types.length) out.push(card('cx-types', '▤ POR TIPO', C.violet, bars(types, (r) => hue[r.type] || C.muted, () => false, 12)))
      const projs = (s.by_project || []).slice(0, 8)
      if (projs.length) out.push(card('cx-projects', '◈ PROYECTOS', C.violet, bars(projs, () => C.purple, (r) => r.name === project, 14)))
      const recent = cortex.recent || []
      if (recent.length)
        out.push(
          card(
            'cx-recent',
            '▸ RECIENTES',
            C.violet,
            recent.map((m: any) => {
              const when = Date.parse(String(m.updated_at || m.created_at || '').replace(' ', 'T') + 'Z')
              const tail = Number.isFinite(when) ? ' ' + ago(now() - when).replace('hace ', '') : ''
              return t([span('● ', hue[m.type] || C.muted), span(clip(String(m.title || ''), Math.max(8, w - 4 - tail.length)), C.text), span(tail, C.dim)])
            }),
          ),
        )
    }
  }

  if (tab === 'nodd') {
    if (!nodd) out.push(card('nodd-main', '◆ NODD', C.purple, [t([span('sin estado: cargá el mod nodd (CLAUDE_CODE_PLUGIN_DIRS)', C.muted)])]))
    else {
      const on = !!nodd.enabled
      out.push(
        card('nodd-main', '◆ NODD', on ? C.lime : C.purple, [
          Box({
            flexDirection: 'row',
            children: [
              chip('nodd-on', on ? '● PRENDIDO' : 'prender', on, C.tabBg, () => void noddCmd($, 'on')),
              t([span(' ', C.dim)]),
              chip('nodd-off', !on ? '○ APAGADO' : 'apagar', !on, C.tabBg, () => void noddCmd($, 'off')),
            ],
          }),
          t([span(on ? 'frena las tool calls que rompen el protocolo ODD' : 'apagado: no frena nada en ninguna sesión', C.dim)]),
        ]),
      )
      const rows: any[] = []
      for (const g of nodd.gates || []) {
        const live = g.enabledInClaudeCode ?? g.enforcedInClaudeCode
        const state = !live ? ['sólo en pi', C.muted] : !g.enabled ? ['apagado', C.dim] : on ? ['aplica', C.lime] : ['en espera', C.muted]
        rows.push(
          Box({
            key: 'ngrow-' + g.id,
            flexDirection: 'row',
            children: [
              chip('ngate-' + g.id, g.enabled ? '◉ ON ' : '○ OFF', !!g.enabled, C.tabBg, () => void noddCmd($, `gate ${g.id} ${g.enabled ? 'off' : 'on'}`)),
              t([span(' ' + g.id, g.enabled ? C.text : C.muted, { bold: true }), span(' · ' + state[0], state[1])]),
            ],
          }),
        )
        rows.push(t([span('  ' + clip(GATE_INFO[g.id] || '', w - 6), C.dim)]))
      }
      out.push(scard('nodd-gates', '⛨ GATES · click prende/apaga', C.violet, rows, 12))
      const d = nodd.declaration
      out.push(
        card('nodd-decl', '✎ DECLARACIÓN', C.purple, [
          d ? t([span(clip(d.slug || '?', w - 22), C.text, { bold: true }), span(` · ${d.intent || '?'} · ${d.route || '?'}`, C.dim)]) : t([span('sin declarar en esta sesión', C.muted)]),
        ]),
      )
      const r = nodd.lastRefusal
      const c = nodd.counters || {}
      out.push(
        card('nodd-last', '✖ ÚLTIMO RECHAZO', r ? C.red : C.purple, [
          r ? t([span(r.gate + ' ', C.red, { bold: true }), span(clip(String(r.reason || '').replace(/^nodd\/\w+: /, ''), w - 14), C.text)]) : t([span('ninguno', C.muted)]),
          t([span(`${c.toolCalls || 0} calls · ${c.filesWritten || 0} escritos · ${c.refusals || 0} rechazos · ${c.delegations || 0} delegaciones`, C.dim)]),
        ]),
      )
    }
  }

  if (tab === 'hw') {
    if (!hw) out.push(t([span('leyendo sensores…', C.muted)]))
    else {
      const bw = w
      const m: any[] = []
      if (hw.gpu) {
        m.push(kv([span('🎮 ', C.text), span(hw.gpu.name, C.text)], [span(`${hw.gpu.util}%`, heat(hw.gpu.util)), span(` · ${hw.gpu.temp}°`, C.muted)]))
        m.push(t([span(dots(hw.gpu.util, bw), C.purple)]))
        const vp = (hw.gpu.vram_used / hw.gpu.vram_total) * 100
        m.push(kv([span('vram', C.muted)], [span(`${hw.gpu.vram_used.toFixed(1)}/${hw.gpu.vram_total.toFixed(1)} GB`, C.text)]))
        m.push(t([span(dots(vp, bw), C.violet)]))
      }
      if (hw.cpu) {
        m.push(kv([span('⚡ ', C.text), span(`${hw.cpu.model} · ${hw.cpu.cores}c`, C.text)], [span(`${hw.cpu.pct}%`, heat(hw.cpu.pct))]))
        m.push(t([span(dots(hw.cpu.pct, bw), C.lime)]))
      }
      if (hw.ram) {
        const rp = (hw.ram.used / hw.ram.total) * 100
        m.push(kv([span('🧠 ram', C.text)], [span(`${Math.round(hw.ram.used)}/${Math.round(hw.ram.total)} GB`, C.lime)]))
        m.push(t([span(dots(rp, bw), C.purple)]))
      }
      if (e.surface === 'terminal' && Raster && cpuHist.length > 1) {
        m.push(t([span('▁ cpu ', C.lime), span('▁ gpu', C.purple)], C.dim))
        m.push(Raster({ key: 'spark', columns: bw, rows: 3, cells: sparkCells(bw, 3) }))
      }
      if (hw.board) m.push(t([span('▣ ' + hw.board, C.muted)]))
      out.push(card('machine', '🖥  Machine', C.purple, m))
      if (hw.peripherals?.length)
        out.push(
          card(
            'setup',
            '🎛  Setup',
            C.purple,
            hw.peripherals.map((p: any) => kv([span(`${p.icon} `, C.text), span(p.name, p.present ? C.text : C.muted)], [span(p.present ? (frame % 16 > 2 ? '●' : '◉') : '○', p.present ? C.lime : C.dim)])),
          ),
        )
      if (hw.monitors?.length)
        out.push(
          card(
            'monitors',
            '🖥  Monitors',
            C.purple,
            hw.monitors.map((x: any) => kv([span('🖥  ', C.text), span(x.name, C.text)], [span(`${x.h}p ${x.hz}Hz`, x.hz > 60 ? C.lime : C.muted)])),
          ),
        )
      if (hw.remote?.length)
        out.push(
          card(
            'remote',
            '🌐 Secondary',
            C.cyan,
            hw.remote.map((r: any) => kv([span(`${r[0] || '💻'} `, C.text), span(r[1] || '', C.text)], [span(String(r[2] || ''), C.muted)])),
          ),
        )
    }
  }

  if (tab === 'live') {
    const nat = (aspect: number) => Math.max(4, Math.min(32, Math.ceil((w + 2) * 0.462 * aspect)))
    const full: Record<string, number> = { cam: nat(720 / 900), ip: nat(3 / 4) }
    const sz: Record<string, number> = { ...full }
    const slot = (key: string) => Box({ key: `live-slot-${key}`, height: sz[key] })
    // Los datos de cada cámara van en filas que ya existen, así el hueco de la ventana es más alto.
    const fps = (c: LiveCam) => span(c.on && c.fps ? `${c.fps} fps ` : '', C.muted)
    const cpu = (c: LiveCam) => span(c.on ? `cpu ${c.cpu}%` : '', c.cpu > 60 ? C.amber : C.dim)
    // Una sola vista en el dock: GO LIVE, el chat de alto fijo (scroll adentro) y las dos cámaras,
    // que se achican parejo lo que haga falta para entrar. Acá no hay cartel g0n ni EFFORT abajo.
    const view = Math.max(3, (e.props.scroll?.bodyRows || 0) - measure(out.slice(0, headN), cols))
    const dc = live.discord ? live.dc : undefined
    const golive = !!dc?.live
    // De Discord sólo van los que te miran, y sólo mientras estás en Go Live.
    const viewers = golive ? liveViewers(dc!) : undefined
    const dcCard = viewers
      ? card('live-dc', `◉ GO LIVE · ${dc!.vc} ${dc!.vc === 1 ? 'mirando' : 'mirándote'}`, C.red, [
          ...(viewers.names.length
            ? wrapCells(viewers.names.join(', ') + (viewers.more ? ` +${viewers.more} más` : ''), w - 8, w - 2)
                .slice(0, 2)
                .map((line, i) => t([span(i ? '  ' : 'MIRAN ', C.red, { bold: true }), span(line, C.text)]))
            : [t([span('MIRAN ', C.red, { bold: true }), span('nadie todavía', C.dim)])]),
        ])
      : undefined
    const chatOn = live.discord && !!dc
    const all = live.chat ? chatLines(live.chat, w - 2, 999) : []
    const lines = dock ? all : all.slice(-CHAT_ROWS)
    const hue = (l: ChatLine) => (l.self ? C.lime : [C.cyan, C.orange, C.violet, C.amber, C.pink][l.who % 5]!)
    const chatRows = !live.chat
      ? [t([span(narrow ? 'recargá Discord (Ctrl+R)' : 'para ver el chat recargá Discord (Ctrl+R) cuando puedas', C.dim)])]
      : !lines.length
        ? [t([span('sin mensajes todavía', C.dim)])]
        : lines.map((l) => t(l.author ? [span(l.author, hue(l), { bold: true }), span(': ', C.dim), span(l.text, C.text)] : [span(l.text, C.text)]))
    // Alto fijo con scroll adentro, anclado al último mensaje salvo que hayas subido a leer.
    if (dock && live.chat?.length) chatRows.unshift(...Array.from({ length: Math.max(0, CHAT_ROWS - chatRows.length) }, () => t([span(' ', C.dim)])))
    if (dock) {
      const max = Math.max(0, chatRows.length - CHAT_ROWS)
      cardScroll['live-chat'] = chatScroll(cardScroll['live-chat'], chatPrevMax, max)
      chatPrevMax = max
    }
    const chatCard = chatOn ? scard('live-chat', '◇ CHAT DEL CANAL', live.chat?.length ? C.cyan : C.dim, chatRows, CHAT_ROWS) : undefined
    let cams: any[] = []
    for (let pass = 0; pass < 4; pass++) {
      const camCard = card('live-cam', live.cam.on ? '▣ STREAMCAM · en vivo' : '▣ STREAMCAM · apagada', live.cam.on ? C.lime : C.dim, [
        ...(live.cam.on ? [slot('cam')] : [t([span('el overlay está cerrado', C.muted)])]),
        Box({
          key: 'live-cam-ctl',
          flexDirection: 'row',
          justifyContent: 'space-between',
          children: [chip('live-cam-tg', live.cam.on ? '■ cerrar' : '▶ abrir', live.cam.on, live.cam.on ? C.tabBg : C.lime, () => void liveRun($, [`${home}/.local/bin/camoverlay`])), t([fps(live.cam), cpu(live.cam)])],
        }),
        Input({
          key: 'live-text-' + liveTextKey,
          placeholder: '▭ texto de la banda',
          value: liveText ?? live.text,
          submitLabel: 'poner',
          onInput: (v: string) => (liveText = v),
          onSubmit: (v: string) => {
            liveText = undefined
            liveTextKey++
            live.text = v.trim()
            void liveRun($, [`${home}/.local/bin/camoverlay`, '--text', v.trim()])
          },
        }),
      ])
      const ip = live.ip
      const ipTitle = !ip.on ? '▣ IPHONE · apagado' : ip.mode === 'placeholder' ? '▣ IPHONE · sin señal' : ip.scene ? `▣ IPHONE · tapado (${ip.scene})` : '▣ IPHONE · en vivo'
      const ipCard = card('live-ip', ipTitle, !ip.on ? C.dim : ip.mode === 'placeholder' ? C.amber : ip.scene ? C.violet : C.lime, [
        ...(ip.on ? [slot('ip')] : [t([span('la ventana del iPhone está cerrada', C.muted)])]),
        ip.reach
          ? kv(
              [span(clip(ip.name || 'iPhone', w - 22), C.text), span(ip.lens ? `  ${clip(ip.lens, 12)}` : '', C.muted)],
              [fps(ip), span(ip.bat >= 0 ? `${ip.charging ? '⚡' : '▮'} ${ip.bat}%` : '', ip.bat >= 0 && ip.bat < 20 && !ip.charging ? C.red : C.lime)],
            )
          : kv([span(narrow ? 'DroidCam no responde' : 'DroidCam no responde en el celu', C.dim)], [fps(ip)]),
        Box({
          key: 'live-ip-ctl',
          flexDirection: 'row',
          flexWrap: 'wrap',
          children: [
            chip('live-ip-tg', ip.on ? '■ cerrar' : '▶ abrir', ip.on, ip.on ? C.tabBg : C.lime, () => void liveRun($, [`${home}/.local/bin/iphonecam`])),
            ...(ip.on
              ? [
                  chip(
                    'live-ip-priv',
                    ip.scene ? '◉ mostrar' : '◌ tapar',
                    !!ip.scene,
                    ip.scene ? C.violet : C.tabBg,
                    () => void liveRun($, [`${home}/.local/bin/iphonecam`, ...(ip.scene ? ['--scene', ip.scene] : ['--privacy'])]),
                  ),
                  chip('live-ip-blur', ip.blur ? '◍ sin blur' : '◍ blur', ip.blur, ip.blur ? C.cyan : C.tabBg, () => void liveRun($, [`${home}/.local/bin/iphonecam`, '--blur'])),
                ]
              : []),
          ],
        }),
      ])
      cams = [camCard, ipCard]
      const on = (['cam', 'ip'] as const).filter((k) => live[k].on)
      const over = measure([...(dcCard ? [dcCard] : []), ...(chatCard ? [chatCard] : []), ...cams], cols) - view
      const shrunk = on.some((k) => sz[k]! < full[k]!)
      if (!dock || !on.length || over === 0 || (over < 0 && !shrunk)) break
      const total = on.reduce((a, k) => a + full[k]!, 0)
      const room = Math.min(total, on.reduce((a, k) => a + sz[k]!, 0) - over)
      for (const k of on) sz[k] = Math.max(4, Math.floor((room * full[k]!) / total))
      for (let left = room - on.reduce((a, k) => a + sz[k]!, 0), i = 0; left > 0 && i < 8; i++) {
        const k = on[i % on.length]!
        if (sz[k]! < full[k]!) (sz[k]!++, left--)
      }
    }
    out.push(...(dcCard ? [dcCard] : []), ...(chatCard ? [chatCard] : []), ...cams)
  }

  const lvl = effortLevel()
  const hue = hex(EFFORTS[lvl - 1]?.hue ?? RGB.purple)
  const hot = lvl === 5 && blink()
  const short = ['LOW', 'MED', 'HIGH', 'XHIGH', 'MAX']
  const pickRow = (step: number, pad: number) =>
      Box({
        key: 'effort-picks',
        flexDirection: 'row',
        paddingLeft: pad,
        children: EFFORTS.map((x, i) =>
          Box({
            key: 'effbox-' + x.id,
            width: i === 4 ? Math.max(step, 5) : step,
            backgroundColor: effortPick === x.id ? C.tabBg : undefined,
            children: [
              Button({
                key: 'eff-' + x.id,
                label: short[i],
                plain: true,
                dimColor: i !== lvl - 1,
                onPress: () => void applyEffort($, x.id),
              }),
            ],
          }),
        ),
      })
  const foot: any[] = [
    t([span('─'.repeat(cols), C.dim)]),
    Box({
      flexDirection: 'row',
      justifyContent: 'space-between',
      children: [
        t([
          span(hot ? '◈ ' : '◆ ', hue),
          span('EFFORT ', C.muted, { bold: true }),
          lvl ? span(` ${effortName()} `, ink, { bold: true, backgroundColor: hot ? C.pink : hue }) : span('sin dato', C.dim),
          ...(effortPick ? [span(' fijado', C.muted)] : []),
          ...(effortPending ? [span(effortPick ? ' · pendiente' : ' pendiente', C.amber)] : []),
        ]),
        t([span(lvl ? '▰'.repeat(lvl) : '', hue), span('▱'.repeat(5 - lvl), C.dim), span(lvl === 5 ? ' OVERDRIVE' : ` ${lvl}/5`, lvl === 5 ? hue : C.dim, { bold: lvl === 5 })]),
      ],
    }),
  ]
  if (!compact && e.surface === 'terminal' && Raster) {
    foot.push(Raster({ key: 'effort', columns: cols, rows: 2, cells: effortCells(cols) }))
    foot.push(pickRow(effortGeom(cols).step, 3))
  }
  if (compact) {
    const tag = effortPick && effortPending ? ' fijado·pendiente ' : effortPick ? ' fijado ' : effortPending ? ' pendiente ' : ' '
    const label = t([span('◆ ', hue), span('EFFORT ', C.muted, { bold: true }), lvl ? span(` ${effortName()} `, ink, { bold: true, backgroundColor: hue }) : span('–', C.dim), span(tag, effortPending ? C.amber : C.muted)])
    foot.splice(1, foot.length, ...(narrow ? [Box({ flexDirection: 'row', children: [t([span('◆ ', hue)]), pickRow(Math.floor((cols - 3) / 5), 0)] })] : [Box({ flexDirection: 'row', children: [label, pickRow(6, 1)] })]))
  }
  const rows = e.props.scroll?.bodyRows || 0
  const showEffort = effortShownIn(tab)
  const footBox = showEffort ? Box({ key: 'effort-foot', flexDirection: 'column', flexShrink: 0, marginTop: 1, children: foot }) : undefined
  if (!rows || e.props.placement !== 'dock') {
    if (compact)
      return Box({ flexDirection: 'column', children: [...out.slice(0, headN), ...(showEffort ? [Box({ key: 'effort-top', flexDirection: 'column', marginTop: 0, children: foot.slice(1) })] : []), ...out.slice(headN)] })
    return Box({ flexDirection: 'column', minHeight: rows || undefined, children: [...out, Box({ key: 'spacer', flexGrow: 1 }), ...(footBox ? [footBox] : [])] })
  }
  return scrollFrame(out.slice(0, headN), out.slice(headN), footBox, rows)
}

const kids = (el: any) => {
  const c = el?.children ?? el?.props?.children
  return Array.isArray(c) ? c.flat(Infinity) : c != null ? [c] : []
}

const textOf = (el: any): string => (typeof el === 'string' || typeof el === 'number' ? String(el) : el && typeof el === 'object' ? (el.props?.label ?? '') + kids(el).map(textOf).join('') : '')

const widthOf = (el: any): number => {
  if (!el || typeof el !== 'object') return String(el ?? '').length
  if (el.type === 'Button') return String(el.props?.label ?? '').length + (el.props?.plain ? 0 : 4)
  if (el.type === 'Box') {
    const p = el.props || {}
    const ks = kids(el)
    const gap = p.columnGap ?? p.gap ?? 0
    const inner = p.flexDirection === 'column' ? Math.max(0, ...ks.map(widthOf)) : ks.reduce((a: number, k: any) => a + widthOf(k), 0) + gap * Math.max(0, ks.length - 1)
    return inner + (p.borderStyle ? 2 : 0) + 2 * (p.paddingX ?? p.padding ?? 0)
  }
  return textOf(el).length
}

function measure(el: any, width: number): number {
  if (Array.isArray(el)) return el.reduce((a, x) => a + measure(x, width), 0)
  if (!el || typeof el !== 'object') return 0
  const p = el.props || {}
  if (el.type === 'Raster' || el.type === 'Image') return p.rows || 1
  if (el.type === 'Text') return p.wrap === 'wrap' ? Math.max(1, Math.ceil(textOf(el).length / Math.max(1, width))) : 1
  if (el.type !== 'Box') return 1
  if (p.display === 'none') return 0
  if (typeof p.height === 'number') return p.height + Math.max(0, (p.marginTop ?? p.marginY ?? p.margin ?? 0) + (p.marginBottom ?? p.marginY ?? p.margin ?? 0))
  const border = p.borderStyle ? 2 : 0
  const padY = (p.paddingTop ?? p.paddingY ?? p.padding ?? 0) + (p.paddingBottom ?? p.paddingY ?? p.padding ?? 0)
  const marY = (p.marginTop ?? p.marginY ?? p.margin ?? 0) + (p.marginBottom ?? p.marginY ?? p.margin ?? 0)
  const inner = Math.max(1, width - (p.borderStyle ? 2 : 0) - 2 * (p.paddingX ?? p.padding ?? 0))
  const ks = kids(el)
  let h = 0
  if (p.flexDirection === 'row' || p.flexDirection === 'row-reverse') {
    const tallest = Math.max(1, ...ks.map((k: any) => measure(k, inner)))
    if (p.flexWrap === 'wrap') {
      const gap = p.columnGap ?? p.gap ?? 0
      let lines = 1
      let used = 0
      for (const k of ks) {
        const kw = widthOf(k) + (used ? gap : 0)
        if (used && used + kw > inner) {
          lines++
          used = widthOf(k)
        } else used += kw
      }
      h = lines * tallest + (p.rowGap ?? p.gap ?? 0) * (lines - 1)
    } else h = tallest
  } else {
    h = ks.reduce((a: number, k: any) => a + measure(k, inner), 0) + (p.rowGap ?? p.gap ?? 0) * Math.max(0, ks.length - 1)
  }
  return h + border + padY + Math.max(0, marY)
}

const prefsPath = () => `${home}/.local/state/nerv/prefs.json`
let prefsStamp = -1

// Las escrituras van en fila: cada una lee lo que dejó la anterior.
let prefsTail: Promise<void> = Promise.resolve()
let prefsWaiting = 0
function savePrefs($: any, patch: Record<string, unknown>): Promise<void> {
  if (!home) return Promise.resolve()
  prefsWaiting++
  prefsTail = prefsTail.then(() => writePrefs($, patch)).catch(() => undefined).finally(() => void prefsWaiting--)
  return prefsTail
}

async function writePrefs($: any, patch: Record<string, unknown>) {
  const before = await $.fs.stat(prefsPath()).catch(() => undefined)
  const raw = await $.fs.read(prefsPath()).catch(() => '')
  let cur: Record<string, unknown> = {}
  // Si el archivo existe y no se puede leer, no se guarda: escribir sólo el cambio borraría las demás preferencias.
  if (raw || before) {
    try {
      cur = JSON.parse(raw)
    } catch {
      return
    }
    if (!cur || typeof cur !== 'object' || Array.isArray(cur)) return
  }
  await $.process.run(['mkdir', '-p', `${home}/.local/state/nerv`], { timeoutMs: 5000 }).catch(() => undefined)
  const tmp = `${prefsPath()}.${Math.random().toString(36).slice(2)}.tmp`
  try {
    await $.fs.write(tmp, JSON.stringify({ ...cur, ...patch }) + '\n')
    await $.fs.rename(tmp, prefsPath())
  } catch {
    await $.fs.remove(tmp).catch(() => undefined)
    return
  }
  // Si otra sesión había escrito antes, el sello queda viejo para que syncPrefs tome también lo suyo.
  if (!before || before.mtimeMs === prefsStamp) prefsStamp = (await $.fs.stat(prefsPath()).catch(() => undefined))?.mtimeMs ?? prefsStamp
}

function enterTab($: any, id: string) {
  if (id === 'hw') refreshHw($)
  if (id === 'live') void refreshLive($)
  if (id === 'forge') refreshForge($)
  if (id === 'nodd') refreshNodd($)
  if (id === 'edd') void refreshEdd($)
  if (id === 'cortex') refreshCortex($)
  if (id === 'yt') ytPoll($)
}

async function syncPrefs($: any) {
  if (!home || prefsWaiting) return
  const st = await $.fs.stat(prefsPath()).catch(() => undefined)
  if (!st || st.mtimeMs === prefsStamp || prefsWaiting) return
  prefsStamp = st.mtimeMs
  let p: any
  try {
    p = JSON.parse((await $.fs.read(prefsPath()).catch(() => '')) || '{}')
  } catch {
    return
  }
  // Mientras se leía, acá se eligió algo: se vuelve a leer cuando esté guardado.
  if (prefsWaiting) return void (prefsStamp = -1)
  if (typeof p.theme === 'string' && p.theme !== themeId) applyTheme(p.theme)
  if ('pinned' in p) {
    const next = TABS.some((x) => x.id === p.pinned) ? p.pinned : ''
    if (next && next !== pinned && next !== tab) {
      tab = next
      $.store.set('tab', tab).catch(() => undefined)
      enterTab($, tab)
    }
    pinned = next
  }
  ytVideo = p.ytVideo === true
  ytWin = p.ytWin
  if (Array.isArray(p.folded)) {
    folded.clear()
    for (const k of p.folded) folded.add(String(k))
  }
  if ('effort' in p) {
    const pick = typeof p.effort === 'string' ? p.effort : undefined
    if (pick !== effortPick) {
      effortPick = pick
      setEffort(effortPick || settingsEffort || effort)
    }
  }
  if (typeof p.quiet === 'boolean' && p.quiet !== quiet) {
    quiet = p.quiet
    if (quiet) {
      await $.ui.close({ id: PANE }).catch(() => undefined)
      paneOpen = false
    } else {
      await refreshLocal($)
      await openPane($)
    }
  }
  $.ui.invalidate('ui.render')
}

async function setTheme($: any, id: string) {
  if (!applyTheme(id)) return false
  await $.store.set('theme', id).catch(() => undefined)
  await savePrefs($, { theme: themeId })
  if (home) {
    await $.process.run(['mkdir', '-p', `${home}/.local/state/nerv`], { timeoutMs: 5000 }).catch(() => undefined)
    const { label, ...colors } = THEMES[themeId]
    await $.fs.write(`${home}/.local/state/nerv/theme.json`, JSON.stringify({ theme: themeId, label, colors }, null, 2) + '\n').catch(() => undefined)
  }
  $.ui.invalidate('ui.render')
  return true
}

export type EddDecision = { id: string; kind: string; question: string; suggested?: string; test?: string }
export type EddView = {
  slug: string
  title: string
  n: number | null
  open: boolean
  approved: boolean
  tests: { total: number; green: number; sealed: number; pending: number }
  openStep: string
  decisions: EddDecision[]
  demo: number | 'timeout' | null
  perito: { findings: number; sealsOk: boolean; green: boolean } | null
  presence: string
}
export const eddParse = (raw: unknown): any[] =>
  (typeof raw === 'string' ? raw.split('\n') : [])
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l)
      } catch {
        return null
      }
    })
    .filter(Boolean)
export const eddCounts = (index: readonly any[]) => {
  const closed = new Set<string>()
  let opened = 0
  for (const e of index) {
    if (e?.type === 'story_opened') opened++
    else if (e?.type === 'story_closed' && e.payload?.slug) closed.add(e.payload.slug)
  }
  return { opened, closed: closed.size }
}
export const eddActiveSlug = (index: readonly any[]): string => {
  const closed = new Set<string>()
  const opened: string[] = []
  for (const e of index) {
    if (e?.type === 'story_opened' && e.payload?.slug) opened.push(e.payload.slug)
    else if (e?.type === 'story_closed' && e.payload?.slug) closed.add(e.payload.slug)
  }
  for (let i = opened.length - 1; i >= 0; i--) if (!closed.has(opened[i]!)) return opened[i]!
  return opened[opened.length - 1] || ''
}
export const eddStory = (entries: readonly any[]): EddView => {
  const v: EddView = { slug: '', title: '', n: null, open: true, approved: false, tests: { total: 0, green: 0, sealed: 0, pending: 0 }, openStep: '', decisions: [], demo: null, perito: null, presence: '' }
  const tests = new Map<string, { status: string }>()
  const unseals = new Map<string, string>()
  const queued = new Map<string, EddDecision>()
  const answered = new Set<string>()
  for (const e of entries) {
    const p = (e && e.payload) || {}
    switch (e?.type) {
      case 'story_opened':
        v.title = p.text || p.title || v.title
        v.n = typeof p.n === 'number' ? p.n : v.n
        if (e.presence) v.presence = e.presence
        break
      case 'pact_proposed':
        tests.clear()
        for (const x of p.tests || []) if (x?.name) tests.set(x.name, { status: 'pending' })
        break
      case 'pact_approved':
        v.approved = true
        break
      case 'pact_changed':
        if (p.op === 'add' && p.name && !tests.has(p.name)) tests.set(p.name, { status: 'pending' })
        else if (p.op === 'drop' && p.name) tests.delete(p.name)
        break
      case 'test_sealed': {
        if (p.kind === 'demo') break
        const x = tests.get(p.name)
        if (x) x.status = 'sealed'
        break
      }
      case 'step_opened':
        if (p.test) v.openStep = p.test
        break
      case 'step_closed': {
        const x = tests.get(p.test)
        if (x) x.status = 'green'
        if (v.openStep === p.test) v.openStep = ''
        break
      }
      case 'test_unsealed':
        if (typeof p.decisionId === 'string') unseals.set(p.decisionId, p.name)
        else {
          const x = tests.get(p.name)
          if (x) x.status = 'pending'
        }
        break
      case 'decision_queued':
        if (p.id) queued.set(p.id, { id: p.id, kind: p.kind || '?', question: p.question || '', suggested: p.suggested, test: p.test })
        break
      case 'decision_answered':
        if (p.id) answered.add(p.id)
        if (p.answer === 'allow') {
          const nm = unseals.get(p.id)
          const x = nm ? tests.get(nm) : undefined
          if (x) x.status = 'pending'
        }
        break
      case 'demo_run':
        v.demo = p.exit ?? null
        break
      case 'perito_report':
        v.perito = { findings: Array.isArray(p.findings) ? p.findings.length : 0, sealsOk: !!p.seals_ok, green: !!(p.suite && p.suite.green) }
        break
      case 'presence_changed':
        if (p.to) v.presence = p.to
        break
      case 'story_closed':
        v.open = false
        break
    }
  }
  const list = [...tests.values()]
  v.tests = {
    total: list.length,
    green: list.filter((x) => x.status === 'green').length,
    sealed: list.filter((x) => x.status === 'sealed').length,
    pending: list.filter((x) => x.status === 'pending').length,
  }
  v.decisions = [...queued.values()].filter((d) => !answered.has(d.id))
  return v
}

export type EddBacklogItem = { n: number; text: string; slug?: string; state: 'todo' | 'open' | 'closed' }
export const eddBacklog = (md: string, index: readonly any[]): EddBacklogItem[] => {
  const slugs = new Map<number, string>()
  const closed = new Set<string>()
  for (const e of index) {
    const p = (e && e.payload) || {}
    const n = typeof p.n === 'number' ? p.n : typeof p.storyIndex === 'number' ? p.storyIndex : null
    if (e?.type === 'story_opened' && p.slug && n != null) slugs.set(n, p.slug)
    else if (e?.type === 'story_closed' && p.slug) closed.add(p.slug)
  }
  const items: EddBacklogItem[] = []
  for (const line of String(md || '').split('\n')) {
    const m = /^\s*(\d+)\.\s+(.*)$/.exec(line)
    if (!m) continue
    const n = Number(m[1])
    const slug = slugs.get(n)
    items.push({ n, text: m[2]!.trim(), ...(slug ? { slug } : {}), state: slug ? (closed.has(slug) ? 'closed' : 'open') : 'todo' })
  }
  return items
}

const EDD_MISSING = 'edd no está en el PATH (npm link / npm i -g @gonrocca/edd)'
const firstLine = (s: unknown) => String(s || '').split('\n').map((l) => l.trim()).find(Boolean) || ''
async function eddAct($: any, fn: () => Promise<string | void>) {
  try {
    const msg = await fn()
    if (msg) $.ui.toast(clip(msg, 70))
  } catch (err: any) {
    $.ui.toast(clip(String(err?.message || err), 70))
  }
  await refreshEdd($)
  $.ui.invalidate('ui.render')
}
async function eddCli($: any, root: string, args: string[]): Promise<string> {
  let r: any
  try {
    r = await $.process.run(['edd', ...args], { cwd: root, timeoutMs: 60000 })
  } catch (err: any) {
    if (/ENOENT|not found|no such file/i.test(String(err?.message || err))) return EDD_MISSING
    throw err
  }
  if (r.exitCode === 127 || (r.exitCode !== 0 && /ENOENT|command not found/i.test(String(r.stderr || '')))) return EDD_MISSING
  return firstLine(r.stdout) || firstLine(r.stderr) || (r.exitCode === 0 ? `edd ${args[0]} ok` : `edd ${args[0]}: exit ${r.exitCode}`)
}
// command.run / prompt.submit se encolan hasta que la sesión está libre (una historia entera puede tardar): no se esperan
const eddToastErr = ($: any) => (err: any) => $.ui.toast(clip(String(err?.message || err), 70))
const eddSlash = ($: any, command: string, args?: string) =>
  eddAct($, async () => {
    $.command.run(args ? { command, args } : { command }).catch(eddToastErr($))
    return `/${command}${args ? ' ' + args : ''} enviado`
  })
const eddChat = ($: any, text: string, msg: string) =>
  eddAct($, async () => {
    $.prompt.submit({ text }).catch(eddToastErr($))
    return msg
  })

async function refreshEdd($: any) {
  const root = gitRoot || cwdNow
  if (!root) {
    edd = undefined
    return
  }
  const idxRaw = await $.fs.read(`${root}/.edd/index.jsonl`).catch(() => undefined)
  if (typeof idxRaw !== 'string') {
    edd = { present: false, root }
    return
  }
  const index = eddParse(idxRaw)
  const counts = eddCounts(index)
  const activeOnBranch = branch.startsWith('edd/')
  const slug = activeOnBranch ? branch.slice('edd/'.length) : eddActiveSlug(index)
  let view: EddView | null = null
  if (slug) {
    const raw = await $.fs.read(`${root}/.edd/stories/${slug}/ledger.jsonl`).catch(() => undefined)
    if (typeof raw === 'string') {
      view = eddStory(eddParse(raw))
      view.slug = slug
    }
  }
  let presence = view?.presence || ''
  let approvals = ''
  const cfgRaw = await $.fs.read(`${root}/edd.config.json`).catch(() => undefined)
  if (typeof cfgRaw === 'string') {
    try {
      const cfg = JSON.parse(cfgRaw)
      presence = cfg.presence || presence
      approvals = cfg.approvals || ''
    } catch {}
  }
  // .edd/presence (edd presence <modo>) es local a este checkout y pisa la config: es lo que ve esta sesión
  const localRaw = await $.fs.read(`${root}/.edd/presence`).catch(() => undefined)
  const local = typeof localRaw === 'string' ? localRaw.trim() : ''
  const presenceLocal = ['sync', 'async', 'auto'].includes(local)
  if (presenceLocal) presence = local
  const blRaw = await $.fs.read(`${root}/BACKLOG.md`).catch(() => undefined)
  const backlog = typeof blRaw === 'string' ? eddBacklog(blRaw, index) : null
  if (view && view.n == null) view.n = backlog?.find((b) => b.slug === view!.slug)?.n ?? null
  edd = { present: true, root, counts, view, presence, presenceLocal, approvals, activeOnBranch, backlog, at: now() }
}

// forge escribe un state-<sesión>.json por sesión: acá se ve sólo el run de esta sesión.
// El state.json viejo (compartido) sirve de respaldo para la config, nunca para el run.
async function refreshForge($: any) {
  if (!home) return
  const sid = (await $.session.id().catch(() => '')) || sessionId
  const own = sid ? await $.fs.read(`${home}/.local/state/forge/state-${sid}.json`).catch(() => undefined) : undefined
  const raw = typeof own === 'string' && own ? own : await $.fs.read(`${home}/.local/state/forge/state.json`).catch(() => undefined)
  if (typeof raw !== 'string' || !raw) {
    forge = undefined
    forgeMissing = true
    return
  }
  try {
    const next = JSON.parse(raw)
    forge = own === raw ? next : { ...next, run: null, others: [] }
    forgeMissing = false
  } catch {}
}

async function cortexCall($: any, name: string, args: Record<string, unknown> = {}) {
  const r = await $.http.fetch(CORTEX_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cortexKey}`, 'Content-Type': 'application/json', Accept: 'application/json', 'X-Cortex-Output': 'json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  })
  if (!r.ok) throw new Error(`Cortex respondió ${r.status}`)
  const j = JSON.parse(r.text)
  if (j.error) throw new Error(String(j.error.message || 'error de Cortex'))
  return JSON.parse(j.result?.content?.[0]?.text || 'null')
}

async function refreshCortex($: any) {
  if (cortexBusy || !home) return
  cortexBusy = true
  try {
    if (!cortexKey) {
      const conf = JSON.parse((await $.fs.read(`${home}/.claude.json`).catch(() => '')) || '{}')
      cortexKey = String(conf?.mcpServers?.cortex?.env?.CORTEX_API_KEY || '')
    }
    if (!cortexKey) cortex = { err: 'no encontré la clave de Cortex en ~/.claude.json' }
    else {
      const [stats, recent] = await Promise.all([cortexCall($, 'memoria_stats'), cortexCall($, 'memoria_recent', { limit: 6 })])
      cortex = { stats, recent: Array.isArray(recent) ? recent : [], at: now() }
      if (now() - blue.at > 3600000) {
        const r = await $.http.fetch('https://dolarapi.com/v1/dolares/blue').catch(() => undefined)
        const venta = r?.ok ? Number(JSON.parse(r.text)?.venta) : NaN
        blue = Number.isFinite(venta) && venta > 0 ? { ars: venta, live: true, at: now() } : { ...blue, at: now() }
      }
    }
  } catch (err: any) {
    cortex = { ...cortex, err: clip(String(err?.message || err), 60) }
  } finally {
    cortexBusy = false
    $.ui.invalidate('ui.render')
  }
}

export const cxEvent = (x: any): CxEvent => ({
  ts: String(x?.ts || ''),
  kind: String(x?.kind || ''),
  ws: x?.workspace === 'wibond' ? 'wibond' : 'personal',
  tool: String(x?.tool || '').replace(/^mcp__.+?__/, ''),
  ids: (Array.isArray(x?.ids) ? x.ids : []).map(Number).filter(Number.isFinite),
  titles: Array.isArray(x?.titles) ? x.titles.map((s: unknown) => oneLine(s)) : x?.title ? [oneLine(x.title)] : [],
  types: Array.isArray(x?.types) ? x.types.map((s: unknown) => String(s || '')) : [],
  projects: Array.isArray(x?.projects) ? x.projects.map((s: unknown) => String(s || '')) : [],
  workspaces: Array.isArray(x?.workspaces) ? x.workspaces.map((s: unknown) => String(s || '')) : [],
  session: String(x?.session || ''),
  project: String(x?.project || ''),
  prompt: oneLine(x?.prompt),
})

export const cxTally = (events: readonly CxEvent[]) => {
  const zero = () => ({ brought: 0, reads: 0, saves: 0, nudges: 0 })
  const by = { personal: zero(), wibond: zero() }
  for (const ev of events) {
    const b = ev.ws === 'wibond' ? by.wibond : by.personal
    if (ev.kind === 'context' || ev.kind === 'hint') b.brought += ev.ids.length
    else if (ev.kind === 'nudge') b.nudges++
    else if (ev.kind === 'tool' && CX_SAVES.has(ev.tool)) b.saves++
    else if (ev.kind === 'tool' && CX_READS.has(ev.tool)) b.reads++
  }
  return by
}

export const cxTool = (tool: unknown) => /^mcp__.*?cortex.*?__(memoria_\w+)$/.exec(String(tool || ''))?.[1]

const cxText = (v: any): string => {
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.map(cxText).join('\n')
  if (!v || typeof v !== 'object') return ''
  if (typeof v.text === 'string') return v.text
  return v.content !== undefined ? cxText(v.content) : ''
}

export const cxHits = (output: unknown): CxHit[] => {
  const lines = cxText(output).split('\n')
  const out = new Map<number, CxHit>()
  lines.forEach((line, i) => {
    const row = /#(\d+)(?: \[([\w.-]+)\])? · ([a-z_]+) · (.+?) · \d{4}-\d\d-\d\d/.exec(line)
    if (row) {
      if (!out.has(+row[1])) out.set(+row[1], { id: +row[1], type: row[3], project: row[4], workspace: row[2] || '', title: oneLine(lines[i + 1]).replace(/^title: /, '') })
      return
    }
    const hint = /^\s*(\S+)\s+#(\d+)(?: \[([\w.-]+)\])? (.+) \(\d+(?:\.\d+)?\)(?: · .*)?$/.exec(line)
    if (hint && !out.has(+hint[2])) out.set(+hint[2], { id: +hint[2], type: CX_EMOJI[hint[1].replace(/\uFE0F/g, '')] || '', project: '', workspace: hint[3] || '', title: hint[4] })
  })
  return [...out.values()]
}

const cxArg = (tool: string, input: any) => {
  const i = input && typeof input === 'object' ? input : {}
  if (tool === 'memoria_get') return (Array.isArray(i.ids) ? i.ids : [i.id]).filter((x: unknown) => x !== undefined).map((x: unknown) => `#${x}`).join(' ')
  if (tool === 'memoria_timeline' && i.id !== undefined) return `#${i.id}`
  if (CX_SAVES.has(tool)) return i.project ? `en ${i.project}` : ''
  const v = i.query ?? i.symptom ?? i.context ?? i.title ?? i.goal
  return v ? `«${clip(oneLine(v), 40)}»` : ''
}

export const cxCalls = (calls: readonly any[]) => {
  const verbs = new Map<string, number>()
  const read = new Map<number, CxHit>()
  const saved: CxHit[] = []
  for (const c of calls) {
    const tool = cxTool(c.tool)
    if (!tool) continue
    const label = [CX_VERBS[tool] || tool.replace(/^memoria_/, ''), cxArg(tool, c.input)].filter(Boolean).join(' ')
    verbs.set(label, (verbs.get(label) || 0) + 1)
    if (CX_SAVES.has(tool)) {
      const id = Number(/#(\d+)/.exec(cxText(c.output))?.[1] ?? c.input?.id)
      if (Number.isFinite(id)) saved.push({ id, type: String(c.input?.type || ''), project: String(c.input?.project || ''), workspace: '', title: oneLine(c.input?.title || '') })
    } else for (const h of cxHits(c.output)) if (!read.has(h.id)) read.set(h.id, h)
  }
  return { verbs: [...verbs].map(([k, n]) => (n > 1 ? `${k} ×${n}` : k)), read: [...read.values()], saved }
}

const cxHue = (type: string) => ({ bug_fix: C.red, discovery: C.cyan, config: C.violet, architecture: C.purple, decision: C.orange, lesson: C.amber, pattern: C.lime, preference: C.pink })[type] || C.muted

const cxRow = (Text: any, h: CxHit, accent: string, skipProject = '') =>
  Text({
    wrap: 'truncate',
    children: [
      Text({ color: cxHue(h.type), children: ['▍'] }),
      Text({ color: accent, bold: true, children: [` #${h.id}`] }),
      ...(h.workspace ? [Text({ color: C.amber, children: [` [${h.workspace}]`] })] : []),
      Text({ color: C.text, children: [` ${h.title || '…'}`] }),
      ...(h.project && h.project !== skipProject ? [Text({ color: C.dim, children: [` · ${h.project}`] })] : []),
    ],
  })

const cxCard = ({ Box, Text }: any, accent: string, glyph: string, head: string, tag: string, rows: any[]) =>
  Box({
    flexDirection: 'column',
    borderStyle: 'round',
    borderColor: accent,
    paddingX: 1,
    children: [
      Box({
        flexDirection: 'row',
        justifyContent: 'space-between',
        columnGap: 2,
        children: [
          Box({ flexShrink: 1, children: [Text({ wrap: 'truncate', children: [Text({ color: accent, bold: true, children: [`${glyph} CORTEX`] }), Text({ color: C.dim, children: [' 記憶 '] }), Text({ color: C.text, children: [`▸ ${head}`] })] })] }),
          ...(tag ? [Box({ flexShrink: 0, children: [Text({ color: C.dim, children: [tag] })] })] : []),
        ],
      }),
      ...rows,
    ],
  })

export const cxPromptKey = (text: unknown) => oneLine(text).slice(0, 100)

const cxEventCard = (ui: any, ev: CxEvent) => {
  const accent = ev.kind === 'context' ? C.purple : C.cyan
  const hits: CxHit[] = ev.ids.map((id, i) => ({ id, title: ev.titles[i] || '', type: ev.types[i] || '', project: ev.projects[i] || '', workspace: ev.workspaces[i] || '' }))
  const rows = hits.slice(0, CX_ROWS).map((h) => cxRow(ui.Text, h, accent, ev.kind === 'context' ? ev.project : ''))
  if (hits.length > CX_ROWS) rows.push(ui.Text({ wrap: 'truncate', color: C.dim, children: [`  + ${hits.length - CX_ROWS} más · memoria_get con el #id trae el detalle`] }))
  const n = `${hits.length} ${hits.length === 1 ? 'memoria' : 'memorias'}`
  const head = ev.kind === 'context' ? `cargó ${n} de ${ev.project}` : `trajo ${n} para este pedido`
  return cxCard(ui, accent, ev.kind === 'context' ? '◉' : '◈', head, `${ev.ws} · ${ev.ts.slice(11, 16)}`, rows)
}

const cxContextAt = new Map<string, string>()

const cxEventsFor = (text: string) => {
  const prompt = cxPromptKey(text)
  const mine = cxLog.events.filter((ev) => ev.session === sessionId && ev.ids.length)
  const out: CxEvent[] = []
  const ctx = mine.filter((ev) => ev.kind === 'context').at(-1)
  if (ctx && prompt) {
    const key = ctx.ts + ctx.ids.join(',')
    if (!cxContextAt.has(key)) cxContextAt.set(key, prompt)
    if (cxContextAt.get(key) === prompt) out.push(ctx)
  }
  const hint = mine.filter((ev) => ev.kind === 'hint' && ev.prompt && ev.prompt === prompt).at(-1)
  if (hint) out.push(hint)
  return out
}

const cxToolCard = (ui: any, calls: readonly any[]) => {
  const { verbs, read, saved } = cxCalls(calls)
  const live = calls.some((c) => c.isRunning)
  const failed = calls.some((c) => c.isErrored)
  const accent = failed ? C.red : saved.length ? C.lime : C.violet
  const glyph = live ? SPIN[frame % 4] : failed ? '✖' : saved.length ? '✚' : '⌕'
  const single = calls.length === 1
  const head = single ? verbs[0] || 'Cortex' : `${calls.length} consultas`
  const rows: any[] = []
  if (!single && verbs.length) rows.push(ui.Text({ wrap: 'truncate', color: C.muted, children: [verbs.join(' · ')] }))
  for (const h of saved) rows.push(cxRow(ui.Text, h, C.lime))
  for (const h of read.slice(0, CX_ROWS)) rows.push(cxRow(ui.Text, h, accent))
  if (read.length > CX_ROWS) rows.push(ui.Text({ wrap: 'truncate', color: C.dim, children: [`  + ${read.length - CX_ROWS} memorias más`] }))
  if (live && !rows.length) rows.push(ui.Text({ color: C.dim, children: ['consultando…'] }))
  const tag = read.length ? `${read.length} ${read.length === 1 ? 'memoria' : 'memorias'}` : ''
  return cxCard(ui, accent, glyph, head, tag, rows)
}

async function readCortexLog($: any) {
  if (cxLog.busy || !cxLog.path) return
  cxLog.busy = true
  try {
    const st = await $.fs.stat(cxLog.path).catch(() => undefined)
    if (!st) {
      const had = cxLog.events.length > 0 || !cxLog.missing
      cxLog = { ...cxLog, primed: true, line: 0, size: 0, mtime: 0, missing: true, events: [] }
      if (had && tab === 'cortex') $.ui.invalidate('ui.render')
      return
    }
    if (cxLog.primed && st.mtimeMs === cxLog.mtime && st.size === cxLog.size) return
    const reset = !cxLog.primed || st.size < cxLog.size
    stats.awkRuns++
    const r = await $.process.run(['sh', '-c', CX_AWK, 'sh', String(reset ? 1 : cxLog.line + 1), reset ? '1' : '0', cxLog.path], { timeoutMs: 5000 }).catch(() => undefined)
    if (r?.exitCode !== 0) return
    const rows = String(r.stdout || '').split('\n').filter(Boolean)
    const day = rows.shift() || ''
    const end = Number(rows.pop())
    if (!day || !Number.isFinite(end)) return
    let line = end
    const added: CxEvent[] = []
    for (const row of rows) {
      const tabAt = row.indexOf('\t')
      const nr = Number(row.slice(0, tabAt))
      try {
        const ev = cxEvent(JSON.parse(row.slice(tabAt + 1)))
        if (ev.ts.startsWith(day)) added.push(ev)
      } catch {
        if (nr === end) line = end - 1
      }
    }
    const kept = reset ? [] : cxLog.events.filter((ev) => ev.ts.startsWith(day))
    cxLog = { ...cxLog, primed: true, line, size: st.size, mtime: st.mtimeMs, day, missing: false, events: [...kept, ...added].slice(-5000) }
    if (added.length && (tab === 'cortex' || added.some((ev) => ev.session === sessionId && (ev.kind === 'context' || ev.kind === 'hint')))) $.ui.invalidate('ui.render')
  } finally {
    cxLog.busy = false
  }
}

async function ytSend($: any, cmds: any[][]) {
  const r = await $.process.run(['socat', '-t', '0.3', '-', `UNIX-CONNECT:${ytSock()}`], { stdin: cmds.map((c, i) => JSON.stringify({ command: c, request_id: i + 1 })).join('\n') + '\n', timeoutMs: 3000 })
  const out: Record<number, any> = {}
  for (const line of String(r?.stdout || '').split('\n')) {
    try {
      const j = JSON.parse(line)
      if (j.request_id) out[j.request_id] = j.error === 'success' ? j.data : undefined
    } catch {}
  }
  return cmds.map((_, i) => out[i + 1])
}

async function ytSearch($: any, q: string) {
  ytRecent = [q, ...ytRecent.filter((x) => x !== q)].slice(0, 5)
  await $.store.set('ytRecent', ytRecent).catch(() => undefined)
  await ytLoad($, `ytsearch25:${q}`, q)
}

async function ytLoad($: any, target: string, label: string) {
  yt = { ...yt, busy: true, err: '', query: label }
  $.ui.invalidate('ui.render')
  const account = target.startsWith(':') ? ['--cookies-from-browser', YT_COOKIES, '--playlist-end', '25'] : []
  const r = await $.process.run(['yt-dlp', ...account, target, '--flat-playlist', '-J', '--no-warnings'], { timeoutMs: 60000 }).catch((err: any) => ({ exitCode: 1, stdout: '', stderr: String(err) }))
  try {
    const entries = JSON.parse(String(r.stdout || '{}')).entries || []
    yt.results = entries.filter((e: any) => e?.id).map((e: any) => ({ id: String(e.id), title: String(e.title || e.id), ch: String(e.channel || e.uploader || ''), d: Number(e.duration) || 0 }))
    if (!yt.results.length) yt.err = 'sin resultados'
  } catch {
    yt.err = clip(String(r.stderr || 'no se pudo buscar').trim().split('\n').pop() || '', 60)
  }
  yt.busy = false
  $.ui.invalidate('ui.render')
}

async function ytResolve($: any, id: string) {
  const r = await $.process.run(['yt-dlp', '--cookies-from-browser', YT_COOKIES, '-f', 'bestaudio/best', '-g', '--no-warnings', `https://youtu.be/${id}`], { timeoutMs: 30000 }).catch(() => undefined)
  const direct = String(r?.stdout || '').trim().split('\n')[0] || ''
  // Si leer las cookies de Chrome falla (llavero roto o bloqueado), mpv resuelve el tema solo y sin
  // cookies: la URL directa que da yt-dlp sin cookies YouTube la rechaza con 403.
  ytCookiesOk = direct.startsWith('http') || !/Item does not exist|keyring|secretstorage|cookies/i.test(String(r?.stderr || ''))
  return direct.startsWith('http') ? direct : ''
}

async function ytRemember($: any, list: YtItem[], url = '', id = '') {
  let items: Record<string, YtItem> = {}
  try {
    items = JSON.parse((await $.fs.read(ytState()).catch(() => '')) || '{}').items || {}
  } catch {}
  for (const x of list) items[x.id] = x
  ytItems = items
  await $.fs.write(ytState(), JSON.stringify({ items }) + '\n').catch(() => undefined)
  if (url && id) await $.process.run(['bash', '-c', 'printf "%s\\t%s\\n" "$1" "$2" >> "$3"', 'nerv-yt-map', url, id, ytMapPath()], { timeoutMs: 5000 }).catch(() => undefined)
}

async function ytPlay($: any, i: number) {
  if (yt.now) return ytInsert($, yt.results[i], true)
  return ytStart($, yt.results.slice(i, i + 25))
}

async function ytStart($: any, list: YtItem[]) {
  if (!list.length) return
  ytStarting = Date.now()
  await $.fs.write(ytStartFile(), String(ytStarting)).catch(() => undefined)
  yt.queue = list
  yt.now = { idx: 0, title: list[0].title }
  $.ui.invalidate('ui.render')
  try {
    await ytSend($, [['quit']]).catch(() => undefined)
    await $.process.run(['bash', '-c', YT_KILL, 'nerv-yt-kill', ytSock()], { timeoutMs: 5000 }).catch(() => undefined)
    await $.process.run(['rm', '-f', ytMapPath()], { timeoutMs: 5000 }).catch(() => undefined)
    const direct = await ytResolve($, list[0].id)
    await ytRemember($, list, direct, list[0].id)
    await $.process
      .run(['setsid', '-f', 'mpv', '--no-video', '--no-terminal', '--volume=100', `--ytdl=${direct ? 'no' : 'yes'}`, `--input-ipc-server=${ytSock()}`, '--ytdl-format=bestaudio/best', ...(ytCookiesOk ? [`--ytdl-raw-options=cookies-from-browser=${YT_COOKIES}`] : []), direct || `https://youtu.be/${list[0].id}`], { timeoutMs: 5000 })
      .catch(() => undefined)
    if (list.length > 1) await $.process.run(['setsid', '-f', 'bash', '-c', YT_FILL, 'nerv-yt-fill', ytSock(), YT_COOKIES, ytMapPath(), ...list.slice(1).map((x) => x.id)], { timeoutMs: 5000 }).catch(() => undefined)
    if ((await ytWaitSock($)) && ytVideo) await ytVideoSet($, true)
  } finally {
    ytStarting = 0
    await $.process.run(['rm', '-f', ytStartFile()], { timeoutMs: 5000 }).catch(() => undefined)
  }
  $.ui.invalidate('ui.render')
}

async function ytWaitSock($: any) {
  for (let k = 0; k < 40; k++) {
    if (await $.fs.stat(ytSock()).catch(() => undefined)) return true
    await $.clock.sleep(250).catch(() => undefined)
  }
  return false
}

async function ytInsert($: any, item: YtItem | undefined, playNow: boolean) {
  if (!item || ytPend.has(item.id)) return
  if (!playNow && yt.now && yt.queue.slice((yt.now.idx || 0) + 1).some((x) => x.id === item.id)) {
    $.ui.toast(`«${clip(item.title, 28)}» ya está en la cola`)
    return
  }
  const elsewhere = Date.now() - ((await $.fs.stat(ytStartFile()).catch(() => undefined))?.mtimeMs || 0) < 30000
  ytPend.add(item.id)
  if (!yt.now && !ytStarting && !elsewhere) return ytStart($, [item]).finally(() => ytPend.delete(item.id))
  ytNote = playNow ? `poniendo «${clip(item.title, 28)}»…` : `sumando «${clip(item.title, 28)}» a la cola…`
  $.ui.invalidate('ui.render')
  try {
    const direct = await ytResolve($, item.id)
    await ytRemember($, [item], direct, item.id)
    if (ytStarting || elsewhere) await ytWaitSock($)
    const load = direct ? ['loadfile', direct, playNow ? 'insert-next' : 'append'] : ['loadfile', `https://youtu.be/${item.id}`, playNow ? 'insert-next' : 'append', -1, 'ytdl=yes']
    await ytSend($, playNow ? [load, ['playlist-next']] : [load]).catch(() => undefined)
  } finally {
    ytPend.delete(item.id)
    ytNote = ytPend.size ? ytNote : ''
  }
  await ytPoll($)
}

async function ytPoll($: any) {
  const alive = await $.fs.stat(ytSock()).catch(() => undefined)
  if (ytStarting && (!alive || Date.now() - ytStarting < 60000)) return
  if (!alive) {
    if (yt.now) ((yt.now = undefined), (yt.queue = []), $.ui.invalidate('ui.render'))
    return
  }
  const [pos, dur, pause, idx, aoVol, title, list, video] = await ytSend($, [['get_property', 'time-pos'], ['get_property', 'duration'], ['get_property', 'pause'], ['get_property', 'playlist-pos'], ['get_property', 'ao-volume'], ['get_property', 'media-title'], ['get_property', 'playlist'], ...(ytVideo ? [['get_property', YT_VIDEO_KEY]] : [])]).catch(() => [])
  const vol = typeof aoVol === 'number' ? aoVol : undefined
  if (idx === undefined && pause === undefined) {
    yt.now = undefined
    yt.queue = []
  } else {
    const mapStat = await $.fs.stat(ytMapPath()).catch(() => undefined)
    const stateStat = await $.fs.stat(ytState()).catch(() => undefined)
    const size = (mapStat?.size || 0) + (stateStat?.size || 0)
    if (size !== ytFilesSize) {
      ytFilesSize = size
      ytMap = {}
      for (const line of String((await $.fs.read(ytMapPath()).catch(() => '')) || '').split('\n')) {
        const [u, id] = line.split('\t')
        if (u && id) ytMap[u] = id
      }
      try {
        const st = JSON.parse((await $.fs.read(ytState()).catch(() => '')) || '{}')
        ytItems = st.items || {}
        ytLegacy = Array.isArray(st.queue) ? st.queue : []
      } catch {}
    }
    yt.queue = (Array.isArray(list) ? list : []).map((e: any, k: number) => {
      const f = String(e?.filename || '')
      const id = ytMap[f] || (f.match(/youtu\.be\/([\w-]{6,20})/) || [])[1] || ''
      return ytItems[id] || ytLegacy[k] || { id, title: e?.title || 'tema de la cola', ch: '', d: 0 }
    })
    yt.now = { pos, dur, pause, idx: Number(idx) || 0, vol, title }
    if (ytVideo) await ytVideoPoll($, video)
  }
  $.ui.invalidate('ui.render')
}

// La HYPRLAND_INSTANCE_SIGNATURE del entorno puede ser de una sesión vieja: vale la instancia que contesta.
let hyprSig = ''
let hyprTail: Promise<unknown> = Promise.resolve()
let hyprWaiting = 0
// De a uno por vez. Devuelve undefined si Hyprland no contesta o rechaza el pedido.
function hypr($: any, args: string[]): Promise<string | undefined> {
  hyprWaiting++
  const out = hyprTail.then(() => hyprRun($, args)).catch(() => undefined).finally(() => void hyprWaiting--)
  hyprTail = out
  return out
}
async function hyprRun($: any, args: string[]): Promise<string | undefined> {
  const run = (argv: string[]) => $.process.run(['hyprctl', ...argv], { timeoutMs: 3000 }).catch(() => undefined)
  if (!hyprSig) {
    let found: any[] = []
    try {
      found = JSON.parse((await run(['instances', '-j']))?.stdout || '[]')
    } catch {}
    for (const { instance } of found) if ((await run(['-i', instance, 'monitors', '-j']))?.exitCode === 0) hyprSig = instance
    if (!hyprSig) return undefined
  }
  const r = await run(['-i', hyprSig, ...args])
  if (r?.exitCode === 0) return String(r.stdout || '')
  hyprSig = ''
  return undefined
}
const hyprJson = async ($: any, what: string): Promise<any[]> => {
  try {
    return JSON.parse((await hypr($, [what, '-j'])) || '[]')
  } catch {
    return []
  }
}
const ytWinNow = async ($: any): Promise<YtRect | undefined> => {
  const c = (await hyprJson($, 'clients')).find((x) => x.class === YT_VIDEO_APP)
  return c && { x: c.at[0], y: c.at[1], w: c.size[0], h: c.size[1] }
}
const sameRect = (a?: YtRect, b?: YtRect) => !!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h

async function ytVideoToggle($: any) {
  const next = !ytVideo
  ytVideo = next
  $.ui.invalidate('ui.render')
  await Promise.all([savePrefs($, { ytVideo: next }), ytVideoSet($, next)])
}

// Los pedidos van en fila y gana el último: uno viejo se corta en cuanto llega otro.
let ytSetTurn = 0
let ytSetTail: Promise<void> = Promise.resolve()
function ytVideoSet($: any, on: boolean): Promise<void> {
  const mine = ++ytSetTurn
  const placed = !ytPlacing
  ytSetTail = ytSetTail.then(() => ytVideoApply($, on, placed, () => mine !== ytSetTurn)).catch(() => undefined)
  return ytSetTail
}

async function ytVideoApply($: any, on: boolean, placed: boolean, stale: () => boolean) {
  if (stale() || !(await $.fs.stat(ytSock()).catch(() => undefined))) return
  // El archivo del socket puede ser del reproductor anterior: se espera a que mpv conteste.
  let [pause, state] = [undefined, undefined] as any[]
  for (let k = 0; k < 40 && !stale(); k++) {
    ;[pause, state] = await ytSend($, [['get_property', 'pause'], ['get_property', YT_VIDEO_KEY]]).catch(() => [])
    if (pause !== undefined) break
    await $.clock.sleep(250).catch(() => undefined)
  }
  if (stale()) return
  const off = async () => {
    if (state !== undefined) await ytSend($, [['set_property', YT_VIDEO_KEY, 'off']]).catch(() => undefined)
  }
  if (!on) {
    const at = placed && state === 'on' ? await ytWinNow($) : undefined
    if (stale()) return
    if (at && !sameRect(at, ytWin)) void savePrefs($, { ytWin: (ytWin = at) })
    return off()
  }
  const monitors = await hyprJson($, 'monitors')
  if (stale()) return
  const rect = ytWinRect(monitors, ytWin)
  const m = monitors.find((x) => x.focused) || monitors[0]
  // Regla en memoria de Hyprland (no toca ~/.config/hypr): la ventana ya nace flotando, fija, sin foco y
  // sin barra. `move` es relativo al monitor con foco y no sale de él; `monitor` no sirve: se lleva el foco.
  const rule = rect && (await hypr($, ['eval', `hl.window_rule({ name = '${YT_VIDEO_APP}', match = { class = '^${YT_VIDEO_APP}$' }, float = true, pin = true, no_initial_focus = true, no_dim = true, opacity = '1 1', border_size = 0, tag = '-omarchy-titlebar', size = { ${rect.w}, ${rect.h} }, move = { ${rect.x - m.x}, ${rect.y - m.y} } })`]))
  if (stale()) return
  if (!rect || rule === undefined) {
    // Sin la regla la ventana entraría al mosaico y se llevaría el foco: mejor no abrirla.
    ytVideo = false
    await savePrefs($, { ytVideo: false })
    void ytWarn($, 'Hyprland no contesta: sigue sin video')
    return off()
  }
  await $.fs.remove(ytClosedPath()).catch(() => undefined)
  if (state === undefined) await $.fs.write(ytVideoPath(), ytVideoLua(YT_VIDEO_APP, YT_VIDEO_KEY, YT_COOKIES, ytMapPath(), ytClosedPath(), hyprSig)).catch(() => undefined)
  if (stale()) return
  await ytSend($, [['set_property', YT_VIDEO_KEY, 'on'], ...(state === undefined ? [['load-script', ytVideoPath()]] : [])]).catch(() => undefined)
  void ytVideoPlace($, rect, stale)
}

async function ytWarn($: any, text: string) {
  ytNote = text
  $.ui.invalidate('ui.render')
  await $.clock.sleep(6000).catch(() => undefined)
  if (ytNote === text) ytNote = ''
  $.ui.invalidate('ui.render')
}

// Si la ventana nació en otro lado (quedó guardada en otro monitor), la lleva a su lugar.
async function ytVideoPlace($: any, rect: YtRect, stale: () => boolean) {
  ytPlacing++
  try {
    for (let k = 0; k < 40 && ytVideo && !stale(); k++) {
      const at = await ytWinNow($)
      if (at) {
        const win = `window = 'class:^${YT_VIDEO_APP}$'`
        if (!sameRect(at, rect)) await hypr($, ['eval', `hl.dispatch(hl.dsp.window.resize({ x = ${rect.w}, y = ${rect.h}, ${win} })) hl.dispatch(hl.dsp.window.move({ x = ${rect.x}, y = ${rect.y}, ${win} }))`])
        return
      }
      await $.clock.sleep(250).catch(() => undefined)
    }
  } finally {
    ytPlacing--
  }
}

// Con la solapa a la vista: guarda el lugar cuando la ventana se queda quieta (dos lecturas iguales).
let ytWinSeen: YtRect | undefined
async function ytVideoPoll($: any, state: unknown) {
  if (state !== 'on' || ytPlacing || hyprWaiting) return
  const turn = ytSetTurn
  const at = await ytWinNow($)
  const still = sameRect(at, ytWinSeen)
  ytWinSeen = at
  if (!still || turn !== ytSetTurn || ytPlacing || sameRect(at, ytWin)) return
  ytWin = at
  await savePrefs($, { ytWin })
}

// La ventana se cerró, con cualquier solapa a la vista: se apaga el chip y se guarda dónde estaba.
async function ytVideoClosed($: any) {
  const turn = ytSetTurn
  if (!(await $.fs.stat(ytClosedPath()).catch(() => undefined))) return
  let at: any
  try {
    at = JSON.parse(await $.fs.read(ytClosedPath()))
  } catch {}
  if (turn !== ytSetTurn || !ytVideo) return
  ytVideo = false
  if (at?.w) ytWin = at
  $.ui.invalidate('ui.render')
  await savePrefs($, { ytVideo: false, ...(at?.w ? { ytWin: at } : {}) })
  await $.fs.remove(ytClosedPath()).catch(() => undefined)
}

async function ytThumbFor($: any, id: string) {
  if (ytThumb[id] || !/^[\w-]{6,20}$/.test(id)) return
  ytThumb[id] = 'loading'
  if (await $.fs.stat(ytThumbPath(id)).catch(() => undefined)) ytThumb[id] = 'ok'
  else {
    const r = await $.process
      .run(['bash', '-c', 'mkdir -p "$1" && { curl -fsSL -m 15 "https://i.ytimg.com/vi/$2/maxresdefault.jpg" -o "$1/$2.jpg" || curl -fsSL -m 15 "https://i.ytimg.com/vi/$2/mqdefault.jpg" -o "$1/$2.jpg"; } && magick "$1/$2.jpg" -resize 640x360^ -gravity center -extent 640x360 "$1/$2-640.png" && rm -f "$1/$2.jpg"', 'nerv-thumb', `${home}/.cache/nerv/yt`, id], { timeoutMs: 30000 })
      .catch(() => undefined)
    ytThumb[id] = r?.exitCode === 0 ? 'ok' : 'fail'
  }
  $.ui.invalidate('ui.render')
}

// "limpiar cola": además de vaciar la lista hay que cortar la carga del resto de los temas,
// que si no los sigue agregando de a uno durante un rato.
async function ytClear($: any) {
  await $.process.run(['bash', '-c', YT_STOP_FILL, 'nerv-yt-stop-fill'], { timeoutMs: 5000 }).catch(() => undefined)
  await ytCtl($, ['playlist-clear'])
}

async function ytCtl($: any, cmd: any[]) {
  await ytSend($, [cmd]).catch(() => undefined)
  await ytPoll($)
}

async function refreshNodd($: any) {
  if (!home || !sessionId) return
  const raw = await $.fs.read(`${home}/.local/state/nodd/sessions/${sessionId}.json`).catch(() => undefined)
  try {
    nodd = typeof raw === 'string' ? JSON.parse(raw) : undefined
  } catch {
    nodd = undefined
  }
}

async function noddCmd($: any, args: string) {
  await $.command.run({ command: 'nodd', args }).catch((err: any) => $.ui.toast(`nodd: ${clip(String(err?.message || err), 70)}`))
  await refreshNodd($)
  $.ui.invalidate('ui.render')
}

const GATE_INFO: Record<string, string> = {
  authorize: 'frena escrituras si declaraste read-only',
  classify: 'pide nodd_declare antes de escribir',
  track: 'no deja tocar .nodd/ a mano',
  delegate: 'pide delegar tras mucho trabajo propio',
  evidence: 'tilda una tarea sólo si vio pasar el runner',
  promotion: 'escala a /forge si el runner falla 2 veces',
}

async function viaInbox($: any, mod: string, args: string): Promise<string | false> {
  const sid = home ? await $.session.id().catch(() => '') : ''
  if (!sid) return false
  const path = `${home}/.local/state/${mod}/inbox-${sid}.json`
  const id = `${now()}-${Math.random().toString(36).slice(2, 8)}`
  try {
    await $.fs.write(path, JSON.stringify({ id, args, at: now() }) + '\n')
  } catch {
    return false
  }
  for (let i = 0; i < 15; i++) {
    await $.clock.sleep(100)
    try {
      const back = JSON.parse(String((await $.fs.read(path).catch(() => '')) || '{}'))
      if (back.id === id && back.done) return String(back.text ?? '')
    } catch {}
  }
  return false
}

async function forgeCmd($: any, args: string, announce = false) {
  let text = await viaInbox($, 'forge', args)
  if (text === false) text = String(((await $.command.run({ command: 'forge', args }).catch((err: any) => ({ text: `⚠ ${err?.message || err}` }))) as any)?.text || '')
  if (text && (announce || /^(⚠|no se)/.test(text))) $.ui.toast(`forge: ${clip(text, 70)}`)
  await refreshForge($)
  $.ui.invalidate('ui.render')
}

async function askProfileName($: any) {
  const taken = Object.keys(forge?.profiles || {})
  const base = String(forge?.profile || 'custom').replace(/^zero:/, '')
  let suggestion = base === 'custom' ? 'mio' : `${base}-mio`
  for (let i = 2; taken.includes(suggestion); i++) suggestion = `${base === 'custom' ? 'mio' : `${base}-mio`}-${i}`
  const pick = await $.ui
    .ask('¿Cómo se llama el perfil nuevo? Copia los modelos y efforts de ahora. Escribí el nombre en «Other» o usá el sugerido.', { options: [suggestion, 'Cancelar'], header: 'forge' })
    .catch(() => 'Cancelar')
  const name = String(pick || '').trim()
  if (!name || name === 'Cancelar') return
  await forgeCmd($, `profile new ${name}`, true)
}

async function confirmDelete($: any, name: string) {
  const pick = await $.ui.ask(`¿Borrar el perfil ${name}? No se puede deshacer.`, { options: ['Borrar', 'Cancelar'], header: 'forge' }).catch(() => 'Cancelar')
  if (pick === 'Borrar') await forgeCmd($, `profile delete ${name}`, true)
}

const FORGE_STATUS: Record<string, [string, string]> = {
  running: ['OPERANDO', 'lime'],
  paused: ['EN PAUSA', 'amber'],
  pasa: ['PASA ✔', 'lime'],
  'no-verificado': ['NO VERIFICADO', 'amber'],
  falló: ['FALLÓ', 'red'],
  parado: ['PARADO', 'muted'],
}

const tok = (n: number) => (!n ? '0' : n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n))
const bare = (id: string) => String(id || '').replace(/^[^/]+\//, '')
const claudeName = (id: string) => {
  const m = /^claude-(opus|sonnet|haiku|fable)-(\d+)(?:-(\d))?(?:-\d{8})?$/.exec(id)
  return m ? `Claude ${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}${m[3] ? '.' + m[3] : ''}` : id
}
const acctOf = (id: string) => (groupOf(id) === 'claude' ? String(forge?.accounts?.claude || '') : groupOf(id))
const isWork = (id: string) => (forge?.work || []).includes(groupOf(id))
const baseName = (id: string) => {
  const a = acctOf(id)
  const l = forge?.labels?.[id] || claudeName(bare(id))
  return a && l.endsWith(` · ${a}`) ? l.slice(0, -(a.length + 3)) : l
}
const nice = (id: string) => (acctOf(id) ? `${baseName(id)} · ${acctOf(id)}` : baseName(id))
const fitModel = (id: string, width: number) => {
  const a = acctOf(id)
  if (!a) return clip(baseName(id), width)
  const room = Math.max(4, width - a.length - 3)
  const base = baseName(id).length > room ? baseName(id).replace(/^Claude /, '') : baseName(id)
  return `${clip(base, room)} · ${a}`
}
const FACTORY_ORDER = ['turbo', 'barato', 'equilibrado', 'calidad', 'solo-claude', 'openai', 'gemini', 'open-source']
const EFFORT_SHORT: Record<string, string> = { auto: 'auto', off: 'off', minimal: 'min', low: 'low', medium: 'med', high: 'high', xhigh: 'xhigh' }
const groupOf = (id: string) => (['haiku', 'sonnet', 'opus', 'fable'].includes(id) || /^claude-/.test(id) ? 'claude' : id.includes('/') ? id.split('/')[0] : 'cpam')

// ── MODELOS: catálogo del CPAM (CLIProxyAPI local) agrupado por prefijo de cuenta ──
const CPAM_URL = 'http://127.0.0.1:8317'
export const MDL_BROKEN: Record<string, string> = { 'nan/glm5.3-flash': 'timeout', 'nan/mimo-v2.6-flash': 'timeout', 'nan/qwen3.6': 'timeout', 'nan/minimax-h3': '401', 'refuseless/glm-5.3-flash-abliterated': '503' }
export type MdlGroup = { key: string; label: string; prefix: string; models: string[] }
export const mdlSplit = (id: string) => {
  const i = id.indexOf('/')
  return i > 0 ? { prefix: id.slice(0, i), name: id.slice(i + 1) } : { prefix: '', name: id }
}
const mdlFamily = (name: string) => (/^claude/.test(name) ? 'claude' : /^(gpt|codex|o\d)/.test(name) ? 'gpt' : /^glm/.test(name) ? 'glm' : /^gemini/.test(name) ? 'gemini' : 'otros')
// Por qué un modelo sale apagado: roto conocido, o no es de chat (imágenes, revisor de codex).
export const mdlDim = (id: string) => MDL_BROKEN[id] || (/image|auto-review/.test(mdlSplit(id).name) ? 'no chat' : '')
const FAMILY_LABEL: Record<string, string> = { claude: 'Claude', gpt: 'Codex/GPT', glm: 'GLM', gemini: 'Gemini', otros: 'Otros' }
const mdlRank = (g: { key: string; prefix: string }) => {
  if (g.prefix === 'nan') return 0
  if (!g.prefix) return 1 + Object.keys(FAMILY_LABEL).indexOf(g.key)
  const ag = /^ag(\d*)$/.exec(g.prefix)
  if (ag) return 10 + Number(ag[1] || 1)
  if (g.prefix === 'mw') return 2
  return g.prefix === 'wibond' ? 99 : g.prefix === 'masia' ? 98 : 50
}
export const mdlGroups = (ids: readonly string[], emails: Record<string, string> = {}): MdlGroup[] => {
  const by = new Map<string, MdlGroup>()
  for (const id of ids) {
    const { prefix, name } = mdlSplit(id)
    const key = prefix ? 'p:' + prefix : mdlFamily(name)
    if (!by.has(key)) {
      const who = emails[prefix] ? ' · ' + emails[prefix].split('@')[0] : ''
      const label = prefix === 'nan' ? 'NaN' : prefix === 'ds' ? 'DeepSeek (API oficial)' : prefix === 'refuseless' ? 'Refuseless (abliterated)' : prefix === 'mw' ? 'MWAPI (Claude)' : prefix === 'wibond' ? 'Wibond (trabajo)' : prefix === 'masia' ? 'MásIA (trabajo)' : prefix === 'gemini-pago' ? 'Gemini API (paga)' : prefix === 'gapi' ? 'Gemini API (gratis)' : /^ag\d*$/.test(prefix) ? `Google ${prefix}${who}` : prefix ? prefix + who : FAMILY_LABEL[key] || key
      by.set(key, { key: prefix ? prefix : key, label, prefix, models: [] })
    }
    by.get(key)!.models.push(id)
  }
  const out = [...by.values()]
  for (const g of out) g.models.sort()
  return out.sort((a, b) => mdlRank(a) - mdlRank(b) || a.key.localeCompare(b.key))
}
export const mdlFilter = (groups: readonly MdlGroup[], q: string): MdlGroup[] => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return [...groups]
  return groups
    .map((g) => ({ ...g, models: g.models.filter((id) => words.every((x) => `${g.label} ${id}`.toLowerCase().includes(x))) }))
    .filter((g) => g.models.length)
}
// El comando que se tipea en la tab nueva de herdr: reanuda esta conversación (fork, así no
// pisa el transcript de la sesión que sigue abierta) por el CPAM con `id`, o sin `id` vuelve
// directo a Anthropic. La api-key nunca va acá: la lee el apiKeyHelper en runtime.
// Contexto de los modelos openai-compatibility del config.yaml del CPAM: "prefix/name" -> tokens.
// Sólo lee `prefix:` y las filas `{ name: ..., max-context-length: N }` (nunca las api-keys).
export const cpamContexts = (yaml: string) => {
  const out: Record<string, number> = {}
  let prefix = ''
  for (const line of yaml.split('\n')) {
    const p = line.match(/^\s*prefix:\s*"?([\w.-]+)"?\s*$/)
    if (p) prefix = p[1]
    const m = line.match(/name:\s*"?([\w.:-]+)"?.*max-context-length:\s*(\d+)/)
    if (m) out[prefix ? `${prefix}/${m[1]}` : m[1]] = Number(m[2])
  }
  return out
}
// `fork: false` es para reabrir en el mismo pane: el proceso viejo ya salió, así que se retoma la
// misma conversación. `extra` son los flags del arranque original, ya entrecomillados (keepFlags).
export const mdlLaunchCmd = (o: { id?: string; sid?: string; keyHelper: string; configDir?: string; ctx?: number; fork?: boolean; extra?: string }) => {
  const safe = (s: string) => /^[\w.@:/+-]+$/.test(s)
  if ((o.sid && !safe(o.sid)) || !safe(o.keyHelper) || (o.id && !safe(o.id)) || (o.configDir && !safe(o.configDir))) return ''
  const cfg = o.configDir ? ` CLAUDE_CONFIG_DIR=${o.configDir}` : ''
  const extra = o.extra ? ' ' + o.extra : ''
  // Sin sid (la conversación todavía no tiene transcript): sesión nueva con ese modelo.
  const resume = o.sid ? ` --resume ${o.sid}${o.fork === false ? '' : ' --fork-session'}` : ''
  if (!o.id) return `env -u ANTHROPIC_BASE_URL -u ANTHROPIC_MODEL -u ANTHROPIC_API_KEY -u ANTHROPIC_AUTH_TOKEN -u CLAUDE_CODE_MAX_CONTEXT_TOKENS${cfg} claude${extra}${resume}`
  // Claude Code asume 200k para un id que no conoce: se le declara el contexto real.
  const ctx = o.ctx && Number.isInteger(o.ctx) && o.ctx > 0 ? ` CLAUDE_CODE_MAX_CONTEXT_TOKENS=${o.ctx}` : ''
  return `env -u ANTHROPIC_API_KEY -u ANTHROPIC_AUTH_TOKEN -u ANTHROPIC_MODEL${cfg}${ctx} ANTHROPIC_BASE_URL=${CPAM_URL} claude --settings '{"apiKeyHelper":"${o.keyHelper}"}'${extra}${resume} --model ${o.id}`
}
// Flags del arranque original que se repiten al reabrir acá (--permission-mode, --plugin-dir…).
// Sesión, modelo y settings los pone mdlLaunchCmd; cada valor va con comilla simple de fish.
const KEEP_DROP_VAL = new Set(['--resume', '-r', '--session-id', '--model', '--settings'])
const KEEP_DROP = new Set(['--fork-session', '--continue', '-c'])
export const keepFlags = (argv: readonly string[]) => {
  const out: string[] = []
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i]!
    if (KEEP_DROP_VAL.has(a)) {
      i++
      continue
    }
    if (KEEP_DROP.has(a) || /^--(resume|session-id|model|settings)=/.test(a)) continue
    out.push("'" + a.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'")
  }
  return out.join(' ')
}
// Lo escrito en el prompt de Claude, leído de la pantalla del pane ('' = vacío). Después de ❯ va
// un espacio duro (\xa0); "Try …" es el placeholder del prompt vacío. La barra NERV va a la derecha
// del mismo renglón, detrás de un │.
export const promptDraft = (screen: string) => {
  const line = screen.split('\n').reverse().find((l) => l.trim().startsWith('❯'))
  if (line === undefined) return '?'
  const text = line.split('│')[0]!.replace(/\xa0/g, ' ').trim().slice(1).trim()
  return text.startsWith('Try "') ? '' : text
}
// Corre suelto (setsid) para sobrevivir al /exit: espera mientras claude siga vivo (sin tope fijo
// de 10 s, por si quedó un turno encolado antes del /exit) y apenas el pane vuelve a la shell tipea
// el comando. Si el pane desaparece o falla 10 s seguidos sin ver claude ni shell, sale sin tocar nada.
// Con 'hc' de 3er argumento es una terminal de la Herdr app (herdr-core): usa `hc`.
const RELAUNCH_PY = `# nerv-relaunch
import json,subprocess,sys,time
pane,cmd=sys.argv[1],sys.argv[2]
hc=sys.argv[3:]==['hc']
def state():
    try:
        if hc:
            r=subprocess.run(['hc','get',pane,'--json'],capture_output=True,text=True,timeout=5)
            ps=[json.loads(r.stdout).get('foreground') or {}]
        else:
            r=subprocess.run(['herdr','pane','process-info','--pane',pane],capture_output=True,text=True,timeout=5)
            ps=json.loads(r.stdout)['result']['process_info']['foreground_processes']
        if bool(ps) and all(p.get('name') in ('fish','bash','zsh','sh') for p in ps):
            return 'shell'
        if any(p.get('name')=='claude' for p in ps):
            return 'claude'
        return 'other'
    except Exception:
        return 'err'
idle=0
while idle<40:
    time.sleep(0.25)
    st=state()
    if st=='shell':
        subprocess.run(['hc','send',pane,cmd] if hc else ['herdr','pane','run',pane,cmd],capture_output=True,timeout=10)
        break
    idle=0 if st=='claude' else idle+1
`
// Limpia el ayudante RELAUNCH_PY de este pane si /exit falló y el proceso nunca cerró.
const RELAUNCH_KILL = 'for p in $(pgrep -x python3); do tr "\\0" "\\n" </proc/$p/cmdline 2>/dev/null | grep -qF "# nerv-relaunch" && tr "\\0" "\\n" </proc/$p/cmdline 2>/dev/null | grep -qx -- "$1" && kill "$p"; done; true'
// Dónde guarda Claude Code el transcript: projects/<cwd con todo lo no alfanumérico -> '-'>/<sid>.jsonl
export const transcriptPath = (base: string, cwd: string, sid: string) => `${base}/projects/${cwd.replace(/[^a-zA-Z0-9]/g, '-')}/${sid}.jsonl`

// ── Línea NERV bajo el prompt: cuenta, modelo, contexto y datos de un vistazo ──
// Cuenta de la sesión. Por el CPAM: el prefijo del modelo (gon/, wibond/, ds/, ag3/…) y su
// email (de los json de auth del CPAM). Directa: el config dir de Claude Code (personal = ~/.claude).
// Sin prefijo, `auto` es la cuenta que elegiría el CPAM (inferida, por eso va con →).
export const acctBadge = (o: { model: string; cpam: boolean; configDir: string; home: string; emails: Record<string, string>; directEmail?: string; auto?: { prefix: string; email: string } }) => {
  const local = (m?: string) => clip(String(m || '').split('@')[0], 14)
  if (o.cpam) {
    const prefix = /^([\w.-]+)\//.exec(o.model || '')?.[1] || ''
    if (!prefix && o.auto) {
      const who = '→' + [o.auto.prefix, local(o.auto.email)].filter(Boolean).join('·')
      return { who, tag: 'CPAM' as const, warn: /wibond/i.test(o.auto.prefix + ' ' + o.auto.email) }
    }
    const email = prefix ? o.emails[prefix] || '' : ''
    const who = prefix ? (email ? `${prefix}·${local(email)}` : prefix) : 'default'
    return { who, tag: 'CPAM' as const, warn: /wibond|masia/i.test(prefix + ' ' + email) }
  }
  const dir = (o.configDir || '').replace(/\/+$/, '')
  const name = !dir || dir === `${o.home}/.claude` ? 'personal' : dir.split('/').pop()!.replace(/^\.?claude-?/i, '').toLowerCase() || 'personal'
  const who = o.directEmail ? `${name}·${local(o.directEmail)}` : name
  return { who, tag: 'ANTHROPIC' as const, warn: /wibond/i.test(name + ' ' + (o.directEmail || '')) }
}
// Ventana de contexto: CLAUDE_CODE_MAX_CONTEXT_TOKENS si está, si no la que reporta la sesión,
// si no la del config del CPAM, si no 200k.
export const ctxTotal = (o: { env?: string; window?: number; cpam?: number }) => {
  const env = Number(o.env)
  if (Number.isInteger(env) && env > 0) return env
  if (o.window && o.window > 0) return o.window
  if (o.cpam && o.cpam > 0) return o.cpam
  return 200000
}
export const kfmt = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(n % 1e6 ? 1 : 0)}M` : n >= 1000 ? `${Math.round(n / 1000)}K` : String(Math.round(n)))
// ▰▰▰▱▱ + umbrales: ok < 60%, warn < 85%, hot desde 85% (donde arranca el auto-compact).
export const ctxGauge = (tokens: number | undefined, total: number, cells = 5) => {
  if (tokens === undefined || !(total > 0)) return { bar: '▱'.repeat(cells), pct: undefined as number | undefined, level: 'idle' as const, text: `–/${kfmt(total)}` }
  const pct = Math.max(0, Math.min(100, Math.round((tokens / total) * 100)))
  const on = Math.min(cells, Math.ceil((pct / 100) * cells))
  const level = pct >= 85 ? ('hot' as const) : pct >= 60 ? ('warn' as const) : ('ok' as const)
  return { bar: '▰'.repeat(on) + '▱'.repeat(cells - on), pct, level, text: `${kfmt(tokens)}/${kfmt(total)} ${pct}%` }
}
// claude-opus-5-5[1m] → OPUS 5.5 [1M]; un id de otro proveedor queda como está (sin el prefijo).
export const shortModel = (id: string) => {
  const b = String(id || '').replace(/^[^/]+\//, '')
  const ctx = /\[(\w+)\]$/.exec(b)?.[1]
  const m = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?$/.exec(b.replace(/\[.*\]$/, ''))
  const name = m ? `${m[1].toUpperCase()} ${m[2]}${m[3] ? '.' + m[3] : ''}` : b.replace(/\[.*\]$/, '') || '—'
  return ctx ? `${name} [${ctx.toUpperCase()}]` : name
}
// Ancho en celdas: katakana/kanji/fullwidth ocupan 2.
export const cellWidth = (s: string) => {
  let w = 0
  for (const ch of s) w += /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1
  return w
}
export type StatusSeg = { id: string; prio: number; parts: [string, string, boolean?][] }
export const STATUS_SEP = ' ⟋ '
// Entra en `cols`: se descartan primero los de menor prioridad, el orden se mantiene.
export const fitSegs = (segs: readonly StatusSeg[], cols: number) => {
  const w = (s: StatusSeg) => s.parts.reduce((n, p) => n + cellWidth(p[0]), 0)
  const kept = [...segs]
  const total = () => kept.reduce((n, s) => n + w(s), 0) + Math.max(0, kept.length - 1) * cellWidth(STATUS_SEP)
  while (kept.length > 1 && total() > cols) {
    const low = kept.reduce((a, b) => (b.prio < a.prio ? b : a))
    kept.splice(kept.indexOf(low), 1)
  }
  return kept
}

let mdl: { ids: string[]; emails: Record<string, string>; at: number; err: string; busy: boolean } = { ids: [], emails: {}, at: 0, err: '', busy: false }
let mdlCpam = false
// Cuota de MásIA (clave de trabajo). La consulta la barra de cuotas (ai-usage-notch) y la deja en su
// cache como "Saldo <queda>/<tope>"; acá sólo se lee, para no repetir ni la clave ni el pedido.
export const masiaQuota = (cache: any) => {
  const c = cache?.['másia']
  const row = c?.rows?.[0]
  const m = /^Saldo ([\d.]+)\/([\d.]+)$/.exec(String(row?.[0] ?? ''))
  if (!m) return undefined
  const d = new Date(typeof row[2] === 'string' ? row[2] : NaN)
  return { left: Number(m[1]), top: Number(m[2]), pct: Math.max(0, Math.min(100, Number(row[1]) || 0)), reset: isNaN(+d) ? '' : `${d.getDate()}/${d.getMonth() + 1}` }
}
let mdlMasia: ReturnType<typeof masiaQuota>
const QUOTA_CACHE = '$HOME/.cache/waybar-ai-usage-cache.json'
let mdlQuery = ''
let mdlPick = ''
let mdlNote = ''
// A qué modelo se refiere mdlNote: se muestra en su grupo, donde se hizo click ('' = arriba).
let mdlNoteFor = ''
let mdlPending = ''
let mdlStepOverride = ''
let mdlPrevModel = ''
let mdlGen = 0
type PendingRelaunch = { kind: 'model' | 'account'; id: string; acctId?: string; label: string; sid?: string }
let pendingRelaunch: PendingRelaunch | undefined
let pendingWait: '' | 'abort' | 'draft' = ''
let flushBusy = false
let mdlSig = ''
let directEmail = ''
let ctxEnv = ''
let cpamCtx: Record<string, number> = {}

// Los segmentos de la línea bajo el prompt, en orden; `prio` alto = se queda en terminales angostas.
const statusSegs = (): StatusSeg[] => {
  const a = acctBadge({ model, cpam: mdlCpam, configDir, home, emails: mdl.emails, directEmail, auto: cpamAutoAcct(cpamAuto.files, model, cpamModelIds()) })
  const ctx = ctxGauge(usage?.context?.tokens, ctxTotal({ env: ctxEnv, window: usage?.context?.window, cpam: cpamCtx[model] }))
  const hue = ctx.level === 'hot' ? C.red : ctx.level === 'warn' ? C.amber : ctx.level === 'ok' ? C.lime : C.dim
  const pendAcct = pendingRelaunch?.kind === 'account' ? pendingRelaunch.acctId : undefined
  const pendMdl = pendingRelaunch?.kind === 'model' ? pendingRelaunch.label : mdlPending ? shortModel(mdlPending) : ''
  const segs: StatusSeg[] = [
    { id: 'nerv', prio: 9, parts: [['ネルフ', C.purple, true]] },
    {
      id: 'acct',
      prio: 8,
      parts: [
        ['◆ ', C.violet],
        [(a.warn ? '⚠ ' : '') + a.who, a.warn ? C.amber : C.text, a.warn],
        [' ' + a.tag, a.tag === 'CPAM' ? C.lime : C.cyan, true],
        ...(pendAcct ? [[` →${acctName(pendAcct)} pendiente`, C.amber] as [string, string]] : []),
      ],
    },
    { id: 'model', prio: 6, parts: [[pendMdl || shortModel(model), pendMdl ? C.amber : C.text, true], ...(pendMdl ? [[' pendiente', C.amber] as [string, string]] : [])] },
    { id: 'ctx', prio: 7, parts: [['SYNC ', C.muted], [ctx.bar + ' ', hue], [ctx.text, hue]] },
  ]
  const lvl = effortLevel()
  if (lvl) segs.push({ id: 'effort', prio: 4, parts: [['EFFORT ', C.muted], [effortName(), hex(EFFORTS[lvl - 1].hue)], ...(effortPending ? [[' pendiente', C.amber] as [string, string]] : [])] })
  if (branch) segs.push({ id: 'git', prio: 3, parts: [['⎇ ' + clip(branch, 24), C.cyan], ...(gitInfo.dirty ? [[` ●${gitInfo.dirty}`, C.amber] as [string, string]] : [])] })
  const five = pct('five_hour')
  if (typeof five === 'number') segs.push({ id: 'five', prio: 2, parts: [['5H ', C.muted], [`${Math.round(five)}%`, heat(five)]] })
  const usd = usage?.cost?.usd
  if (typeof usd === 'number' && usd > 0) segs.push({ id: 'cost', prio: 1, parts: [[`$${usd.toFixed(2)}`, C.muted]] })
  return segs
}

// Firma de las cuentas del CPAM: json de auth + su prefix, y mtime/size del config.yaml (nunca tokens).
export const cpamSig = (auth: readonly { name: string; prefix?: string }[], conf?: { mtimeMs?: number; size?: number }) =>
  auth.map((a) => `${a.name}=${a.prefix || ''}`).sort().join(',') + `|${conf?.mtimeMs ?? 0}:${conf?.size ?? 0}`

// Cuenta claude del CPAM que puede atender ahora: habilitada, disponible y sin cooldown vigente
// para `base` (un cooldown sin modelo cubre a todos; sin fecha, se toma como vigente).
const cpamLive = (f: any, base: string, at: number) =>
  (f?.type || f?.provider) === 'claude' && !f.disabled && f.status !== 'disabled' && !f.unavailable &&
  !(Array.isArray(f.cooldowns) ? f.cooldowns : []).some((c: any) => {
    if (c?.model && c.model !== base) return false
    const until = Date.parse(String(c?.cooldown_until || c?.next_retry_after || ''))
    return Number.isNaN(until) || until > at
  })
// Con un modelo Claude sin prefijo el CPAM (fill-first) usa la cuenta claude viva de mayor priority
// que tenga el modelo (`models`: ids por json de auth; sin dato no se descarta). Qué cuenta ligó
// session-affinity a la sesión su API no lo expone: esto es la inferencia.
export const cpamAutoAcct = (files: readonly any[], model: string, models: Record<string, readonly string[]> = {}, at = Date.now()) => {
  const base = String(model || '').replace(/\[.*\]$/, '')
  if (!/^claude-/.test(base)) return undefined
  const f = files
    .filter((f) => cpamLive(f, base, at) && (!models[f.name] || models[f.name]!.includes(base)))
    .sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0))[0]
  return f ? { prefix: String(f.prefix || ''), email: String(f.email || f.account || '') } : undefined
}

// auth-files del management del CPAM (≤ 1 consulta cada 30 s) + modelos de cada cuenta claude
// (cada 5 min). La management key se lee adentro del sh y va a curl por stdin: no queda en ps ni en pantalla.
let cpamAuto: { at: number; busy: boolean; files: any[]; models: Record<string, { ids: string[]; at: number }> } = { at: 0, busy: false, files: [], models: {} }
const CPAM_MGMT = `K=$(sed -n 's/^management-key=//p' "$HOME/.cli-proxy-api/keys.txt"); mg() { printf 'Authorization: Bearer %s\\n' "$K" | curl -s -m 4 -H @- "${CPAM_URL}/v0/management/$1"; }`
async function refreshCpamAuto($: any) {
  if (!mdlCpam || !home || cpamAuto.busy || now() - cpamAuto.at < 30000 || /^[\w.-]+\//.test(model)) return
  cpamAuto.busy = true
  cpamAuto.at = now()
  try {
    const before = JSON.stringify(cpamAutoAcct(cpamAuto.files, model, cpamModelIds()))
    const r = await $.process.run(['sh', '-c', `${CPAM_MGMT}; mg auth-files`], { timeoutMs: 6000 }).catch(() => undefined)
    const files = r?.exitCode === 0 ? JSON.parse(r.stdout || '{}')?.files : undefined
    if (!Array.isArray(files)) return
    const stale = files.filter((f: any) => cpamLive(f, '', now()) && f.name && now() - (cpamAuto.models[f.name]?.at || 0) > 300000).map((f: any) => String(f.name))
    if (stale.length) {
      const m = await $.process
        .run(['sh', '-c', `${CPAM_MGMT}; for n; do mg "auth-files/models?name=$n" | tr -d '\\n'; echo; done`, 'sh', ...stale], { timeoutMs: 10000 })
        .catch(() => undefined)
      const lines = m?.exitCode === 0 ? String(m.stdout || '').split('\n') : []
      stale.forEach((name: string, i: number) => {
        try {
          const ids = ((JSON.parse(lines[i] || '')?.models || []) as any[]).map((x) => String(x?.id || '')).filter(Boolean)
          cpamAuto.models[name] = { ids, at: now() }
        } catch {}
      })
    }
    cpamAuto.files = files
    if (JSON.stringify(cpamAutoAcct(cpamAuto.files, model, cpamModelIds())) !== before) $.ui.invalidate('ui.render')
  } catch {
  } finally {
    cpamAuto.busy = false
  }
}
const cpamModelIds = () => Object.fromEntries(Object.entries(cpamAuto.models).map(([k, v]) => [k, v.ids]))

async function cpamScan($: any) {
  const dir = `${home}/.cli-proxy-api`
  const auth: { name: string; prefix: string; email: string }[] = []
  for (const f of ((await $.fs.list(dir).catch(() => [])) as any[]).filter((f) => /\.json$/.test(f.name))) {
    try {
      const j = JSON.parse((await $.fs.read(`${dir}/${f.name}`).catch(() => '')) || '{}')
      auth.push({ name: f.name, prefix: String(j?.prefix || ''), email: String(j?.email || '') })
    } catch {}
  }
  return { auth, sig: cpamSig(auth, await $.fs.stat(`${dir}/config.yaml`).catch(() => undefined)) }
}

// Si cambió el set de cuentas/prefijos del CPAM, la lista cacheada de modelos ya no vale: se relee.
async function cpamWatch($: any) {
  if (!home || mdl.busy || !mdlSig) return
  if ((await cpamScan($)).sig !== mdlSig) void refreshModels($, true)
}

let mdlReq: Promise<void> | undefined
async function refreshModels($: any, force = false) {
  if (mdlReq) return mdlReq
  if (!home || (!force && now() - mdl.at < 300000 && mdl.ids.length)) return
  mdl.busy = true
  mdlReq = (async () => {
    try {
      mdlCpam = /:8317\b/.test(String((await $.env.get('ANTHROPIC_BASE_URL').catch(() => '')) || ''))
      if (!mdl.ids.length) {
        const cached: any = await $.store.get('mdlCache').catch(() => undefined)
        if (cached?.ids?.length) mdl = { ...mdl, ids: cached.ids, emails: cached.emails || {}, at: cached.at || 0 }
      }
      const scan = await cpamScan($)
      const r = await $.process
        .run(['sh', '-c', `curl -s -m 8 -H "Authorization: Bearer $("$HOME/.local/bin/claude-go-key")" ${CPAM_URL}/v1/models`], { timeoutMs: 12000 })
        .catch(() => undefined)
      const ids = r?.exitCode === 0 ? [...new Set(((JSON.parse(r.stdout || '{}')?.data || []) as any[]).map((x) => String(x.id)).filter(Boolean))] : []
      if (!ids.length) throw new Error('el CPAM no respondió (127.0.0.1:8317)')
      // Etiquetas de los grupos: prefijo → email, de los json de auth del CPAM (sólo esos dos campos).
      const emails: Record<string, string> = {}
      for (const a of scan.auth) if (a.prefix && a.email) emails[a.prefix] = a.email
      mdl = { ids, emails, at: now(), err: '', busy: false }
      mdlSig = scan.sig
      const q = ids.some((id) => id.startsWith('masia/')) ? await $.process.run(['sh', '-c', `cat "${QUOTA_CACHE}"`], { timeoutMs: 4000 }).catch(() => undefined) : undefined
      try {
        mdlMasia = q?.exitCode === 0 ? masiaQuota(JSON.parse(q.stdout || '{}')) : undefined
      } catch {
        mdlMasia = undefined
      }
      await $.store.set('mdlCache', { ids, emails, at: mdl.at }).catch(() => undefined)
    } catch (err: any) {
      mdl.err = clip(String(err?.message || err), 60)
    } finally {
      mdl.busy = false
      mdlReq = undefined
      $.ui.invalidate('ui.render')
    }
  })()
  return mdlReq
}

async function launchPlan($: any, id: string, fork: boolean, extra = '') {
  // El id se relee al click: tras /clear o /resume la conversación ya no es la del arranque.
  sessionId = (await $.session.id().catch(() => '')) || sessionId
  const base = configDir || `${home}/.claude`
  // --resume exige al menos un mensaje del usuario: una sesión recién abierta ya tiene el
  // .jsonl (hooks de arranque) pero "No conversation found". El .jsonl queda en la carpeta donde
  // arrancó la sesión, que no siempre es la de ahora (cambió el cwd): se busca por id en todas.
  const hasTranscript = !!sessionId &&
    (await $.process.run(['sh', '-c', 'grep -qsm1 \'"type":"user"\' "$0"/projects/*/"$1".jsonl', base, sessionId], { timeoutMs: 5000 }).catch(() => undefined))?.exitCode === 0
  const ctx = id ? cpamContexts((await $.fs.read(`${home}/.cli-proxy-api/config.yaml`).catch(() => '')) || '')[id] : undefined
  const cmd = mdlLaunchCmd({ id: id || undefined, sid: hasTranscript ? sessionId : undefined, ctx, fork, extra, keyHelper: `${home}/.local/bin/claude-go-key`, configDir: configDir && configDir !== `${home}/.claude` ? configDir : undefined })
  return { cmd, hasTranscript }
}

// Envía un comando slash al prompt del pane de forma desacoplada (setsid -f) sólo si no hay borrador.
async function sendPaneSlash($: any, line: string) {
  const app = !paneId && !!hcId
  const term = paneId || hcId
  if (!term) return { ok: false as const, reason: 'no-herdr' as const }
  const read = app ? ['hc', 'read', hcId] : ['herdr', 'pane', 'read', paneId, '--source', 'visible', '--format', 'text']
  const screen = (await $.process.run(read, { timeoutMs: 5000 }).catch(() => undefined))?.stdout || ''
  if (promptDraft(String(screen))) return { ok: false as const, reason: 'draft' as const }
  const q = (s: string) => "'" + String(s).replace(/'/g, "'\\''") + "'"
  const sendCmd = app ? `hc send --force ${q(term)} ${q(line)}` : `herdr pane send-text ${q(term)} ${q(line)} && herdr pane send-keys ${q(term)} enter`
  const run = await $.process.run(['sh', '-c', 'setsid -f sh -c "$0" >/dev/null 2>&1 </dev/null', sendCmd], { timeoutMs: 5000 }).catch(() => undefined)
  return run?.exitCode === 0 ? { ok: true as const } : { ok: false as const, reason: 'send' as const }
}

async function readSettingsModel($: any, sp: string) {
  try {
    return { ok: true, model: JSON.parse(String(await $.fs.read(sp)))?.model as unknown }
  } catch {
    return { ok: false, model: undefined }
  }
}

async function restoreSettingsModel($: any, sp: string, prev: { ok: boolean; model: unknown }) {
  if (!prev.ok) return
  try {
    const j = JSON.parse(String(await $.fs.read(sp)))
    if (j.model !== prev.model) {
      if (prev.model === undefined) delete j.model
      else j.model = prev.model
      await $.fs.write(sp, JSON.stringify(j, null, 2) + '\n')
    }
  } catch {}
}

function applyEffort($: any, id: string) {
  effortPick = effortPick === id ? undefined : id
  setEffort(effortPick || settingsEffort || effort)
  // No mandamos /effort: ese comando pisa effortLevel global en ~/.claude/settings.json y rompe
  // desfijar. Con turno en curso, turn.step aplica el pick desde el próximo pedido al modelo.
  effortPending = working && !!effortPick
  $.ui.invalidate('ui.render')
  void savePrefs($, { effort: effortPick ?? null })
}

function clearHotModel() {
  mdlGen++
  if (mdlPending && mdlPrevModel) model = mdlPrevModel
  mdlPending = ''
  mdlStepOverride = ''
  mdlPrevModel = ''
}

function cancelPendingRelaunch($: any) {
  if (!pendingRelaunch) return
  const wasAcct = pendingRelaunch.kind === 'account'
  pendingRelaunch = undefined
  pendingWait = ''
  if (wasAcct) setAcctNote($, '')
  else mdlNote = ''
  $.ui.invalidate('ui.render')
}

async function flushPendingRelaunch($: any) {
  if (flushBusy || working || !pendingRelaunch) return
  const job = pendingRelaunch
  flushBusy = true
  try {
    const res = await relaunchHere($, job.id, job)
    if (res !== 'stale' && job.kind === 'account') {
      setAcctNote($, mdlNote.startsWith('⚠') ? mdlNote : `${acctName(job.acctId!)}: ${mdlNote}`)
      $.ui.invalidate('ui.render')
    }
  } finally {
    flushBusy = false
  }
}

// Cambia el modelo en el mismo pane: cierra este Claude (/exit) y un ayudante suelto retoma la
// misma conversación ahí con el modelo nuevo. Con turno en curso se encola para el fin del turno.
async function relaunchHere($: any, id: string, queued?: PendingRelaunch, fallback?: PendingRelaunch) {
  mdlNoteFor = id
  const say = (s: string) => ((mdlNote = s), $.ui.invalidate('ui.render'))
  // En la Herdr app no hay HERDR_PANE_ID: la terminal es la de HC_TERMINAL_ID y se maneja con `hc`.
  const app = !paneId && !!hcId
  const term = paneId || hcId
  if (!term) {
    if (queued && pendingRelaunch === queued) ((pendingRelaunch = undefined), (pendingWait = ''))
    return say('⚠ sólo se puede dentro de herdr')
  }
  if (working) {
    clearHotModel()
    if (!queued) {
      if (pendingRelaunch?.kind === 'account') setAcctNote($, '')
      pendingRelaunch = fallback || { kind: 'model', id, label: id ? shortModel(id) : 'Anthropic directo', sid: sessionId || undefined }
    }
    pendingWait = ''
    mdlPick = ''
    return say('se aplica al terminar el turno (pendiente)')
  }
  const afterAbort = pendingWait === 'abort'
  const keepJob: PendingRelaunch = queued || fallback || { kind: 'model', id, label: id ? shortModel(id) : 'Anthropic directo', sid: sessionId || undefined }
  if (!queued) {
    clearHotModel()
    if (pendingRelaunch?.kind === 'account') setAcctNote($, '')
    pendingRelaunch = undefined
    pendingWait = ''
  } else if (queued.sid) {
    const curSid = (await $.session.id().catch(() => '')) || sessionId
    if (pendingRelaunch !== queued) return 'stale'
    if (curSid && curSid !== queued.sid) {
      sessionId = curSid
      pendingRelaunch = undefined
      pendingWait = ''
      return say('⚠ la conversación cambió (/clear o /resume): reinicio pendiente cancelado')
    }
  }
  const read = app ? ['hc', 'read', hcId] : ['herdr', 'pane', 'read', paneId, '--source', 'visible', '--format', 'text']
  const screen = (await $.process.run(read, { timeoutMs: 5000 }).catch(() => undefined))?.stdout || ''
  if (queued && pendingRelaunch !== queued) return 'stale'
  if (working) {
    pendingWait = ''
    return say('se aplica al terminar el turno (pendiente)')
  }
  if (promptDraft(String(screen))) {
    if (queued) {
      pendingWait = 'draft'
      return say('tenés texto en el prompt: sigue pendiente hasta el próximo turno')
    }
    return say('⚠ tenés texto en el prompt: mandalo o borralo y volvé a tocar')
  }
  let cl: any
  if (app) {
    const r = await $.process.run(['hc', 'get', hcId, '--json'], { timeoutMs: 5000 }).catch(() => undefined)
    try {
      const fg = r?.exitCode === 0 ? JSON.parse(r.stdout)?.foreground : undefined
      cl = fg?.name === 'claude' ? fg : undefined
    } catch {}
  } else {
    const info = await herdrJson($, ['pane', 'process-info', '--pane', paneId])
    cl = (info?.process_info?.foreground_processes || []).find((p: any) => p?.name === 'claude')
  }
  const { cmd, hasTranscript } = await launchPlan($, id, false, cl?.argv ? keepFlags(cl.argv) : '')
  if (queued && pendingRelaunch !== queued) return 'stale'
  // Re-chequear `working` justo antes de lanzar el ayudante: si arrancó otro turno en el medio,
  // conservamos el pendiente para el próximo turn.complete y no lanzamos nada.
  if (working) {
    pendingWait = ''
    return say('se aplica al terminar el turno (pendiente)')
  }
  if (!cmd || !cwdNow) {
    if (queued && pendingRelaunch === queued) ((pendingRelaunch = undefined), (pendingWait = ''))
    return say('⚠ no sé el id o la carpeta de esta sesión')
  }
  const run = await $.process
    .run(['sh', '-c', 'setsid -f python3 -c "$0" "$@" >/dev/null 2>&1 </dev/null', RELAUNCH_PY, term, cmd, ...(app ? ['hc'] : [])], { timeoutMs: 5000 })
    .catch(() => undefined)
  if (run?.exitCode !== 0) {
    if (queued && pendingRelaunch === queued) ((pendingRelaunch = undefined), (pendingWait = ''))
    return say('⚠ no pude lanzar el ayudante: quedó como estaba')
  }
  if (queued && pendingRelaunch === queued) ((pendingRelaunch = undefined), (pendingWait = ''))
  say(hasTranscript ? 'cerrando y reabriendo acá…' : 'cerrando y abriendo acá (sesión nueva: esta todavía no tiene historial)…')
  const closing = mdlNote
  setTimeout(() => {
    if (mdlNote === closing) say('esperando que cierre Claude para reabrir…')
  }, 11000)
  await $.command.run({ command: 'exit' }).catch(async (err: any) => {
    await $.process.run(['sh', '-c', RELAUNCH_KILL, 'sh', term], { timeoutMs: 3000 }).catch(() => undefined)
    const msg = String(err?.message || err)
    const keep = !!queued || afterAbort || /stopped|nobody has sent/i.test(msg)
    if (keep && !pendingRelaunch) {
      pendingRelaunch = keepJob
      pendingWait = 'abort'
    }
    say('⚠ no pude cerrar' + (keep ? ' (sigue pendiente): ' : ': ') + clip(msg, 50))
  })
}

async function relaunchWith($: any, id: string) {
  mdlNoteFor = id
  const wsId = String((await $.env.get('HERDR_WORKSPACE_ID').catch(() => '')) || '')
  const { cmd, hasTranscript } = await launchPlan($, id, true)
  mdlNote = !wsId || !paneId ? 'sólo se puede dentro de herdr' : !cmd || !cwdNow ? 'no sé el id o la carpeta de esta sesión' : 'abriendo tab nueva…'
  $.ui.invalidate('ui.render')
  if (mdlNote !== 'abriendo tab nueva…') return
  const label = id ? `${project || 'claude'} · ${clip(id, 24)}` : `${project || 'claude'} · anthropic`
  const r = await herdrJson($, ['tab', 'create', '--workspace', wsId, '--cwd', cwdNow, '--label', label, '--focus'])
  const pane = String(r?.root_pane?.pane_id || '')
  const ran = pane ? await $.process.run(['herdr', 'pane', 'run', pane, cmd], { timeoutMs: 5000 }).catch(() => undefined) : undefined
  mdlNote = ran?.exitCode !== 0 ? 'herdr no pudo abrir la tab' : hasTranscript ? `✓ tab "${label}" abierta (fork de esta conversación)` : `✓ tab "${label}" abierta (sesión nueva: esta todavía no tiene historial)`
  mdlPick = ''
  $.ui.invalidate('ui.render')
}

async function useHere($: any, id: string) {
  mdlNoteFor = id
  const say = (s: string) => ((mdlNote = s), $.ui.invalidate('ui.render'))
  const sp = `${configDir || home + '/.claude'}/settings.json`
  const base = String(id).replace(/\[.*\]$/, '')
  if (working) {
    // Gana el último: un cambio en caliente cancela cualquier reinicio encolado.
    if (pendingRelaunch) {
      if (pendingRelaunch.kind === 'account') setAcctNote($, '')
      pendingRelaunch = undefined
      pendingWait = ''
    }
    // Con turno en curso: turn.step aplica el nuevo modelo desde el próximo pedido al modelo,
    // y $.command.run(/model) queda encolado en Claude Code (en reposo se rechazaría).
    const gen = ++mdlGen
    if (!mdlPending) mdlPrevModel = model
    const prevModel = mdlPrevModel
    mdlPending = id
    mdlStepOverride = id
    model = base
    mdlPick = ''
    say(`cambiando a ${mdlSplit(id).name} (pendiente)…`)
    const prev = await readSettingsModel($, sp)
    if (gen !== mdlGen) return
    if (!working && (paneId || hcId)) {
      model = prevModel
      mdlPending = ''
      mdlStepOverride = ''
      mdlPrevModel = ''
    } else {
      try {
        await $.command.run({ command: 'model', args: id })
        await restoreSettingsModel($, sp, prev)
        if (gen !== mdlGen) return
        const nowM = String(await $.session.model().catch(() => '')).replace(/\[.*\]$/, '')
        if (gen !== mdlGen) return
        mdlPending = ''
        mdlStepOverride = ''
        mdlPrevModel = ''
        if (nowM && nowM !== base) {
          model = nowM
          say(`⚠ el modelo siguió en ${shortModel(nowM)}`)
        } else {
          model = nowM || base
          say(`✓ ${shortModel(id)}`)
        }
        return
      } catch (err: any) {
        if (gen !== mdlGen) return
        const msg = String(err?.message || err)
        const stopped = !working || /stopped|nobody has sent/i.test(msg)
        model = prevModel
        mdlPending = ''
        mdlStepOverride = ''
        mdlPrevModel = ''
        if (!stopped || (!paneId && !hcId)) return say('⚠ ' + clip(msg, 60))
      }
    }
  }
  // En reposo `$.command.run` se rechaza ("the session was stopped and nobody has sent in"):
  // se tipea /model en el prompt del pane desacoplado (setsid -f) y luego se restaura settings.json.
  if (!paneId && !hcId) return say('⚠ sólo se puede dentro de herdr')
  const prev = await readSettingsModel($, sp)
  const sent = await sendPaneSlash($, '/model ' + id)
  if (!sent.ok) {
    if (sent.reason === 'draft') return say('⚠ tenés texto en el prompt: mandalo o borralo y volvé a tocar')
    return say('⚠ no pude lanzar el envío de /model: quedó como estaba')
  }
  if (pendingRelaunch) {
    if (pendingRelaunch.kind === 'account') setAcctNote($, '')
    pendingRelaunch = undefined
    pendingWait = ''
  }
  const gen = ++mdlGen
  if (!mdlPending) mdlPrevModel = model
  mdlPending = id
  say(`cambiando a ${mdlSplit(id).name} (pendiente)…`)
  mdlPick = ''
  let tries = 0
  const settle = async () => {
    if (gen !== mdlGen) return
    tries++
    await restoreSettingsModel($, sp, prev)
    const nowM = String(await $.session.model().catch(() => '')).replace(/\[.*\]$/, '')
    if (gen !== mdlGen) return
    if (nowM === base) {
      model = nowM
      mdlPending = ''
      mdlPrevModel = ''
      return say(`✓ ${shortModel(id)}`)
    }
    if (tries < 30) setTimeout(settle, 250)
    else {
      mdlPending = ''
      mdlPrevModel = ''
      say(`se mandó /model ${mdlSplit(id).name} al prompt`)
    }
  }
  setTimeout(settle, 400)
}

function drawModels($: any, e: any, out: any[], h: any) {
  const { Box, Button, Input } = $.ui.resolve(e)
  const { t, span, card, chip, w } = h
  const cur = String(model || '').replace(/\[.*\]$/, '')
  const groups = mdlFilter(mdlGroups(mdl.ids, mdl.emails), mdlQuery)
  const total = mdl.ids.length
  const pendHead = pendingRelaunch?.kind === 'model' ? pendingRelaunch.label : mdlPending ? shortModel(mdlPending) : ''
  const head: any[] = [
    t([
      span('SESIÓN ', C.muted),
      mdlCpam ? span('● CPAM 8317', C.lime, { bold: true }) : span('● Anthropic directo', C.cyan, { bold: true }),
      span('  ' + clip(pendHead || cur || '—', w - (pendHead ? 36 : 30)), pendHead ? C.amber : C.text),
      ...(pendHead ? [span(' pendiente', C.amber)] : []),
    ]),
    t([span(mdl.err ? '✖ ' + mdl.err : mdl.busy && !total ? 'leyendo el CPAM…' : `${total} modelos · ${mdl.at ? 'leído ' + ago(now() - mdl.at) : ''}`, mdl.err ? C.red : C.muted)]),
    Box({
      key: 'mdl-q-row',
      flexDirection: 'row',
      children: [
        Box({
          key: 'mdl-q-field',
          flexGrow: 1,
          borderStyle: 'round',
          borderColor: C.violet,
          paddingX: 1,
          flexDirection: 'row',
          children: [
            t([span('⌕ ', C.violet, { bold: true })]),
            Input({
              key: 'mdl-q',
              placeholder: 'filtrar: nan, opus, ag3…',
              value: mdlQuery,
              submitLabel: 'Enter',
              onInput: (v: string) => {
                mdlQuery = v
                $.ui.invalidate('ui.render')
              },
              onSubmit: (v: string) => {
                mdlQuery = v
                $.ui.invalidate('ui.render')
              },
            }),
          ],
        }),
      ],
    }),
    Box({
      key: 'mdl-ctl',
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 1,
      children: [
        chip('mdl-refresh', mdl.busy ? '◌ leyendo' : '↻ refrescar', true, C.tabBg, () => void refreshModels($, true)),
        ...(mdlQuery ? [chip('mdl-clear', '✕ filtro', true, C.tabBg, () => ((mdlQuery = ''), $.ui.invalidate('ui.render')))] : []),
        ...(mdlCpam
          ? [
              chip('mdl-back', '↩ volver a Anthropic', true, C.tabBg, () => void relaunchHere($, '')),
              chip('mdl-back-tab', '⧉ en tab nueva', true, C.chipDim, () => void relaunchWith($, '')),
            ]
          : []),
        ...(pendingRelaunch ? [chip('mdl-cancel-pend', '✕ cancelar pendiente', true, C.amber, () => cancelPendingRelaunch($))] : []),
      ],
    }),
  ]
  const noteColor = mdlNote.startsWith('✓') ? C.lime : mdlNote.startsWith('⚠') || mdlNote.startsWith('✖') || mdlNote.includes('pendiente') ? C.amber : C.muted
  const note = () => t([span(mdlNote, noteColor)], undefined, { wrap: 'wrap' })
  // El resultado se muestra donde se hizo click: arriba sólo lo de "volver a Anthropic".
  const noteIn = (ids: readonly string[]) => !!mdlNote && !!mdlNoteFor && ids.includes(mdlNoteFor)
  if (mdlNote && !noteIn(mdl.ids)) head.push(note())
  out.push(card('mdl-head', '◈ MODELOS · CPAM', C.purple, head))
  // Las acciones del modelo elegido van adentro de su grupo, justo debajo de la lista: no hay que
  // subir a buscarlas y lo de arriba no se corre al elegir.
  const pickRows = (id: string) => {
    const dim = mdlDim(id)
    const rows: any[] = [t([span('▶ ', C.lime, { bold: true }), span(clip(id, w - 4), C.text, { bold: true })])]
    if (mdlSplit(id).prefix === 'wibond') rows.push(t([span('⚠ usa la cuenta de TRABAJO (Wibond)', C.red, { bold: true })]))
    // MásIA es un gateway de IA del trabajo: la clave es de trabajo, con tope mensual, y registra lo que se le manda.
    if (mdlSplit(id).prefix === 'masia') rows.push(t([span('⚠ usa la clave de TRABAJO: tope de USD 50 por mes', C.red, { bold: true })], undefined, { wrap: 'wrap' }))
    // Refuseless contesta 400 a cualquier pedido con una imagen, y la imagen queda en el historial.
    if (mdlSplit(id).prefix === 'refuseless') rows.push(t([span('⚠ no ve imágenes: si la conversación tiene una, cada mensaje da 400', C.amber)], undefined, { wrap: 'wrap' }))
    if (dim) rows.push(t([span(`⚠ ${dim === 'no chat' ? 'no es un modelo de chat' : 'antes falló en Claude Code: ' + dim}`, C.amber)]))
    rows.push(
      Box({
        key: 'mdl-act',
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 1,
        children: [
          mdlCpam ? chip('mdl-here', '▶ usar acá (/model)', true, C.tabBg, () => void useHere($, id)) : chip('mdl-swap', '⟳ cambiar acá', true, C.tabBg, () => void relaunchHere($, id)),
          chip('mdl-reopen', '⧉ en tab nueva', true, C.chipDim, () => void relaunchWith($, id)),
          chip('mdl-cancel', '✕', true, C.chipDim, () => ((mdlPick = ''), $.ui.invalidate('ui.render'))),
        ],
      }),
    )
    return rows
  }
  for (const g of groups) {
    const color = g.prefix === 'wibond' || g.prefix === 'masia' ? C.red : g.prefix === 'nan' ? C.lime : g.prefix === 'ds' ? C.amber : g.prefix === 'refuseless' ? C.pink : g.prefix === 'mw' ? C.orange : /^ag/.test(g.prefix) ? C.cyan : g.key === 'claude' ? C.orange : C.violet
    const picked = mdlPick && g.models.includes(mdlPick) ? mdlPick : ''
    out.push(
      card('mdl-' + g.key, `${g.label}${g.prefix ? ' · ' + g.prefix + '/' : ''} (${g.models.length})`, picked && mdlSplit(picked).prefix === 'wibond' ? C.red : color, [
        ...(g.prefix === 'masia' && mdlMasia
          ? [
              t(
                [
                  span('cuota ', C.muted),
                  span(dots(mdlMasia.pct, 10) + ' ', mdlMasia.pct >= 90 ? C.red : mdlMasia.pct >= 70 ? C.amber : C.lime),
                  span(`US$ ${mdlMasia.left.toFixed(2)} de ${mdlMasia.top.toFixed(0)}`, C.text),
                  ...(mdlMasia.reset ? [span(` · se reinicia el ${mdlMasia.reset}`, C.dim)] : []),
                ],
                undefined,
                { wrap: 'wrap' },
              ),
            ]
          : []),
        Box({
          key: 'mdl-list-' + g.key,
          flexDirection: 'row',
          flexWrap: 'wrap',
          columnGap: 1,
          children: g.models.map((id) => {
            const pend = id === mdlPending || (pendingRelaunch?.kind === 'model' && pendingRelaunch.id === id)
            const on = id === cur || pend
            const off = !!mdlDim(id)
            return Box({
              key: 'mdlbox-' + id,
              backgroundColor: mdlPick === id ? C.tabBg : undefined,
              // Tocar de nuevo el elegido lo suelta.
              children: [Button({ key: 'mdl-' + id, label: (pend ? '◌ ' : on ? '◆ ' : '') + mdlSplit(id).name + (MDL_BROKEN[id] ? ' ⚠' : ''), plain: true, dimColor: off && !on, onPress: () => ((mdlPick = mdlPick === id ? '' : id), (mdlNote = ''), (mdlNoteFor = ''), $.ui.invalidate('ui.render')) })],
            })
          }),
        }),
        ...(picked ? pickRows(picked) : []),
        ...(noteIn(g.models) ? [note()] : []),
      ]),
    )
  }
  if (total && !groups.length) out.push(t([span(`nada coincide con "${mdlQuery}"`, C.dim)]))
  out.push(t([span(mdlCpam ? '"usar acá" cambia con /model; "volver a Anthropic" cierra y reabre esta conversación en el mismo pane' : '"cambiar acá" cierra este Claude y reabre la misma conversación en el mismo pane; "en tab nueva" abre un fork al lado', C.dim)], C.dim, { wrap: 'wrap' }))
}

function drawEdd($: any, e: any, out: any[], h: any) {
  const { Box } = $.ui.resolve(e)
  const { t, span, card, scard, w } = h
  const expl = () =>
    card('edd-what', '✒ EDD', C.violet, [
      t([span('TDD con dos roles: ', C.text), span('Testigo', C.cyan, { bold: true }), span(' sella los tests, ', C.text), span('Perito', C.pink, { bold: true }), span(' revisa.', C.text)]),
      t([span('/edd:backlog', C.lime), span(' charla → BACKLOG.md', C.dim)]),
      t([span('/edd:story N', C.lime), span(' arranca; frena 1 vez (tests + decisiones), después solo', C.dim)]),
      t([span('tests → código → demo → revisión del Perito', C.muted)]),
      t([span('necesita git · Node ≥22.6 · runner (vitest/node:test)', C.dim)]),
      t([span('los tests sellados no se editan a mano: los frena un hook de git', C.dim)]),
    ])
  const a = eddActions($, e, h, edd?.root || '')
  if (!edd || !edd.present) {
    if (edd && edd.present === false)
      out.push(
        card('edd-init', '◎ sin inicializar', C.dim, [
          t([span('este repo no tiene .edd/', C.muted)]),
          a.row('edd-init-row', [a.btn('edd-init-btn', '▶ edd init', a.init), a.btn('edd-init-bl', '▶ /edd:backlog', () => a.slash('edd:backlog'))]),
          t([span('/edd:backlog también prepara una carpeta vacía (git, manifest, edd init)', C.dim)], C.dim, { wrap: 'wrap' }),
        ]),
      )
    out.push(expl())
    return
  }
  const c = edd.counts || { opened: 0, closed: 0 }
  out.push(
    Box({
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginRight: 2,
      children: [
        Box({
          flexDirection: 'row',
          columnGap: 1,
          children: [
            t([span(' ✒ EDD ', C.ink, { bold: true, backgroundColor: C.violet }), ...(edd.presence ? [span(`  ${edd.presence}`, edd.presence === 'auto' ? C.lime : C.cyan, { bold: true })] : []), ...(edd.presenceLocal ? [span(' local', C.dim)] : []), ...(edd.approvals ? [span(` · ${edd.approvals}`, C.muted)] : [])]),
            // cambia sólo este checkout (.edd/presence): las otras sesiones siguen con lo suyo
            ...(edd.presence ? [a.btn('edd-presence', edd.presence === 'auto' ? '⇄ interactivo' : '⇄ auto', a.togglePresence)] : []),
          ],
        }),
        t([span(` ${c.closed}✓ `, C.lime), span(`/ ${c.opened} historias `, C.muted)]),
      ],
    }),
  )
  const v = edd.view
  if (!v) {
    out.push(card('edd-none', '◎ sin historia activa', C.muted, [t([span(edd.activeOnBranch ? 'branch edd/ sin ledger todavía' : 'no estás en un branch edd/…', C.muted)]), t([span('elegí una del backlog: ', C.dim), span('▶ N', C.cyan), span(' corre /edd:story N', C.dim)])]))
    a.backlogCard(out)
    out.push(expl())
    return
  }
  const col = v.open ? C.lime : C.muted
  out.push(
    card('edd-story', (v.open ? '◆ ' : '◇ ') + 'HISTORIA', col, [
      t([span(clip(v.title || v.slug, w - 8), C.text, { bold: true }), ...(v.n != null ? [span(`  #${v.n}`, C.dim)] : [])]),
      Box({ flexDirection: 'row', justifyContent: 'space-between', children: [t([span(clip(v.slug, w - 10), C.muted)]), t([span(v.open ? 'abierta' : 'cerrada', col, { bold: true })])] }),
    ]),
  )
  const tt = v.tests || { total: 0, green: 0, sealed: 0, pending: 0 }
  const pct = tt.total ? Math.round((tt.green / tt.total) * 100) : 0
  const rows: any[] = []
  rows.push(Box({ flexDirection: 'row', justifyContent: 'space-between', children: [t([span('PACTO ', C.muted), span(v.approved ? 'aprobado' : 'propuesto', v.approved ? C.lime : C.amber, { bold: true })]), t([span(`${tt.green}/${tt.total} verdes`, heat(100 - pct))])] }))
  if (tt.total) rows.push(t([span(dots(pct, w), v.approved ? C.lime : C.violet)]))
  rows.push(t([span(`✔ ${tt.green} verdes · ◼ ${tt.sealed} sellados · ○ ${tt.pending} pendientes`, C.dim)]))
  if (v.openStep) rows.push(t([span('▶ paso abierto: ', C.orange), span(clip(v.openStep, w - 16), C.text)]))
  const demo = v.demo
  rows.push(Box({ flexDirection: 'row', justifyContent: 'space-between', children: [t([span('DEMO', C.muted)]), t([span(demo == null ? 'sin correr' : demo === 'timeout' ? 'timeout' : demo === 0 ? 'ok' : `exit ${demo}`, demo === 0 ? C.lime : demo == null ? C.dim : C.red, { bold: demo != null })])] }))
  const per = v.perito
  rows.push(Box({ flexDirection: 'row', justifyContent: 'space-between', children: [t([span('PERITO', C.muted)]), t([per ? span(`${per.findings} obs · seals ${per.sealsOk ? 'ok' : 'ROTO'} · suite ${per.green ? 'verde' : 'ROJA'}`, per.sealsOk && per.green ? C.lime : C.amber) : span('sin revisar', C.dim)])] }))
  out.push(scard('edd-prog', '◢ PROGRESO', v.open ? C.orange : C.violet, rows, 10))
  const storyArg = v.n != null ? String(v.n) : v.slug
  if (v.open && !v.approved) out.push(a.row('edd-pact-row', [a.btn('edd-pact-ok', '✓ aprobar pacto', () => a.chat('ok', 'ok enviado al chat'), true), t([span(' el skill espera tu ok', C.dim)])]))
  out.push(
    a.row(
      'edd-act-row',
      v.open
        ? [a.btn('edd-continue', '↻ continuar', () => a.slash('edd:story', storyArg)), a.btn('edd-stop', '■ parar', () => a.cli(['stop', 'parado desde NERV'])), a.btn('edd-status', 'estado', () => a.slash('edd:status'))]
        : [a.btn('edd-main', 'git checkout main', a.checkoutMain), ...(a.next(v.n) ? [a.btn('edd-next', `▶ siguiente (${a.next(v.n)!.n})`, () => a.slash('edd:story', String(a.next(v.n)!.n)))] : []), a.btn('edd-status', 'estado', () => a.slash('edd:status'))],
    ),
  )
  if (v.decisions && v.decisions.length) {
    const drows: any[] = []
    for (const d of v.decisions) {
      drows.push(t([span('• ', C.amber), span(`[${d.kind}] `, C.amber, { bold: true }), span(clip(d.question, w - 8), C.text)]))
      if (d.suggested) drows.push(t([span('  sugerido: ', C.dim), span(clip(d.suggested, w - 14), C.muted)]))
      drows.push(...a.decision(d))
    }
    out.push(scard('edd-dec', '⏸ TE FRENA ACÁ · decisiones', C.amber, drows, 14))
  }
  if (!v.open) a.backlogCard(out)
}

function eddActions($: any, e: any, h: any, root: string) {
  const { Box, Button, Input } = $.ui.resolve(e)
  const { t, span, chip, scard, w } = h
  const btn = (key: string, label: string, onPress: () => void, hot = false) => chip(key, label, hot, C.tabBg, onPress)
  // la variante por CLI (sin skill esperando) va sin fondo, más apagada que el botón del chat
  const dimBtn = (key: string, label: string, onPress: () => void) => Box({ key: 'box-' + key, paddingX: 1, children: [Button({ key, label, plain: true, dimColor: true, onPress })] })
  const row = (key: string, children: any[]) => Box({ key, flexDirection: 'row', columnGap: 1, flexWrap: 'wrap', children })
  const slash = (command: string, args?: string) => void eddSlash($, command, args)
  const chat = (text: string, msg: string) => void eddChat($, text, msg)
  const cli = (args: string[]) => void eddAct($, () => eddCli($, root, args))
  const init = () => cli(['init'])
  const checkoutMain = () =>
    void eddAct($, async () => {
      const r = await $.process.run(['git', 'checkout', 'main'], { cwd: root, timeoutMs: 15000 })
      return firstLine(r.stderr) || firstLine(r.stdout) || (r.exitCode === 0 ? 'en main' : `git checkout: exit ${r.exitCode}`)
    })
  // auto ⇄ interactivo (async) para este checkout, con confirmación; lo escribe edd presence en .edd/presence
  const togglePresence = async () => {
    const to = edd?.presence === 'auto' ? 'async' : 'auto'
    const what = to === 'auto' ? 'auto: la política responde todo y la historia corre sola' : 'interactivo (async): el skill te pregunta en los checkpoints'
    const pick = await $.ui.ask(`¿Pasar esta sesión a ${what}? Sólo cambia este checkout (.edd/presence); las otras sesiones no se tocan.`, { options: ['Cambiar', 'Cancelar'], header: 'EDD' }).catch(() => 'Cancelar')
    if (pick !== 'Cambiar') return
    void eddAct($, () => eddCli($, root, ['presence', to]))
  }
  const backlog: EddBacklogItem[] | null = edd?.backlog ?? null
  const next = (n: number | null) => (n == null || !backlog ? undefined : backlog.find((b) => b.n === n + 1 && b.state !== 'closed'))
  const decision = (d: EddDecision): any[] => {
    const send = (answer: string) => chat(`${answer} (decisión ${d.id})`, `${clip(answer, 30)} enviado al chat`)
    const viaCli = (answer: string) => cli(['decide', d.id, answer, '--by', 'cli'])
    if (['size_waiver', 'dependency', 'unseal', 'quarantine'].includes(d.kind))
      return [
        row(`edd-d-${d.id}`, [
          btn(`edd-d-${d.id}-allow`, 'allow', () => send('allow')),
          btn(`edd-d-${d.id}-deny`, 'deny', () => send('deny')),
          dimBtn(`edd-d-${d.id}-cli-allow`, 'cli allow', () => viaCli('allow')),
          dimBtn(`edd-d-${d.id}-cli-deny`, 'cli deny', () => viaCli('deny')),
        ]),
      ]
    const draft = () => String(eddAnswers[d.id] || '').trim()
    return [
      ...(d.suggested ? [row(`edd-d-${d.id}-sug`, [btn(`edd-d-${d.id}-sug-btn`, 'sugerido', () => send(d.suggested!)), dimBtn(`edd-d-${d.id}-cli-sug`, 'cli sugerido', () => viaCli(d.suggested!))])] : []),
      Box({
        key: `edd-d-${d.id}-free`,
        flexDirection: 'row',
        columnGap: 1,
        children: [
          t([span('›', C.amber, { bold: true })]),
          Box({
            key: `edd-d-${d.id}-in-box`,
            flexGrow: 1,
            children: [
              Input({
                key: `edd-d-${d.id}-in`,
                placeholder: 'tu respuesta…',
                value: eddAnswers[d.id] || '',
                submitLabel: 'Enter',
                onInput: (val: string) => (eddAnswers[d.id] = val),
                onSubmit: (val: string) => {
                  eddAnswers[d.id] = val
                  if (draft()) send(draft())
                },
              }),
            ],
          }),
          btn(`edd-d-${d.id}-reply`, 'responder', () => (draft() ? send(draft()) : $.ui.toast('escribí una respuesta'))),
          dimBtn(`edd-d-${d.id}-cli-reply`, 'cli', () => (draft() ? viaCli(draft()) : $.ui.toast('escribí una respuesta'))),
        ],
      }),
    ]
  }
  const backlogCard = (out: any[]) => {
    if (!backlog) {
      out.push(
        h.card('edd-bl', '◆ BACKLOG', C.cyan, [
          t([span('no hay BACKLOG.md: armalo charlando una historia por línea', C.dim)], C.dim, { wrap: 'wrap' }),
          row('edd-bl-row', [btn('edd-bl-new', '▶ /edd:backlog', () => slash('edd:backlog')), btn('edd-bl-status', 'estado', () => slash('edd:status'))]),
        ]),
      )
      return
    }
    const rows: any[] = [row('edd-bl-chips', [btn('edd-bl-status', 'estado', () => slash('edd:status')), btn('edd-bl-edit', '/edd:backlog', () => slash('edd:backlog'))])]
    if (!backlog.length) rows.push(t([span('BACKLOG.md sin historias numeradas (1. Como …)', C.dim)]))
    for (const b of backlog) {
      const label = b.state === 'closed' ? `✓ ${b.n}` : `${b.state === 'open' ? '↻' : '▶'} ${b.n}`
      const lead =
        b.state === 'closed'
          ? Box({ key: `edd-bl-${b.n}-done`, paddingX: 1, children: [t([span(label, C.dim)])] })
          : btn(`edd-bl-${b.n}`, label, () => slash('edd:story', String(b.n)), b.state === 'open')
      rows.push(Box({ key: `edd-bl-${b.n}-row`, flexDirection: 'row', columnGap: 1, children: [lead, t([span(clip(b.text, Math.max(8, w - label.length - 5)), b.state === 'closed' ? C.dim : C.text)])] }))
    }
    out.push(scard('edd-bl', `◆ BACKLOG · ${backlog.filter((b) => b.state === 'closed').length}/${backlog.length}`, C.cyan, rows, 12))
  }
  return { btn, row, slash, chat, cli, init, checkoutMain, togglePresence, next, decision, backlogCard }
}

// SIDE CHAT: preguntas sobre esta sesión sin cortar al agente. Cada pregunta es un $.model.fork:
// el último pedido del hilo principal (con todo su contexto, servido del cache) más la pregunta,
// sin herramientas y sin escribir nada en el transcript de la sesión.
export type SideMsg = { q: string; a?: string; err?: string; at: number; ms?: number; usage?: any }
export type SideLine = { text: string; kind: 'q' | 'a' | 'err' | 'meta' | 'wait' }
const SIDE_KEEP = 6
const SIDE_ROWS = 14
const SIDE_WHY: Record<string, string> = {
  'nothing-to-fork': 'todavía no hay qué leer: la sesión tiene que terminar al menos un turno',
  'api-error': 'la API falló',
  'empty-reply': 'respondió sin texto',
  aborted: 'se cortó antes de responder',
}
let side: SideMsg[] = []
let sideDraft = ''
let sideKey = 0
let sideBusy = false
let sidePrevMax = 0

// El fork no recuerda las preguntas anteriores del side chat: viajan en el prompt.
export const sidePrompt = (prev: readonly SideMsg[], q: string) => {
  const done = prev.filter((m) => m.a).slice(-SIDE_KEEP)
  return [
    '[SIDE CHAT de NERV] El usuario te pregunta esto desde una pestaña lateral mientras la sesión principal sigue trabajando aparte; esta respuesta no entra en esa sesión ni la interrumpe.',
    'No tenés herramientas: contestá sólo con lo que ya está en esta conversación (qué se pidió, qué se hizo, en qué estado está, qué falta, qué se trabó). No retomes la tarea ni anuncies que vas a hacer algo. Respondé corto y directo, en castellano rioplatense.',
    ...(done.length ? ['', 'Lo que ya charlaron en el side chat:', ...done.flatMap((m) => [`P: ${m.q}`, `R: ${clip(m.a!, 1200)}`])] : []),
    '',
    `Pregunta: ${q}`,
  ].join('\n')
}

export const sideLines = (msgs: readonly SideMsg[], width: number): SideLine[] => {
  const out: SideLine[] = []
  msgs.forEach((m, i) => {
    if (i) out.push({ text: '', kind: 'meta' })
    wrapCells(oneLine(m.q), width - 2).forEach((l, j) => out.push({ text: (j ? '  ' : '› ') + l, kind: 'q' }))
    if (m.err) out.push(...wrapCells('⚠ ' + m.err, width).map((text) => ({ text, kind: 'err' as const })))
    else if (m.a === undefined) out.push({ text: 'pensando…', kind: 'wait' })
    else for (const para of m.a.split('\n')) out.push(...wrapCells(para, width).map((text) => ({ text, kind: 'a' as const })))
    if (m.a !== undefined && m.usage) {
      const u = m.usage
      const ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0)
      out.push({ text: `${took(m.ms || 0)} · ${tok(ctx)} tok · cache ${ctx ? Math.round((100 * (u.cache_read_input_tokens || 0)) / ctx) : 0}%`, kind: 'meta' })
    }
  })
  return out
}

async function sideAsk($: any, text: string) {
  const q = text.trim()
  if (!q) return void $.ui.toast('escribí una pregunta')
  if (sideBusy) return void $.ui.toast('esperá la respuesta anterior')
  const prompt = sidePrompt(side, q)
  const m: SideMsg = { q, at: now() }
  side.push(m)
  sideDraft = ''
  sideKey++
  sideBusy = true
  delete cardScroll['side-log']
  $.ui.invalidate('ui.render')
  try {
    const r = await $.model.fork({ prompt })
    if (r.isAnswered) {
      m.a = r.text.trim()
      m.usage = r.usage
    } else m.err = SIDE_WHY[r.reason] + (r.reason === 'api-error' ? ` (${r.status ?? 'sin respuesta'} ${r.error})` : '')
  } catch (err: any) {
    m.err = clip(String(err?.message || err), 120)
  }
  m.ms = now() - m.at
  sideBusy = false
  delete cardScroll['side-log']
  if (tab !== 'side' || !paneOpen) $.ui.toast('◇ side chat: ' + (m.err ? 'falló' : 'respondió'))
  $.ui.invalidate('ui.render')
}

function drawSide($: any, e: any, out: any[], h: any) {
  const { Box, Input } = $.ui.resolve(e)
  const { t, span, card, scard, chip, w, dock } = h
  const hue: Record<SideLine['kind'], string> = { q: C.cyan, a: C.text, err: C.amber, meta: C.dim, wait: C.lime }
  const last = side.at(-1)
  const rows = side.length
    ? sideLines(side, w - 1).map((l) =>
        l.kind === 'wait'
          ? t([span(`${SPIN[frame % 4]} pensando… ${took(now() - (last?.at || now()))}`, hue.wait)])
          : t([span(l.text || ' ', hue[l.kind], { bold: l.kind === 'q' })]),
      )
    : [
        t([span('preguntá cómo viene la sesión: el agente de acá lee todo su contexto', C.muted)], C.muted, { wrap: 'wrap' }),
        t([span('no usa herramientas ni frena al agente principal', C.dim)], C.dim, { wrap: 'wrap' }),
      ]
  // Alto fijo con scroll adentro, anclado a lo último salvo que hayas subido a leer.
  if (dock && side.length) {
    rows.unshift(...Array.from({ length: Math.max(0, SIDE_ROWS - rows.length) }, () => t([span(' ', C.dim)])))
    const max = Math.max(0, rows.length - SIDE_ROWS)
    cardScroll['side-log'] = chatScroll(cardScroll['side-log'], sidePrevMax, max)
    sidePrevMax = max
  }
  out.push(scard('side-log', `◇ SIDE CHAT${side.length ? ` · ${side.length}` : ''}`, C.cyan, rows, SIDE_ROWS))
  const send = () => void sideAsk($, sideDraft)
  out.push(
    card('side-ask', sideBusy ? `${SPIN[frame % 4]} esperando respuesta` : '› PREGUNTAR', sideBusy ? C.lime : C.violet, [
      Box({
        key: 'side-q-row',
        flexDirection: 'row',
        alignItems: 'center',
        children: [
          Box({
            key: 'side-q-field',
            flexGrow: 1,
            borderStyle: 'round',
            borderColor: C.violet,
            paddingX: 1,
            children: [
              Input({
                key: 'side-q-' + sideKey,
                placeholder: '¿cómo viene?, ¿qué falta?…',
                value: sideDraft,
                submitLabel: 'preguntar',
                onInput: (v: string) => (sideDraft = v),
                onSubmit: (v: string) => void sideAsk($, v),
              }),
            ],
          }),
          Box({ key: 'side-go-box', marginLeft: 1, flexShrink: 0, children: [chip('side-go', 'PREGUNTAR', !sideBusy, C.violet, send)] }),
        ],
      }),
      Box({
        key: 'side-foot',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        children: [
          t([span('fork · sin herramientas', C.dim)]),
          Box({
            key: 'side-clear-box',
            flexShrink: 0,
            children: [
              chip('side-clear', 'limpiar', false, C.tabBg, () => {
                side = []
                sidePrevMax = 0
                delete cardScroll['side-log']
                $.ui.invalidate('ui.render')
              }),
            ],
          }),
        ],
      }),
    ]),
  )
}

function drawForge($: any, e: any, out: any[], h: any) {
  const { Box, Button, Input } = $.ui.resolve(e)
  const { t, span, card, chip, w } = h
  if (!forge) {
    out.push(
      card('forge-off', '⚒ FORGE', C.dim, [
        t([span(forgeMissing ? 'forge no está cargado' : 'leyendo forge…', C.muted, { bold: true })]),
        ...(forgeMissing
          ? [
              t([span('no existe ~/.local/state/forge/state.json', C.dim)]),
              t([span('arrancá claude con el mod:', C.muted)]),
              t([span(' claude --plugin-dir ~/projects/forge', C.cyan)]),
              t([span('o activalo en /plugin › Installed', C.muted)]),
            ]
          : []),
      ]),
    )
    return
  }
  const run = forge.run
  const live = run && (run.status === 'running' || run.status === 'paused')
  const [word, tone] = run ? FORGE_STATUS[run.status] || [String(run.status).toUpperCase(), 'muted'] : ['EN ESPERA', 'muted']
  const toneColor = (C as any)[tone] || C.muted
  const elapsed = run ? mmss((run.endedAt || now()) - run.startedAt) : ''
  out.push(
    Box({
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginRight: 2,
      children: [
        t([
          span(' ⚒ FORGE ', C.ink, { bold: true, backgroundColor: C.purple }),
          ...(run ? [] : [span(' SDD', C.orange, { bold: true })]),
          ...(run ? [span(`  R ${run.round}/${run.cap}`, C.cyan, { bold: true }), span(`  ⏱ ${elapsed}`, C.muted)] : []),
        ]),
        t([
          run && run.status !== 'parado'
            ? span(` ${run.status === 'running' ? SPIN[frame % 4] : '◆'} ${word} `, C.ink, { bold: true, backgroundColor: toneColor })
            : span(` ◎ ${word} `, C.muted, { backgroundColor: C.chip }),
        ]),
      ],
    }),
  )
  if (run) out.push(t([span('» ', C.dim), span(clip(run.request, w), C.text)]))
  const others: any[] = Array.isArray(forge.others) ? forge.others : []
  if (others.length)
    out.push(t([span('otros: ', C.dim), span(clip(`${others.length} corriendo (${others.map((o) => o.project || o.slug).join(', ')})`, w - 8), C.muted)]))
  const order: string[] = Array.isArray(forge.phaseOrder) && forge.phaseOrder.length ? forge.phaseOrder : PHASES
  const phases: any[] = run?.phases || order.map((name) => ({ name, status: 'pending', model: forge.models?.[name] || '' }))
  const node = (p: any) => {
    const st = p.status
    const icon = st === 'running' ? SPIN[frame % 4] : st === 'done' ? '✔' : st === 'failed' ? '✖' : '·'
    const col = st === 'running' ? (blink() ? C.orange : C.purple) : st === 'done' ? C.lime : st === 'failed' ? C.red : C.dim
    return [span(`${icon} `, col, { bold: st !== 'pending' }), span(p.name.toUpperCase(), col, { bold: st === 'running' })]
  }
  const arrow = span(' ─▶ ', C.dim)
  const plugRows: any[] = []
  let line: any[] = []
  let used = 0
  phases.forEach((p: any, i: number) => {
    const add = p.name.length + 2 + (i < phases.length - 1 ? 4 : 0)
    if (used && used + add > w) {
      plugRows.push(t(line))
      line = [span('  ', C.dim)]
      used = 2
    }
    line.push(...node(p))
    if (i < phases.length - 1) line.push(arrow)
    used += add
  })
  if (line.length) plugRows.push(t(line))
  plugRows.push(t([span('─'.repeat(w), C.dim)]))
  for (const p of phases) {
    const st = p.status
    const col = st === 'running' ? C.orange : st === 'done' ? C.lime : st === 'failed' ? C.red : C.muted
    const ms = st === 'running' && p.startedAt ? now() - p.startedAt : p.ms || 0
    const eff = p.effort || forge.efforts?.[p.name] || 'auto'
    const effTag = eff === 'auto' || forge.effortNotes?.[p.name] ? '' : `⚡${eff}`
    plugRows.push(
      Box({
        flexDirection: 'row',
        justifyContent: 'space-between',
        children: [t([span(p.name.toUpperCase().padEnd(10), col, { bold: true }), span(fitModel(p.model, Math.max(8, w - 11 - effTag.length)), isWork(p.model) ? C.red : C.text, { bold: isWork(p.model) })]), t([span(effTag, C.orange)])],
      }),
    )
    if (st !== 'pending') {
      const who = (/\(([^)]+)\)$/.exec(p.responded || '') || [])[1] || p.responded || '…'
      const stats = `${mmss(ms)} · ${p.steps || 0}p · ${tok(p.tokensIn || 0)}↓ ${tok(p.tokensOut || 0)}↑`
      plugRows.push(
        Box({
          flexDirection: 'row',
          justifyContent: 'space-between',
          children: [t([span('  ↳ ', C.dim), span(clip(who, Math.max(6, w - 6 - stats.length)), C.pink)]), t([span(stats, C.muted)])],
        }),
      )
    }
  }
  if (run?.verdicts?.length)
    plugRows.push(t([span('VEREDICTOS ', C.muted), ...run.verdicts.map((v: string, i: number) => span(`${i ? ' → ' : ''}${v}`, v === 'pasa' ? C.lime : v === 'corregir' ? C.amber : C.red, { bold: true }))]))
  out.push(card('forge-plug', '◢ ENTRY PLUG', live ? C.orange : C.violet, plugRows))

  const all = Object.entries<any>(forge.profiles || {})
  const broken = (pr: any) => ['explore', 'plan', 'build', 'veredicto'].some((f) => /^(plus|oc)\//.test(String(pr?.[f] || pr?.models?.[f] || '')))
  const sections: { title: string; names: string[] }[] = []
  const factory = all.filter(([, p]) => p.source !== 'zero-pi' && p.builtin).map(([n]) => n)
  sections.push({ title: 'FÁBRICA', names: [...FACTORY_ORDER.filter((n) => factory.includes(n)), ...factory.filter((n) => !FACTORY_ORDER.includes(n)).sort()] })
  sections.push({ title: 'MÍOS', names: all.filter(([, p]) => p.source !== 'zero-pi' && !p.builtin).map(([n]) => n).sort() })
  const zero = all.filter(([, p]) => p.source === 'zero-pi').map(([n]) => n)
  const zgroup = (n: string) => {
    const k = n.replace(/^zero:/, '')
    if (/^puro-/.test(k)) return 'ZERO-PI · PUROS'
    if (/^mix-/.test(k)) return 'ZERO-PI · MEZCLADOS'
    if (/^rev-/.test(k)) return 'ZERO-PI · REVISIÓN'
    if (/^solo-/.test(k)) return 'ZERO-PI · UN MODELO'
    if (/economico/.test(k)) return 'ZERO-PI · ECONÓMICOS'
    if (/adversarial|veredicto-claude-codex|revisa|review/.test(k)) return 'ZERO-PI · REVISIÓN'
    return 'ZERO-PI · COMBINADOS'
  }
  for (const g of ['ZERO-PI · PUROS', 'ZERO-PI · MEZCLADOS', 'ZERO-PI · REVISIÓN', 'ZERO-PI · UN MODELO', 'ZERO-PI · ECONÓMICOS', 'ZERO-PI · COMBINADOS']) {
    const names = zero.filter((n) => zgroup(n) === g).sort()
    if (names.length) sections.push({ title: g, names })
  }
  const profileRows: any[] = []
  const curName = String(forge.profile || 'custom')
  const cur = forge.profiles?.[curName]
  const bar = (left: any[], right?: any) => Box({ key: 'fp-bar', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 1, children: [t(left), ...(right ? [right] : [])] })
  // forge guarda una config por sesión: este panel edita la de esta sesión (o el default, si todavía no la cambió).
  const mine = forge.configScope === 'session'
  profileRows.push(
    Box({
      key: 'fp-scope',
      flexDirection: 'row',
      justifyContent: 'space-between',
      children: [
        t([span(mine ? '(esta sesión)' : '(default)', mine ? C.cyan : C.muted, { bold: true }), span(mine ? ' · no toca otras sesiones' : ' · un cambio queda sólo en esta sesión', C.dim)]),
        ...(mine
          ? [
              Box({
                flexDirection: 'row',
                children: [
                  chip('fp-default', '★ fijar como default', false, C.tabBg, () => void forgeCmd($, 'config save-default', true)),
                  chip('fp-undo', '↺ default', false, C.tabBg, () => void forgeCmd($, 'config reset', true)),
                ],
              }),
            ]
          : []),
      ],
    }),
  )
  if (!cur) profileRows.push(bar([span('sin perfil', C.amber, { bold: true }), span(' · no se guarda', C.dim)], chip('fp-new-top', '+ guardar', false, C.tabBg, () => void askProfileName($))))
  else if (cur.source === 'zero-pi') profileRows.push(bar([span('cambios → ', C.dim), span('~/.pi/zero.json', C.muted)]))
  else if (cur.builtin && cur.modified) profileRows.push(bar([span('★ modificado', C.amber, { bold: true })], chip('fp-reset', '↺ restaurar', false, C.tabBg, () => void forgeCmd($, `profile reset ${curName}`, true))))
  else if (!cur.builtin) profileRows.push(bar([span('perfil tuyo', C.dim)], chip('fp-delete', '🗑 borrar', false, C.tabBg, () => void confirmDelete($, curName))))
  for (const sec of sections) {
    profileRows.push(
      sec.title === 'MÍOS'
        ? Box({ key: 'psec-head-mios', flexDirection: 'row', justifyContent: 'space-between', children: [t([span(sec.title, C.cyan, { bold: true }), span(` · ${sec.names.length}`, C.dim)]), chip('fp-new', '+ nuevo', false, C.tabBg, () => void askProfileName($))] })
        : t([span(sec.title, C.cyan, { bold: true }), span(` · ${sec.names.length}`, C.dim)]),
    )
    if (sec.title === 'MÍOS' && !sec.names.length) profileRows.push(t([span('  ninguno todavía · usá + nuevo', C.dim)]))
    const colW = Math.floor((w - 1) / 2)
    for (let i = 0; i < sec.names.length; i += 2) {
      profileRows.push(
        Box({
          key: `psec-${sec.title}-${i}`,
          flexDirection: 'row',
          columnGap: 1,
          children: sec.names.slice(i, i + 2).map((n) => {
            const bad = broken(forge.profiles[n])
            const mod = !!forge.profiles[n]?.modified
            const on = forge.profile === n
            // la sección ya nombra la categoría: el prefijo puro-/mix-/rev- no ocupa la columna
            const label = n.replace(/^zero:/, '').replace(/^personal-/, '').replace(/^(puro|mix|rev)-/, '').replace(/-/g, ' ')
            return Box({
              key: 'pg-' + n,
              width: colW,
              paddingX: 1,
              backgroundColor: on ? C.tabBg : C.chipDim,
              children: [Button({ key: 'profile-' + n, label: clip((on ? '● ' : '') + label + (mod ? ' ★' : '') + (bad ? ' ⚠' : ''), colW - 2), plain: true, dimColor: !on, onPress: () => void forgeCmd($, `profile ${n}`) })],
            })
          }),
        }),
      )
    }
  }
  const shown = String(forge.profile).replace(/^zero:/, 'zero-pi › ').replace(/personal-/, '')
  out.push(h.scard('forge-profiles', `◈ PERFIL ${mine ? '(esta sesión)' : '(default)'} · ${clip(shown, w - 36)}`, C.purple, profileRows, 10))

  const catalog: Record<string, string[]> = forge.catalog || {}
  const levels: string[] = forge.effortLevels || ['auto', 'off', 'minimal', 'low', 'medium', 'high', 'xhigh']
  const pill = (key: string, label: string, active: boolean, color: string, onPress: () => void) =>
    Box({ key: 'pb-' + key, paddingX: 1, backgroundColor: active ? C.tabBg : C.chipDim, children: [Button({ key, label, plain: true, dimColor: !active && color === C.dim, onPress })] })
  const item = (key: string, mark: string, markColor: string, label: string, active: boolean, onPress: () => void, indent = 2) =>
    Box({
      key: 'it-' + key,
      flexDirection: 'row',
      paddingLeft: indent,
      children: [t([span(mark + ' ', markColor)]), Box({ key: 'itb-' + key, backgroundColor: active ? C.chipDim : undefined, children: [Button({ key, label: clip(label, w - indent - 4), plain: true, dimColor: !active, onPress })] })],
    })
  const modelRows: any[] = []
  for (const p of order) {
    const current = forge.models?.[p] || ''
    const note = forge.effortNotes?.[p] || ''
    const effort = forge.efforts?.[p] || 'auto'
    const mOpen = openDrop === 'fmodel-' + p
    const eOpen = openDrop === 'feffort-' + p
    const group = forgeGroup[p] || groupOf(current)
    const acct = current ? acctOf(current) : ''
    const name = current ? baseName(current) : 'elegí modelo'
    const effLabel = note ? '⚡ n/a' : `⚡ ${EFFORT_SHORT[effort] || effort} ${eOpen ? '▴' : '▾'}`
    const work = !!current && isWork(current)
    modelRows.push(
      Box({
        key: 'mrow-' + p,
        flexDirection: 'row',
        justifyContent: 'space-between',
        children: [
          t([span(p.toUpperCase().padEnd(10), mOpen || eOpen ? C.lime : C.cyan, { bold: true }), ...(acct ? [span(acct, work ? C.red : C.muted, { bold: work })] : [])]),
          note
            ? t([span(effLabel, C.dim)])
            : pill('ddh-feffort-' + p, effLabel, eOpen, effort === 'auto' ? C.dim : C.orange, () => {
                openDrop = eOpen ? '' : 'feffort-' + p
                $.ui.invalidate('ui.render')
              }),
        ],
      }),
    )
    modelRows.push(
      Box({
        key: 'mrow2-' + p,
        flexDirection: 'row',
        paddingLeft: 2,
        children: [
          pill('ddh-fmodel-' + p, `${clip(name, Math.max(8, w - 10))} ${mOpen ? '▴' : '▾'}`, mOpen, C.text, () => {
            openDrop = mOpen ? '' : 'fmodel-' + p
            forgeGroup[p] = groupOf(current)
            forgeAccounts[p] = false
            $.ui.invalidate('ui.render')
          }),
        ],
      }),
    )
    if (mOpen && forgeAccounts[p]) {
      const groups = Object.keys(catalog)
      groups.forEach((g, i) =>
        modelRows.push(
          item(`ddg-fmodel-${p}-${i}`, g === group ? '●' : '○', g === group ? C.lime : C.dim, `${forge.groupLabels?.[g] || g}  ${(catalog[g] || []).length}`, g === group, () => {
            forgeGroup[p] = g
            forgeAccounts[p] = false
            $.ui.invalidate('ui.render')
          }),
        ),
      )
    } else if (mOpen) {
      let models = (catalog[group] || []).map((id) => ({ value: id, label: baseName(id) }))
      if (group === groupOf(current) && current && !models.some((m) => m.value === current)) models = [{ value: current, label: `${baseName(current)} ⚠ no está en el CPAM` }, ...models]
      modelRows.push(
        item(`ddg-back-${p}`, '‹', C.cyan, `cuentas · ${forge.groupLabels?.[group] || group}`, false, () => {
          forgeAccounts[p] = true
          $.ui.invalidate('ui.render')
        }),
      )
      models.forEach((m, i) =>
        modelRows.push(
          item(`ddp-fmodel-${p}-${i}`, m.value === current ? '●' : '○', m.value === current ? C.lime : C.dim, m.label, m.value === current, () => {
            openDrop = ''
            void forgeCmd($, `model ${p} ${m.value}`)
            $.ui.invalidate('ui.render')
          }),
        ),
      )
      if (!models.length) modelRows.push(t([span('    sin modelos en esta cuenta', C.dim)]))
    }
    if (eOpen && !note)
      modelRows.push(
        Box({
          key: 'feffort-' + p,
          flexDirection: 'row',
          flexWrap: 'wrap',
          columnGap: 1,
          paddingLeft: 2,
          children: levels.map((l) =>
            pill(`fe-${p}-${l}`, EFFORT_SHORT[l] || l, effort === l, C.text, () => {
              openDrop = ''
              void forgeCmd($, `effort ${p} ${l}`)
              $.ui.invalidate('ui.render')
            }),
          ),
        }),
      )
    if (eOpen && note) modelRows.push(t([span('  ' + clip(note, w - 2), C.dim)]))
  }
  out.push(h.scard('forge-models', '⬡ MODELOS · EFFORT', C.violet, modelRows, 12))

  const control: any[] = [
    Box({
      flexDirection: 'row',
      columnGap: 1,
      children: [
        t([span('MODO', C.muted, { bold: true })]),
        ...[
          ['interactive', 'interactivo'],
          ['automatic', 'auto'],
          ['ask', 'preguntar'],
        ].map(([v, l]) => chip('fmode-' + v, l, forge.mode === v, C.tabBg, () => void forgeCmd($, `mode ${v}`))),
      ],
    }),
    Box({
      flexDirection: 'row',
      columnGap: 1,
      children: [
        t([span('CAP ', C.muted, { bold: true }), span(`${forge.cap} rondas`, C.cyan, { bold: true })]),
        chip('fcap-down', ' − ', false, C.tabBg, () => void forgeCmd($, `cap ${Math.max(1, (forge.cap || 3) - 1)}`)),
        chip('fcap-up', ' + ', false, C.tabBg, () => void forgeCmd($, `cap ${Math.min(9, (forge.cap || 3) + 1)}`)),
      ],
    }),
  ]
  if (live) control.push(Box({ flexDirection: 'row', children: [chip('fstop', '■ PARAR', true, C.red, () => void forgeCmd($, 'stop'))] }))
  else
    control.push(
      Input({
        key: 'fdraft',
        placeholder: 'pedido para forge…',
        value: forgeDraft,
        onInput: (v: string) => (forgeDraft = v),
        onSubmit: (v: string) => {
          if (!v.trim()) return
          forgeDraft = ''
          void forgeCmd($, v.trim())
        },
      }),
      Box({
        flexDirection: 'row',
        children: [
          chip('fstart', '▶ INICIAR', true, C.tabBg, () => {
            if (!forgeDraft.trim()) return void $.ui.toast('forge: escribí el pedido primero')
            const text = forgeDraft.trim()
            forgeDraft = ''
            void forgeCmd($, text)
          }),
        ],
      }),
    )
  out.push(card('forge-control', '▶ MANDO', live ? C.orange : C.lime, control))
}

async function openPane($: any) {
  const r = await $.ui.open({ id: PANE, title: 'NERV', columns: 46 }).catch(() => undefined)
  paneOpen = !!r?.isPlaced
  if (paneOpen) placedOnce = true
  return r
}

export function register(on: any) {
  on('session.start', async ($: any, e: any, next: any) => {
    const r = await next(e)
    home = (await $.env.get('HOME').catch(() => '')) || ''
    runDir = (await $.env.get('XDG_RUNTIME_DIR').catch(() => '')) || '/tmp'
    hcId = String((await $.env.get('HC_TERMINAL_ID').catch(() => '')) || '')
    inHerdrApp = !!hcId
    paneId = (await $.env.get('HERDR_PANE_ID').catch(() => '')) || ''
    account = String((await $.env.get('CLAUDE_CONFIG_DIR').catch(() => '')) || '').replace(/\/+$/, '').split('/').pop()!.replace(/^\.?claude-?/i, '').toUpperCase()
    sessionId = (await $.session.id().catch(() => '')) || ''
    configDir = String((await $.env.get('CLAUDE_CONFIG_DIR').catch(() => '')) || '').replace(/\/+$/, '')
    mdlCpam = /:8317\b/.test(String((await $.env.get('ANTHROPIC_BASE_URL').catch(() => '')) || ''))
    if (mdlCpam) void refreshModels($)
    ctxEnv = String((await $.env.get('CLAUDE_CODE_MAX_CONTEXT_TOKENS').catch(() => '')) || '')
    // En la sesión del orquestador arranca en ORQ. En cualquier otra, la solapa aparece si `orq` contesta
    // (arranca en NERV y no se pide estado hasta entrar). NERV_ORQ=0 la apaga en esa sesión.
    const orqRol = (await $.env.get('ORQ_ROL').catch(() => '')) === 'orquestador'
    const orqCustom = String((await $.env.get('ORQ_ESTADO_CMD').catch(() => '')) || '')
    orqPropio = !orqCustom
    orqCmd = orqCustom || orqCmd
    orqOn = orqRol
    orqView = orqRol
    orqSub = 'flujo'
    const olPort = Number((await $.env.get('OLIMPO_PUERTO').catch(() => '')) || '')
    olimpoPort = Number.isInteger(olPort) && olPort >= 1024 && olPort <= 65535 ? olPort : 7790
    olimpoUrl = `http://127.0.0.1:${olimpoPort}`
    const envWs = olimpoWsNum(await $.env.get('ORQ_WS').catch(() => ''))
    olimpoSessionWs = envWs ?? 1
    olimpoWs = olimpoSessionWs
    olimpoWsResolved = envWs !== undefined
    olimpoPerfil = 'todo'
    olimpoTareaFiltro = 'en_curso'
    olimpoVerQuietos = false
    olimpoMapa = undefined
    olimpoMapaRaw = ''
    olimpoTareas = undefined
    olimpoTareasRaw = ''
    olimpoErr = ''
    olimpoTareasErr = ''
    olimpoNota = ''
    olimpoBooted = false
    olimpoMapaBusy = false
    olimpoTareasBusy = false
    if (orqRol) void refreshOrq($)
    else if ((await $.env.get('NERV_ORQ').catch(() => '')) !== '0') void probeOrq($)
    if (home) {
      try {
        directEmail = String(JSON.parse((await $.fs.read(`${configDir || home}/.claude.json`).catch(() => '')) || '{}')?.oauthAccount?.emailAddress || '')
      } catch {}
      if (mdlCpam) cpamCtx = cpamContexts((await $.fs.read(`${home}/.cli-proxy-api/config.yaml`).catch(() => '')) || '')
    }
    cxLog.path = String((await $.env.get('CORTEX_RECALL_EVENTS').catch(() => '')) || (home ? `${home}/.cache/cortex-recall/events.jsonl` : ''))
    await refreshTasks($)
    await loadEmails($)
    quiet = (await $.store.get('quiet').catch(() => false)) === true
    tab = ((await $.store.get('tab').catch(() => undefined)) as string) || 'magi'
    if (tab === 'crew' || tab === 'board') tab = 'live'
    for (const k of ((await $.store.get('folded').catch(() => [])) as string[]) || []) folded.add(k)
    ytRecent = ((await $.store.get('ytRecent').catch(() => [])) as string[]) || []
    applyTheme(String((await $.store.get('theme').catch(() => '')) || 'eva01'))
    await syncPrefs($)
    if (pinned) tab = pinned
    const unit = home ? await $.fs.read(`${home}/.config/systemd/user/jcode-rail.service`).catch(() => '') : ''
    ramTotal = ((unit || '').match(/JCODE_RAIL_RAM_TOTAL=(\d+)/) || [])[1] || ''
    take(await $.session.usage().catch(() => undefined))
    await $.command
      .register({ name: 'nerv', description: 'Barra NERV: abrir, /nerv quiet para apagarla, /nerv prs para refrescar PRs, /nerv tema <unidad>', argumentHint: (orqOn ? '[orq | ' : '[') + 'quiet | on | prs | cuenta <personal|gon> | magi | git | hw | vivo | forge | cortex | yt [búsqueda] | modelos | tema <eva01|eva00|eva02|eva08|mark06>]', immediate: true })
      .catch(() => undefined)
    await refreshLocal($)
    if (sessionId) await loadRecap($)
    refreshPRs($)
    if (tab === 'hw') refreshHw($)
    if (tab === 'live') void refreshLive($)
    if (tab === 'forge') refreshForge($)
    if (tab === 'cortex') refreshCortex($)
    if (tab === 'models') void refreshModels($)
    await readCortexLog($)
    $.clock.every(3000, () => {
      if (!away) readCortexLog($)
    })
    startFast($)
    if (paneId)
      $.clock.every(2000, () => {
        if (!quiet) checkFocus($)
      })
    else if (inHerdrApp) {
      await checkAppFocus($)
      $.clock.every(2000, () => {
        if (!quiet) checkAppFocus($)
      })
    }
    $.clock.every(1000, () => {
      syncPrefs($)
      if (ytVideo) void ytVideoClosed($)
    })
    $.clock.every(20000, () => {
      if (!quiet && !away) refreshLocal($)
    })
    $.clock.every(60000, () => {
      beat($)
    })
    $.clock.every(180000, () => {
      if (!quiet && !away) refreshPRs($)
    })
    if (!quiet) await openPane($)
    return r
  })

  on('session.end', async ($: any, e: any, next: any) => {
    if (sessionId) await clean($)
    return next(e)
  })

  on('command.run', { command: 'nerv' }, async ($: any, e: any) => {
    const arg = (e.args || '').trim().toLowerCase()
    if (arg === 'quiet' || arg === 'off') {
      quiet = true
      await $.store.set('quiet', true).catch(() => undefined)
      await savePrefs($, { quiet: true })
      await $.ui.close({ id: PANE }).catch(() => undefined)
      paneOpen = false
      $.ui.invalidate('ui.render')
      return { text: 'NERV en silencio. /nerv on para volver.' }
    }
    if (arg === 'debug') {
      const panes = await $.ui.panes().catch((err: any) => String(err))
      const st = { scroll: { bodyOffset, bodyMax, lastView, lastContent }, paneOpen, away, tab, unverified: unverified.size, patternBlue: patternBlue?.count || 0, confetti: now() < confettiUntil, tasks: [...tasks.values()].map((x) => x.status || 'running'), recap: !!recap, effort: effort ?? null, effortLevel: effortLevel(), effortPick: effortPick ?? null, theme: themeId, quiet, stats }
      return { text: 'nerv debug: ' + JSON.stringify(st) + ' panes=' + JSON.stringify(panes) }
    }
    if (arg.startsWith('cuenta')) {
      const id = arg.split(/\s+/)[1] || ''
      if (!acctNow()) return { text: 'esta sesión no tiene otra cuenta a la que cambiar' }
      if (!mdl.ids.length) await refreshModels($, true)
      const opts = acctOptions(acctNow(), mdl.ids)
      if (!opts.some((x) => x.id === id)) return { text: `uso: /nerv cuenta <${opts.map((x) => x.id).join('|')}> · ahora: ${acctName(acctNow())}` }
      await switchAccount($, id, true)
      return { text: `NERV: ${acctNote}` }
    }
    if (arg === 'prs') {
      await refreshPRs($)
      $.ui.invalidate('ui.render')
      return {}
    }
    if (arg.startsWith('tema') || arg.startsWith('theme')) {
      const id = arg.split(/\s+/)[1] || ''
      if (!(await setTheme($, id))) return { text: `uso: /nerv tema <${THEME_IDS.join('|')}> · activo: ${themeId}` }
      return { text: `NERV: unidad ${THEMES[themeId].label}` }
    }
    if (arg === 'orq' && orqOn) setOrqView($, true)
    if (arg === 'olimpo' && orqOn) setOrqView($, true, 'olimpo')
    if (arg === 'yt' || arg.startsWith('yt ')) {
      orqView = false
      tab = 'yt'
      await $.store.set('tab', tab).catch(() => undefined)
      const q = String(e.args || '').trim().slice(2).trim()
      if (q) {
        ytDraft = q
        void ytSearch($, q)
      } else await ytPoll($)
    }
    if (arg === 'modelos' || arg === 'models') {
      orqView = false
      tab = 'models'
      await $.store.set('tab', tab).catch(() => undefined)
      await refreshModels($, true)
    }
    if (arg === 'hw' || arg === 'vivo' || arg === 'live' || arg === 'magi' || arg === 'forge' || arg === 'git' || arg === 'nodd' || arg === 'cortex') {
      orqView = false
      tab = arg === 'hw' ? 'hw' : arg === 'vivo' || arg === 'live' ? 'live' : arg === 'forge' ? 'forge' : arg === 'git' ? 'git' : arg === 'nodd' ? 'nodd' : arg === 'cortex' ? 'cortex' : 'magi'
      await $.store.set('tab', tab).catch(() => undefined)
      if (tab === 'hw') await refreshHw($)
      if (tab === 'live') await refreshLive($)
      if (tab === 'forge') await refreshForge($)
      if (tab === 'nodd') await refreshNodd($)
      if (tab === 'cortex') await refreshCortex($)
    }
    quiet = false
    await $.store.set('quiet', false).catch(() => undefined)
    await savePrefs($, { quiet: false })
    await refreshLocal($)
    const r = await openPane($)
    $.ui.invalidate('ui.render')
    return r?.isPlaced ? {} : { text: `NERV: no hay lugar para la barra (${r?.reason || 'terminal angosta'})` }
  })

  on('ui.scroll', { requestId: PANE }, async ($: any, e: any, next: any) => {
    const card = cardAt(cardHits, bodyWin, e.pointer?.row, e.by || 0, cardScroll, cardMax)
    if (card) {
      cardScroll[card.key] = card.offset
      $.ui.invalidate('ui.render')
      return {}
    }
    if (!bodyMax) return next(e)
    bodyOffset = Math.max(0, Math.min(bodyMax, bodyOffset + (e.by || 0)))
    $.ui.invalidate('ui.render')
    return {}
  })

  on('ui.close', { id: PANE }, async ($: any, e: any, next: any) => {
    const r = await next(e)
    paneOpen = false
    return r
  })

  on('prompt.submit', async ($: any, e: any, next: any) => {
    const r = await next(e)
    if (e.origin?.kind === 'task-notification') {
      const text = String(e.text || '')
      const use = tag(text, 'tool-use-id')
      const id = tag(text, 'task-id')
      const status = tag(text, 'status') || 'completed'
      const key = (use && tasks.has(use) && use) || (id && agentToUse.get(id)) || (id && tasks.has(id) && id)
      if (key) {
        const x = tasks.get(key)
        if (x) {
          x.end = now()
          x.status = status
        }
      } else if (id) tasks.set(id, { kind: 'shell', desc: clip((tag(text, 'summary') || id).replace(/\s+/g, ' '), 80), start: now(), end: now(), status })
      $.ui.invalidate('ui.render')
    } else if (e.text && !String(e.text).startsWith('/')) {
      recap = undefined
      await beat($, String(e.text))
    }
    return r
  })

  on('turn.start', async ($: any, e: any, next: any) => {
    if (!e.agentId) {
      working = true
      turnStart = now()
      lastProgress = now()
      void $.session.id().then((s: string) => { if (s) sessionId = s }).catch(() => undefined)
    }
    return next(e)
  })

  on('turn.step', async function* ($: any, e: any, next: any) {
    if (!e.agentId) {
      const patch: any = {}
      let changed = false
      // Sólo reescribimos effort en modelos que lo soportan (cuando e.effort viene presente).
      if (effortPick && e.effort !== undefined) {
        patch.effort = effortPick
        changed = true
        if (effortPending) {
          effortPending = false
          $.ui.invalidate('ui.render')
        }
      } else if (!effortPick && e.effort !== undefined && e.effort !== effort) {
        setEffort(e.effort)
        $.ui.invalidate('ui.render')
      }
      if (mdlStepOverride) {
        patch.model = mdlStepOverride
        changed = true
      }
      if (changed) return yield* next({ ...e, ...patch })
    }
    return yield* next(e)
  })

  on('turn.complete', async ($: any, e: any, next: any) => {
    const r = await next(e)
    if (e.agentId) {
      const key = agentToUse.get(e.agentId) || e.agentId
      const x = tasks.get(key)
      if (x && !x.end) {
        x.end = now()
        x.status = e.isAborted ? 'killed' : 'completed'
      }
      $.ui.invalidate('ui.render')
      return r
    }
    working = false
    activity = undefined
    if (effortPending) effortPending = false
    if (pendingRelaunch) {
      if (e.isAborted) {
        pendingWait = 'abort'
        const msg = 'turno cortado: sigue pendiente hasta el próximo turno'
        if (pendingRelaunch.kind === 'account') setAcctNote($, `${acctName(pendingRelaunch.acctId!)}: ${msg}`)
        else ((mdlNoteFor = pendingRelaunch.id), (mdlNote = msg))
      } else {
        pendingWait = ''
        setTimeout(() => void flushPendingRelaunch($), 0)
      }
    }
    const took = now() - turnStart
    if (!e.isAborted && took > LONG_TURN_MS && !quiet) {
      const msg = `${project || 'Claude'} · ${mmss(took)}${unverified.size ? ` · ⚠ ${unverified.size} sin verificar` : ''}`
      $.ui.toast(`MISSION COMPLETE · ${msg}`, { timeoutMs: 6000 })
      const shown = await $.process.run(missionWindow(project || 'Claude', mmss(took), unverified.size), { timeoutMs: 5000 }).catch(() => undefined)
      if (shown?.exitCode !== 0 || String(shown?.stdout || '').trim() !== 'ok')
        $.process.run(missionNotify($.plugin.root, project || 'Claude', mmss(took), unverified.size, C), { timeoutMs: 5000 }).catch(() => undefined)
    }
    take(await $.session.usage().catch(() => undefined))
    refreshLocal($)
    $.ui.invalidate('ui.render')
    return r
  })

  on('session.measure', async ($: any, e: any, next: any) => {
    const r = await next(e)
    take(e)
    $.ui.invalidate('ui.render')
    return r
  })

  on('agent.spawn', async ($: any, e: any, next: any) => {
    const r = await next(e)
    if (r?.agentId) {
      const key = e.tool_use_id || r.agentId
      tasks.set(key, { kind: 'agent', desc: e.description || e.subagentType || 'subagente', start: now() })
      agentToUse.set(r.agentId, key)
    }
    $.ui.invalidate('ui.render')
    return r
  })

  on('tool.call', async ($: any, e: any, next: any) => {
    if (e.agentId) return next(e)
    activity = { tool: e.tool, label: label(e), start: now() }
    $.ui.invalidate('ui.render')
    const r = await next(e)
    activity = undefined
    if (e.tool === 'TaskCreate' || e.tool === 'TaskUpdate') {
      await refreshTasks($)
      $.ui.invalidate('ui.render')
    }
    if (r?.deny) {
      $.ui.invalidate('ui.render')
      return r
    }
    if (e.tool === 'Bash' && e.run_in_background && !r?.isError && e.tool_use_id) tasks.set(e.tool_use_id, { kind: 'shell', desc: e.description || e.command || 'comando', start: now() })
    if (r?.isError) {
      const sig = e.tool + ':' + (r.text || '').slice(0, 80)
      errCount = sig === lastErr ? errCount + 1 : 1
      lastErr = sig
      if (errCount >= 3) patternBlue = { tool: e.tool, count: errCount, text: (r.text || '').split('\n')[0] }
    } else {
      lastProgress = now()
      if (patternBlue?.tool === e.tool) patternBlue = undefined
      if (lastErr.startsWith(e.tool + ':')) {
        lastErr = ''
        errCount = 0
      }
    }
    if (EDIT_TOOLS.includes(e.tool) && !r?.isError) unverified.add(e.file_path || e.notebook_path || '?')
    if (e.tool === 'Bash' && !r?.isReadOnly && !e.run_in_background) {
      unverified.clear()
      const key = String(e.command || '').slice(0, 60)
      if (r?.isError) failedCmds.add(key)
      else if (failedCmds.delete(key)) {
        confettiUntil = now() + 2500
      }
    }
    $.ui.invalidate('ui.render')
    return r
  })

  on('session.stop', ($: any, e: any, next: any) => {
    setTimeout(() => $.ui.invalidate('ui.render'), 50)
    return next(e)
  })

  on('ui.render', { component: 'Pane' }, ($: any, e: any, next: any) => {
    if (e.requestId !== PANE) return next(e)
    try {
      return draw($, e)
    } catch (err) {
      $.ui.log(`nerv: falló el dibujo: ${err}`)
      return next(e)
    }
  })

  on('ui.render', { component: 'Spinner' }, async ($: any, e: any, next: any) => {
    if (quiet) return next(e)
    let rest: any
    try {
      const ctx = usage?.context?.percent ?? 0
      const sync = Math.min(99.9, Math.max(0, 98 - ctx + Math.sin(frame * 0.7) * 1.7))
      const doing = activity ? ` · ${activity.tool} ${mmss(now() - activity.start)}` : ''
      const mode = e.props.mode || 'thinking'
      const words = VERBS[mode] || VERBS.thinking
      const word = words[Math.floor(turnStart / 1000) % words.length]
      rest = await next({ ...e, props: { ...e.props, word, suffix: `${e.props.suffix || ''} · SYNC ${sync.toFixed(1)}%${doing}` } })
    } catch {
      return next(e)
    }
    if (e.surface !== 'terminal') return rest
    try {
      const { Box, Raster } = $.ui.resolve(e)
      if (!Raster) return rest
      return Box({ flexDirection: 'row', columnGap: 1, children: [Box({ marginTop: 1, children: [Raster({ key: 'scan', columns: SCAN_W, rows: 1, cells: scanCells(e.props.mode || 'thinking') })] }), rest] })
    } catch {
      return rest
    }
  })

  on('ui.render', { component: 'ToolUse' }, ($: any, e: any, next: any) => {
    if (quiet || e.surface !== 'terminal' || !e.props.tool) return next(e)
    try {
      if (cxTool(e.props.tool)) return cxToolCard($.ui.resolve(e), [e.props])
      const { Box, Text } = $.ui.resolve(e)
      const { g, c } = toolGlyph(e.props)
      const { name, arg } = toolHead(String(e.props.tool), e.props.input)
      const head = Text({ wrap: 'truncate', children: [Text({ color: c, children: [g + ' '] }), Text({ color: C.text, bold: true, children: [name] }), ...(arg && e.props.tool !== 'Bash' ? [Text({ color: C.muted, children: [` ${arg}`] })] : [])] })
      if (e.props.tool !== 'Bash' || !arg) return head
      return Box({ flexDirection: 'column', children: [head, Text({ wrap: 'truncate', color: C.dim, children: [`  $ ${arg}`] })] })
    } catch {
      return next(e)
    }
  })

  on('ui.render', { component: 'ToolGroup' }, ($: any, e: any, next: any) => {
    const calls: any[] = e.props.calls || []
    if (quiet || e.surface !== 'terminal' || e.props.isExpanded || !calls.length) return next(e)
    try {
      const ui = $.ui.resolve(e)
      const { Box, Text } = ui
      const cx = calls.filter((x) => cxTool(x.tool))
      const rest = cx.length ? calls.filter((x) => !cxTool(x.tool)) : calls
      if (!rest.length) return cxToolCard(ui, cx)
      const live = rest.find((x) => x.isRunning)
      const { g, c } = toolGlyph({ isRunning: !!live, isErrored: rest.some((x) => x.isErrored), isInterrupted: rest.some((x) => x.isInterrupted) })
      const now = live ? toolHead(live.tool, live.input) : undefined
      const line = Text({ wrap: 'truncate', children: [Text({ color: c, children: [g + ' '] }), Text({ color: C.muted, children: [groupSummary(rest)] }), ...(now ? [Text({ color: C.dim, children: [`  ${now.name}${now.arg && live.tool !== 'Bash' ? ' ' + now.arg : ''}`] })] : [])] })
      return cx.length ? Box({ flexDirection: 'column', children: [line, cxToolCard(ui, cx)] }) : line
    } catch {
      return next(e)
    }
  })

  on('ui.render', { component: 'UserMessage' }, async ($: any, e: any, next: any) => {
    if (quiet || e.surface !== 'terminal' || e.props.task || e.props.from) return next(e)
    const found = cxEventsFor(String(e.props.text || ''))
    if (!found.length) return next(e)
    const rest = await next(e)
    try {
      const ui = $.ui.resolve(e)
      return ui.Box({ flexDirection: 'column', children: [rest, ...found.map((ev) => cxEventCard(ui, ev))] })
    } catch {
      return rest
    }
  })

  on('ui.render', { component: 'AssistantMessage' }, ($: any, e: any, next: any) => {
    const text = String(e.props.text || '')
    if (quiet || e.surface !== 'terminal' || !text || text.length > 10000) return next(e)
    try {
      const { Box, Text, Markdown } = $.ui.resolve(e)
      if (!Markdown) return next(e)
      return Box({
        flexDirection: 'row',
        children: [Box({ width: 2, flexShrink: 0, children: [Text({ color: C.purple, children: [e.props.isFirstOfReply ? '◆' : ' '] })] }), Box({ flexGrow: 1, flexShrink: 1, children: [Markdown({ text })] })],
      })
    } catch {
      return next(e)
    }
  })

  on('ui.render', { component: 'TurnDuration' }, ($: any, e: any, next: any) => {
    if (quiet || e.surface !== 'terminal' || typeof e.props.durationMs !== 'number') return next(e)
    try {
      const { Text } = $.ui.resolve(e)
      return Text({ wrap: 'truncate', children: [Text({ color: C.purple, children: ['◆ '] }), Text({ color: C.muted, children: ['完了'] }), Text({ color: C.dim, children: [` · ${took(e.props.durationMs)}`] })] })
    } catch {
      return next(e)
    }
  })

  on('ui.render', { component: 'InfoNotice' }, ($: any, e: any, next: any) => {
    const m = /^([\w.-]+): (?:plugin\.json changed\s*[—-]\s*)?reloaded\b/.exec(String(e.props.text || ''))
    if (quiet || !m || e.surface !== 'terminal') return next(e)
    try {
      const { Text } = $.ui.resolve(e)
      return Text({ wrap: 'truncate', color: C.dim, children: [`↻ ${m[1]} recargado`] })
    } catch {
      return next(e)
    }
  })

  // La línea NERV bajo el prompt: la del engine (modo, esc to interrupt, sus pills) queda arriba intacta.
  on('ui.render', { component: 'PromptHint' }, async ($: any, e: any, next: any) => {
    const rest = await next(e)
    if (quiet || e.surface !== 'terminal') return rest
    try {
      const { Box, Text } = $.ui.resolve(e)
      void refreshCpamAuto($)
      const kept = fitSegs(statusSegs(), Math.max(10, (e.viewport?.columns || 100) - 2))
      const parts: any[] = []
      kept.forEach((sg, i) => {
        if (i) parts.push(Text({ color: C.dim, children: [STATUS_SEP] }))
        for (const [text, color, bold] of sg.parts) parts.push(Text({ color, bold: !!bold, children: [text] }))
      })
      return Box({ flexDirection: 'column', children: [rest, Box({ key: 'nerv-status', children: [Text({ wrap: 'truncate', children: parts })] })] })
    } catch {
      return rest
    }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($: any, e: any, next: any) => {
    if (quiet || paneOpen || e.props.hasSurvey) return next(e)
    const rest = await next(e)
    try {
      const { Box, Text, Button } = $.ui.resolve(e)
      const ctx = usage?.context?.percent
      const five = pct('five_hour')
      const alert = battery()
      const bits = [
        Text({ color: alert ? C.lime : C.purple, bold: true, children: [alert ? '⚠ NERV ' : '⬢ NERV '] }),
        Text({ color: C.muted, children: [`SYNC ${ctx === undefined ? '–' : Math.round(ctx) + '%'} · 5H ${five === undefined ? '–' : Math.round(five) + '%'}`] }),
      ]
      const lvl = effortLevel()
      if (lvl) bits.push(Text({ color: hex(EFFORTS[lvl - 1].hue), children: [` · EFFORT ${effortName()} ${'▰'.repeat(lvl)}${'▱'.repeat(5 - lvl)}${effortPending ? ' pendiente' : ''}`] }))
      if (unverified.size) bits.push(Text({ color: C.amber, children: [` · ⚠ ${unverified.size} sin verificar`] }))
      if (patternBlue) bits.push(Text({ color: C.orange, children: [' · ◆ PATTERN BLUE'] }))
      bits.push(Text({ color: C.dim, children: [' · /nerv'] }))
      const top: any[] = [Text({ wrap: 'truncate', children: bits })]
      const pendAcct = pendingRelaunch?.kind === 'account' ? pendingRelaunch.acctId : undefined
      if (acctNow()) top.push(Text({ color: C.dim, children: [' · '] }), Button({ key: 'band-acct', label: `${acctName(pendAcct || acctNow())}${pendAcct ? ' (pendiente)' : ''} ${acctMenu ? '▴' : '▾'}`, plain: true, onPress: () => acctToggle($) }))
      const rows: any[] = [Box({ key: 'band-top', flexDirection: 'row', children: top })]
      if (acctNow() && acctMenu) {
        const opts: any[] = [Text({ color: C.dim, children: ['  cambiar a → '] })]
        for (const a of acctOptions(acctNow(), mdl.ids)) opts.push(Button({ key: 'band-go-' + a.id, label: `${acctName(a.id)} · ${a.tag}`, plain: true, onPress: () => void switchAccount($, a.id) }))
        if (acctNote) opts.push(Text({ color: C.amber, children: ['  ' + acctNote] }))
        rows.push(Box({ key: 'band-menu', flexDirection: 'row', children: opts }))
      } else if (acctNow() && acctNote && (pendingRelaunch?.kind === 'account' || acctNote.includes('pendiente') || (acctNote.startsWith('⚠') && now() - acctNoteAt < 10000))) {
        rows.push(Box({ key: 'band-note', flexDirection: 'row', children: [Text({ color: C.amber, children: ['  ' + acctNote] })] }))
      }
      return Box({ flexDirection: 'column', children: [...rows, rest] })
    } catch {
      return rest
    }
  })
}
