import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Demos } from '../sections/Demos'
import { Experience } from '../sections/Experience'
import { CaseStudyModal } from '../components/CaseStudyModal'
import { MotionHost } from '../motion/MotionHost'
import { SceneHost } from '../scene/SceneHost'
import { Intro } from '../sections/Intro'
import { Lock } from '../sections/Lock'
import { Proof } from '../sections/Proof'
import { ResumeSummary } from '../sections/ResumeSummary'
import { Tools } from '../sections/Tools'
import { Work } from '../sections/Work'

export function HomePage() {
  return (
    <>
      <Intro />
      <Lock />
      <About />
      <Work />
      <Demos />
      <Experience />
      <Tools />
      <Proof />
      <Contact />
      <ResumeSummary />
      <SceneHost />
      <MotionHost />
      <CaseStudyModal />
    </>
  )
}
