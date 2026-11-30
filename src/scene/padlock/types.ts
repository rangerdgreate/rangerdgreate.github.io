import type { Material, MeshPhysicalMaterial } from 'three'

/**
 * What any padlock model receives. The procedural model is the default; a Blender .glb can
 * implement the same props later (load it in a GltfPadlock and apply `chrome` to its meshes).
 */
export type PadlockModelProps = {
  chrome: MeshPhysicalMaterial
  keyhole: Material
  /** X-ray look: every mesh gets a twin with this see-through shell material. */
  shell: Material
}
