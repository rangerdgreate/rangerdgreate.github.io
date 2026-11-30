import { CaseStudy } from '../components/CaseStudy'
import { getProject } from '../data/projects'
import type { ProjectId } from '../data/projects'

export function CaseStudyPage({ id }: { id: ProjectId }) {
  return (
    <div className="page wrap">
      <CaseStudy project={getProject(id)!} level={1} />
    </div>
  )
}
