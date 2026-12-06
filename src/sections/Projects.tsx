import type { PointerEvent } from 'react'
import { projects, type Project } from '../content/projects'
import { Heading } from '../components/ui/Heading'
import { ProjectArtwork } from '../components/ui/ProjectArtwork'
import { safeUrl } from '../lib/contact'

// Pointer position drives a CSS spotlight and a small tilt on the artwork.
function track(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--x', ((e.clientX - r.left) / r.width).toFixed(3))
  el.style.setProperty('--y', ((e.clientY - r.top) / r.height).toFixed(3))
}
function reset(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty('--x')
  e.currentTarget.style.removeProperty('--y')
}

function ProjectCard({ project }: { project: Project }) {
  const github = safeUrl(project.githubUrl)
  const demo = safeUrl(project.demoUrl)
  const [shot, ...more] = project.screenshots
  return (
    <article className="project" onPointerMove={track} onPointerLeave={reset} aria-labelledby={`${project.id}-name`}>
      <div className="project__visual">
        {shot ? <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" /> : <ProjectArtwork art={project.art} />}
      </div>
      <div className="project__body">
        <p className="status">{project.status}</p>
        <h3 id={`${project.id}-name`}>{project.name}</h3>
        <p>{project.summary}</p>
        {project.technologies.length > 0 ? (
          <ul className="tags" aria-label="Technologies">
            {project.technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : (
          <p className="muted">Technology list to be added.</p>
        )}
        {more.length > 0 && (
          <div className="shots">
            {more.map((s) => (
              <img key={s.src} src={s.src} alt={s.alt} loading="lazy" decoding="async" />
            ))}
          </div>
        )}
        <p className="muted">
          {!shot && (project.note ? `${project.note} Screenshots are not available yet.` : 'Illustration only. Screenshots are not available yet.')}
        </p>
        {(github || demo) && (
          <div className="project__links">
            {github && <a className="btn btn--ghost btn--small" href={github} target="_blank" rel="noreferrer">View on GitHub</a>}
            {demo && <a className="btn btn--ghost btn--small" href={demo} target="_blank" rel="noreferrer">Watch the demo</a>}
          </div>
        )}
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <Heading id="projects-title">SELECTED PROJECTS.</Heading>
      <p className="lead">Work at different stages, each labelled with where it really is.</p>
      <div className="projects">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </section>
  )
}
