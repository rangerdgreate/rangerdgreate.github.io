import { credentials } from '../data/credentials'
import { profile, skillGroups, timeline } from '../data/profile'
import { projects } from '../data/projects'
import { RichText } from '../components/RichText'
import './resume-summary.css'

/**
 * Print-only resume summary. Hidden on screen (the page itself carries the same facts);
 * "Resume ↓" prints it while no PDF has been added. __RESUME_AVAILABLE__ switches the
 * button to a real download once public/resume/…pdf exists.
 */
export function ResumeSummary() {
  return (
    <section id="resume" className="resume-summary" aria-labelledby="resume-title">
      <h2 id="resume-title">{profile.name}</h2>
      <p>
        4th-year BS Information Technology, major in Computer Security · {profile.university} · Class of{' '}
        {profile.classOf}
      </p>
      <p className="resume-print-contact">
        {profile.email} · github.com/{profile.handle} ·{' '}
        {profile.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} · {profile.location}
      </p>
      <h3>Experience</h3>
      <ul>
        {timeline.map((entry) => (
          <li key={entry.title}>
            <RichText text={entry.when} /> — {entry.title}: {entry.detail}
          </li>
        ))}
      </ul>
      <h3>Projects</h3>
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <strong>{project.name}</strong> (<RichText text={project.role} />) — {project.summary}
          </li>
        ))}
      </ul>
      <h3>Credentials</h3>
      <ul>
        {credentials.map((credential) => (
          <li key={credential.code}>{credential.title}</li>
        ))}
      </ul>
      <h3>Skills</h3>
      <p>{skillGroups.flatMap((group) => group.skills).join(', ')}</p>
      {!__RESUME_AVAILABLE__ && <p className="resume-summary__note">Summary printed from rangerdgreate.github.io</p>}
    </section>
  )
}
