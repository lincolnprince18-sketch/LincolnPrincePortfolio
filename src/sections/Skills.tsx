import { capabilities, skillGroups } from '../content/skills'
import { Heading } from '../components/ui/Heading'
import { CapabilityGlyph } from '../components/ui/CapabilityGlyph'

export function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <Heading id="skills-title">WHAT I DO.</Heading>
      <ul className="caps">
        {capabilities.map((c) => (
          <li key={c.title} className="cap">
            <h3>{c.title.toUpperCase()}</h3>
            <p>{c.text}</p>
            <CapabilityGlyph glyph={c.glyph} />
          </li>
        ))}
      </ul>
      <h3 className="subhead">Skills and technologies</h3>
      <dl className="stack">
        {skillGroups.map((group) => (
          <div key={group.name}>
            <dt>{group.name}</dt>
            <dd>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
