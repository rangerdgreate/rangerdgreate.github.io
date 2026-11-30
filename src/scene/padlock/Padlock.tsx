import { ProceduralPadlock } from './ProceduralPadlock'
import type { PadlockModelProps } from './types'

export type PadlockModel = 'procedural'

/** The seam for swapping in a modelled padlock: add a model id and its component here. */
export function Padlock({ model = 'procedural', ...props }: PadlockModelProps & { model?: PadlockModel }) {
  switch (model) {
    case 'procedural':
      return <ProceduralPadlock {...props} />
  }
}
