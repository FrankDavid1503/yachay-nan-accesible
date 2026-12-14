import seed from '../datos/demo.json'

export const { student, courses, requestTypes, rules } = seed
export type Course = (typeof courses)[number]
export const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const numerals = ['uno', 'dos', 'tres', 'cuatro', 'cinco']
export const modes = ['keyboard', 'scan', 'voice', 'head', 'gesture', 'dwell'] as const
export const scales = [100, 125, 150, 200] as const
export const defaultPreferences = {
  primaryMode: 'keyboard' as (typeof modes)[number],
  scanIntervalMs: seed.preferences.scanIntervalMs,
  switchKey: 'Space' as 'Space' | 'Enter',
  dwellMs: seed.preferences.dwellMs,
  sensitivity: 'medium' as 'low' | 'medium' | 'high',
  gestureType: 'mouthOpen' as 'mouthOpen' | 'smile',
  gestureMs: 500,
  headScroll: false,
  voiceLanguage: 'es-PE' as 'es-PE' | 'es-ES',
  voiceAux: false,
  textScale: 100 as (typeof scales)[number],
  highContrast: false,
  readAloud: false,
}
export type Preferences = typeof defaultPreferences
export type Enrollment = { id: string; courseIds: string[]; confirmedAt: string; status: 'confirmed' }
export type RequestRecord = { id: string; typeId: string; reason: string; createdAt: string; status: 'registered' }

export const overlaps = (course: Course, other: Course) => course.id !== other.id
  && course.day === other.day && course.start < other.end && other.start < course.end

export function enrollmentErrors(ids: string[], catalog = courses) {
  const problems: string[] = []
  const selected = catalog.filter(course => ids.includes(course.id))
  if (selected.length < rules.minCourses) problems.push('Selecciona al menos una asignatura.')
  if (ids.length !== new Set(ids).size) problems.push('Una asignatura aparece más de una vez.')
  if (ids.some(id => !catalog.some(course => course.id === id))) problems.push('Una asignatura no está en el catálogo.')
  if (totalCredits(selected) > rules.maxCredits) problems.push(`Superas el máximo de ${rules.maxCredits} créditos.`)
  for (const [index, course] of selected.entries()) {
    for (const other of selected.slice(index + 1)) {
      if (overlaps(course, other)) {
        problems.push(`Choque de horario el ${course.day.toLowerCase()} entre ${course.name} y ${other.name}.`)
      }
    }
  }
  return problems
}

export const totalCredits = (list: Course[]) => list.reduce((sum, course) => sum + course.credits, 0)
export const selectedCourses = (ids: string[]) => courses.filter(course => ids.includes(course.id))
export const typeName = (id: string) => requestTypes.find(type => type.id === id)?.name ?? 'Trámite demo'
export const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
export const formattedDate = (value: string) => new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Lima',
}).format(new Date(value))

export const prefix = 'uncp-demo:v1:'
export type StoreKey = 'preferences' | 'enrollment' | 'requests' | 'session'

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Formato inválido')
  return value as Record<string, unknown>
}

export function preferencesFrom(value: unknown): Preferences {
  const raw = object(value)
  const result = { ...defaultPreferences }
  function accept<K extends keyof Preferences>(key: K, valid: (item: unknown) => boolean) {
    if (key in raw) {
      if (!valid(raw[key])) throw new Error('Preferencia inválida')
      result[key] = raw[key] as Preferences[K]
    }
  }
  const among = (...values: unknown[]) => (item: unknown) => values.includes(item)
  const integerBetween = (min: number, max: number) => (item: unknown) =>
    typeof item === 'number' && Number.isInteger(item) && item >= min && item <= max
  accept('primaryMode', among(...modes))
  accept('scanIntervalMs', integerBetween(750, 5000))
  accept('switchKey', among('Space', 'Enter'))
  accept('dwellMs', integerBetween(600, 3000))
  accept('sensitivity', among('low', 'medium', 'high'))
  accept('gestureType', among('mouthOpen', 'smile'))
  accept('gestureMs', integerBetween(300, 1500))
  accept('headScroll', among(true, false))
  accept('voiceLanguage', among('es-PE', 'es-ES'))
  accept('textScale', among(...scales))
  for (const key of ['voiceAux', 'highContrast', 'readAloud'] as const) accept(key, among(true, false))
  return result
}

const validDate = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value))

export function enrollmentFrom(value: unknown): Enrollment | null {
  if (value === null) return null
  const row = object(value)
  if (typeof row.id !== 'string' || row.status !== 'confirmed' || !validDate(row.confirmedAt)
    || !Array.isArray(row.courseIds) || enrollmentErrors(row.courseIds).length) throw new Error('Matrícula inválida')
  return row as Enrollment
}

export function requestsFrom(value: unknown): RequestRecord[] {
  if (!Array.isArray(value)) throw new Error('Solicitudes inválidas')
  const ids = new Set<string>()
  return value.map(item => {
    const row = object(item)
    if (typeof row.id !== 'string' || !/^DEMO-\d{4,}$/.test(row.id) || ids.has(row.id)
      || !requestTypes.some(type => type.id === row.typeId)
      || typeof row.reason !== 'string' || row.reason.length > rules.maxReasonLength
      || !validDate(row.createdAt) || row.status !== 'registered') throw new Error('Solicitud inválida')
    ids.add(row.id)
    return row as RequestRecord
  })
}

export function makeRequest(records: RequestRecord[], typeId: string, reason: string): RequestRecord {
  if (!requestTypes.some(type => type.id === typeId) || reason.length > rules.maxReasonLength) throw new Error('Solicitud inválida')
  const next = Math.max(0, ...records.map(record => Number(record.id.slice(5)))) + 1
  return { id: `DEMO-${String(next).padStart(4, '0')}`, typeId, reason: reason.trim(), createdAt: new Date().toISOString(), status: 'registered' }
}

const storage = (key: StoreKey) => key === 'session' ? window.sessionStorage : window.localStorage

export function load<T>(key: StoreKey, fallback: T, parse: (raw: unknown) => T, warn: () => void): T {
  try {
    const raw = storage(key).getItem(prefix + key)
    return raw === null ? fallback : parse(JSON.parse(raw))
  } catch {
    warn()
    return fallback
  }
}

const volatileKeys = new Set<StoreKey>()

export function current<T>(key: StoreKey, fallback: T, parse: (raw: unknown) => T, warn: () => void): T {
  return volatileKeys.has(key) ? fallback : load(key, fallback, parse, warn)
}

export function save(key: StoreKey, value: unknown, warn: () => void) {
  try {
    storage(key).setItem(prefix + key, JSON.stringify(value))
    volatileKeys.delete(key)
  } catch {
    volatileKeys.add(key)
    warn()
  }
}

export async function withAcademicLock<T>(action: () => T): Promise<T> {
  return navigator.locks ? navigator.locks.request('uncp-demo-academic', action) : action()
}
