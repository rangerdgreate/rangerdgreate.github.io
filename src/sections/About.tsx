import { Decrypt } from '../components/Decrypt'
import { XrayNote } from '../components/XrayNote'
import { PortraitFrame } from '../components/PortraitFrame'
import { aboutFacts, profile } from '../data/profile'
import './about.css'

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <XrayNote>image · WebP srcset (640 / 1122 px), lazy · the x-ray half is a CSS filter on the same file</XrayNote>
      <div className="wrap about__grid">
        <PortraitFrame />
        <div className="about__copy">
          <p className="marker">
            <span className="roman" aria-hidden="true">
              I
            </span>
            <span>
              <span aria-hidden="true">· </span>Hi, I’m Ranger
            </span>
          </p>
          <Decrypt as="h2" id="about-title" className="title-xl chrome-text" text="The defender behind the lock." />
          <p className="lede">{profile.introduction}</p>
          <dl className="facts">
            {aboutFacts.map((fact) => (
              <div key={fact.label} className="facts__item">
                <dt className="label">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
