import { RichText } from '../components/RichText'
import { currentlyLearning, ojtDay, timeline } from '../data/profile'
import './experience.css'

export function Experience() {
  return (
    <section id="experience" className="section experience" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title" className="marker">
          <span className="roman" aria-hidden="true">
            III
          </span>
          <span>
            <span aria-hidden="true">· </span>Experience
          </span>
        </h2>

        <ol className="timeline">
          {timeline.map((entry) => (
            <li key={entry.title} className="timeline__item">
              <p className="timeline__when mono">
                <RichText text={entry.when} />
              </p>
              <h3 className="timeline__title">{entry.title}</h3>
              <p className="timeline__detail">{entry.detail}</p>
            </li>
          ))}
        </ol>

        <div className="experience__more">
          <section className="ojt-day" aria-labelledby="ojt-day-title">
            <h3 id="ojt-day-title">A day in my OJT</h3>
            <ol className="ojt-day__steps">
              {ojtDay.map((step) => (
                <li key={step.time}>
                  <span className="label">{step.time}</span>
                  <span className="ojt-day__task">{step.task}</span>
                </li>
              ))}
            </ol>
          </section>
          <aside className="learning corner-frame" aria-labelledby="learning-title">
            <span className="corner-frame__b" aria-hidden="true" />
            <h3 id="learning-title">Currently learning</h3>
            <p>
              <RichText text={currentlyLearning} />
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}
