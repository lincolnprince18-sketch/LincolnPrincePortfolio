import { profile } from '../../content/profile'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__mark" aria-hidden="true" data-text={`${profile.brand.toUpperCase()}.`} />
      <div className="footer__row">
        <p>{profile.tagline}</p>
        <p>© {new Date().getFullYear()} {profile.fullName}</p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  )
}
