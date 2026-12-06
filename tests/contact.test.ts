import { describe, expect, it } from 'vitest'
import { deliveryMode, mailtoHref, safeUrl, validate } from '../src/lib/contact'
import { projects } from '../src/content/projects'

const good = { name: 'Tari', reply: 'tari@example.com', body: 'Hello, I would like to talk.' }
const empty = { email: '', endpoint: '', github: '', linkedin: '' }

describe('contact', () => {
  it('accepts a complete message', () => expect(validate(good)).toEqual({}))
  it('flags every bad field', () =>
    expect(Object.keys(validate({ name: ' ', reply: 'x@', body: 'hi' }))).toEqual(['name', 'reply', 'body']))
  it('picks the best configured delivery', () => {
    expect(deliveryMode(empty)).toBe('copy')
    expect(deliveryMode({ ...empty, email: 'a@b.co' })).toBe('mailto')
    expect(deliveryMode({ ...empty, email: 'a@b.co', endpoint: 'https://x.test' })).toBe('endpoint')
  })
  it('encodes mailto content', () => {
    const href = mailtoHref('a@b.co', { ...good, body: 'A & B? Yes, please' })
    expect(href).toContain('A%20%26%20B%3F')
  })
  it('rejects non-web links', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined()
    expect(safeUrl('')).toBeUndefined()
    expect(safeUrl('https://github.com')).toBe('https://github.com')
  })
})

describe('project content', () => {
  it('has unique ids and an honest status', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
    for (const p of projects) expect(p.status).not.toMatch(/complete|launched|live/i)
  })
})
