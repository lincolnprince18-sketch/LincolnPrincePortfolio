export interface ContactConfig {
  email: string
  endpoint: string
  github: string
  linkedin: string
}

export interface Message {
  name: string
  reply: string
  body: string
}

export type Errors = Partial<Record<keyof Message, string>>
export type Delivery = 'endpoint' | 'mailto' | 'copy'

export function validate(m: Message): Errors {
  const errors: Errors = {}
  if (!m.name.trim()) errors.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.reply.trim())) errors.reply = 'Enter an email address like name@domain.com.'
  if (m.body.trim().length < 10) errors.body = 'Write at least 10 characters.'
  return errors
}

export function deliveryMode(c: ContactConfig): Delivery {
  if (c.endpoint) return 'endpoint'
  if (c.email) return 'mailto'
  return 'copy'
}

export function formatMessage(m: Message): string {
  return `${m.body.trim()}\n\nFrom: ${m.name.trim()} <${m.reply.trim()}>`
}

export function mailtoHref(email: string, m: Message): string {
  const subject = encodeURIComponent(`Portfolio enquiry from ${m.name.trim()}`)
  return `mailto:${email}?subject=${subject}&body=${encodeURIComponent(formatMessage(m))}`
}

/** Only http(s) links are ever rendered. */
export function safeUrl(url: string | undefined): string | undefined {
  return url && /^https?:\/\//i.test(url) ? url : undefined
}
