import { describe, expect, it } from 'vitest'
import { courses, defaultPreferences, enrollmentErrors, enrollmentFrom, makeRequest, normalize, preferencesFrom, requestsFrom, selectedCourses, totalCredits } from './data'

describe('Matrícula de demostración', () => {
  it('exige una asignatura y calcula siete créditos para los cursos 1 y 3', () => {
    expect(enrollmentErrors([])).toContain('Selecciona al menos una asignatura.')
    expect(enrollmentErrors(['C01', 'C03'])).toEqual([])
    expect(totalCredits(selectedCourses(['C01', 'C03']))).toBe(7)
  })
  it('rechaza duplicados, choques y cursos ajenos al catálogo', () => {
    expect(enrollmentErrors(['C01', 'C01'])).toContain('Una asignatura aparece más de una vez.')
    expect(enrollmentErrors(['C01', 'C05'])[0]).toMatch(/Choque de horario el lunes/)
    expect(enrollmentErrors(['otro'])).toContain('Una asignatura no está en el catálogo.')
  })
  it('permite horarios consecutivos y rechaza más de 22 créditos', () => {
    const injected = [{ ...courses[0], credits: 12 }, { ...courses[4], start: '11:00', end: '14:00', credits: 11 }]
    expect(enrollmentErrors(['C01', 'C05'], injected)).toEqual(['Superas el máximo de 22 créditos.'])
    expect(enrollmentErrors(['C01', 'C05'], [injected[0], { ...injected[1], credits: 10 }])).toEqual([])
  })
  it('rechaza un registro persistido inválido', () => {
    expect(() => enrollmentFrom({ id: 'MAT-DEMO-0001', status: 'confirmed', confirmedAt: 'hoy', courseIds: ['C04'] })).toThrow()
  })
})

describe('Preferencias, trámites y comandos', () => {
  it('recupera campos faltantes y rechaza tipos y rangos inválidos', () => {
    expect(preferencesFrom({ textScale: 150, highContrast: true })).toEqual({ ...defaultPreferences, textScale: 150, highContrast: true })
    expect(() => preferencesFrom({ scanIntervalMs: 5001 })).toThrow()
    expect(() => preferencesFrom({ highContrast: 'true' })).toThrow()
  })
  it('asigna folios distintos y conserva el motivo opcional', () => {
    const first = makeRequest([], 'T03', '  ')
    const next = makeRequest([first], 'T01', 'Uso personal')
    expect(first).toMatchObject({ id: 'DEMO-0001', status: 'registered', reason: '' })
    expect(next).toMatchObject({ id: 'DEMO-0002', reason: 'Uso personal' })
    expect(requestsFrom([first, next])).toEqual([first, next])
    expect(() => requestsFrom([first, first])).toThrow()
    expect(() => makeRequest([], 'T03', 'x'.repeat(301))).toThrow()
  })
  it('normaliza tildes, puntuación y espacios sin reducir frases a coincidencias parciales', () => {
    expect(normalize(' ¡ABRIR   MATRÍCULA! ')).toBe('abrir matricula')
    expect(normalize('No confirmar matrícula')).toBe('no confirmar matricula')
  })
})
