import { ToolIcon } from '../components/ToolIcon'
import { XrayNote } from '../components/XrayNote'
import { skillGroups, tools } from '../data/profile'
import './tools.css'

export function Tools() {
  return (
    <section id="tools" className="section tools" aria-labelledby="tools-title">
      <XrayNote>icons · Simple Icons paths (CC0), tree-shaken to the eight used</XrayNote>
      <div className="wrap">
        <div className="section-head">
          <h2 id="tools-title" className="tools__title">
            Tools + Skills
          </h2>
        </div>
        <div className="tools__layout">
          <div>
            <h3 className="label tools__sub">Tools I use</h3>
            <ul className="tool-grid">
              {tools.map((tool) => (
                <li key={tool.name} className="tool-tile">
                  <ToolIcon id={tool.icon} />
                  <span>{tool.name}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="label tools__sub">Skills checklist</h3>
            <div className="skill-groups">
              {skillGroups.map((group) => (
                <div key={group.id} className="skill-group">
                  <h4>{group.title}</h4>
                  <ul className="checklist">
                    {group.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
