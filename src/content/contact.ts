import type { ContactConfig } from '../lib/contact'

// Values come from .env.local (see .env.example). Nothing is invented here.
export const contactConfig: ContactConfig = {
  email: import.meta.env.VITE_CONTACT_EMAIL ?? '',
  endpoint: import.meta.env.VITE_CONTACT_ENDPOINT ?? '',
  github: import.meta.env.VITE_GITHUB_URL ?? '',
  linkedin: import.meta.env.VITE_LINKEDIN_URL ?? '',
}
