// What @react-three/fiber gets when it imports 'three' (see the fiberThreeSubset plugin in
// vite.config.ts). R3F's <Canvas> registers `import * as THREE` as its JSX catalogue, which
// pulls all of three.js (190 KB gzipped) into the bundle and defeats tree-shaking. Handing it
// only the members its internals use, plus the elements this site writes as JSX (<group>),
// keeps the 3D chunk under the 250 KB budget.
//
// If you add a new lowercase JSX element (e.g. <mesh>), export its class here too.
export {
  ACESFilmicToneMapping,
  BasicShadowMap,
  Clock,
  Color,
  ColorManagement,
  Group,
  Layers,
  LinearSRGBColorSpace,
  NoToneMapping,
  Object3D,
  OrthographicCamera,
  PCFShadowMap,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Raycaster,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  Vector3,
  VSMShadowMap,
  WebGLRenderer,
} from 'three'
