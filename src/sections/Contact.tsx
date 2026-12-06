import { useState, type FormEvent } from 'react'
import { contactConfig } from '../content/contact'
import { Heading } from '../components/ui/Heading'
import { deliveryMode, formatMessage, mailtoHref, safeUrl, validate, type Errors, type Message } from '../lib/contact'

const mode = deliveryMode(contactConfig)
const action = { endpoint: 'Send message', mailto: 'Open in email app', copy: 'Copy message' }[mode]
const hint = {
  endpoint: 'Your message is sent directly from this page.',
  mailto: 'This opens a ready-written email in your email app.',
  copy: 'Direct sending is not set up yet. Write your message here and copy it to share with me.',
}[mode]

const empty: Message = { name: '', reply: '', body: '' }
const fields = [
  { key: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { key: 'reply', label: 'Your email', type: 'email', autoComplete: 'email' },
  { key: 'body', label: 'Message', type: 'textarea', autoComplete: 'off' },
] as const

export function Contact() {
  const [message, setMessage] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  const links = [
    { label: 'Email', href: contactConfig.email && `mailto:${contactConfig.email}` },
    { label: 'GitHub', href: safeUrl(contactConfig.github) },
    { label: 'LinkedIn', href: safeUrl(contactConfig.linkedin) },
  ].filter((l) => l.href)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validate(message)
    setErrors(found)
    setStatus('')
    const first = Object.keys(found)[0]
    if (first) {
      ;(e.currentTarget.elements.namedItem(first) as HTMLElement).focus()
      return
    }
    if (mode === 'mailto') {
      window.location.href = mailtoHref(contactConfig.email, message)
      setStatus('Opening your email app. If nothing happens, use the Email link instead.')
    } else if (mode === 'copy') {
      try {
        await navigator.clipboard.writeText(formatMessage(message))
        setStatus('Message copied.')
      } catch {
        setStatus('Copying was blocked. Select your message and copy it manually.')
      }
    } else {
      setSending(true)
      try {
        const res = await fetch(contactConfig.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: message.name, email: message.reply, message: message.body }),
          signal: AbortSignal.timeout(15000),
        })
        if (!res.ok) throw new Error(String(res.status))
        setMessage(empty)
        setStatus('Message sent.')
      } catch {
        setStatus('The message was not sent. Check your connection and try again.')
      } finally {
        setSending(false)
      }
    }
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <Heading id="contact-title">LET’S BUILD SOMETHING MEANINGFUL.</Heading>
      <div className="contact__grid">
        <div>
          <p className="lead">Have a project, an opportunity or an idea worth building? Tell me about it.</p>
          {links.length > 0 && (
            <ul className="contact__links">
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...(l.label !== 'Email' && { target: '_blank', rel: 'noreferrer' })}>{l.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <form onSubmit={submit} noValidate>
          {fields.map((f) => {
            const props = {
              id: `f-${f.key}`,
              name: f.key,
              value: message[f.key],
              autoComplete: f.autoComplete,
              required: true,
              maxLength: f.key === 'body' ? 3000 : 120,
              'aria-invalid': !!errors[f.key],
              'aria-describedby': errors[f.key] ? `e-${f.key}` : undefined,
              onChange: (e: { target: { value: string } }) => setMessage((m) => ({ ...m, [f.key]: e.target.value })),
            }
            return (
              <div className="field" key={f.key}>
                <label htmlFor={`f-${f.key}`}>{f.label}</label>
                {f.type === 'textarea' ? <textarea rows={5} {...props} /> : <input type={f.type} {...props} />}
                {errors[f.key] && <p className="field__error" id={`e-${f.key}`}>{errors[f.key]}</p>}
              </div>
            )
          })}
          <button className="btn" type="submit" disabled={sending}>{sending ? 'Sending…' : action}</button>
          <p className="muted">{hint}</p>
          <p className="form-status" role="status">{status}</p>
        </form>
      </div>
    </section>
  )
}
