// Particle portrait shaders. Every particle carries three positions: where it flies in from
// (aStart), its place in the face (position), and its spot in the network below (aStream).
// Uniforms blend between them, so assembling, scattering and the mouse push cost no CPU work.

export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uAssemble;
uniform float uScatter;
uniform float uRepel;
uniform vec2 uMouse;
uniform float uSize;
uniform float uScale;
uniform float uHalfHeight;
uniform float uInvert;
attribute vec3 aStart;
attribute vec3 aStream;
attribute vec3 aData; // luminance, edge, seed
varying float vAlpha;
varying float vLum;

void main() {
  // Day theme draws ink on paper: dark areas get the strong dots, like a halftone print.
  float lum = mix(aData.x, 1.0 - aData.x, uInvert);
  float edge = aData.y;
  float seed = aData.z;

  float a = clamp(uAssemble * 1.35 - seed * 0.35, 0.0, 1.0);
  a = a >= 1.0 ? 1.0 : 1.0 - pow(2.0, -10.0 * a);
  vec3 pos = mix(aStart, position, a);
  pos.xy += vec2(sin(uTime * 1.1 + seed * 40.0), cos(uTime * 0.9 + seed * 31.0)) * 0.012;

  vec2 away = pos.xy - uMouse;
  float push = uRepel * smoothstep(0.95, 0.0, length(away));
  pos.xy += normalize(away + vec2(1e-4)) * push * 0.42;
  pos.z += push * 0.6;

  float s = clamp(uScatter * 1.6 - seed * 0.6, 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);
  vec3 swirl = vec3(
    sin(seed * 91.0 + uTime * 0.6),
    cos(seed * 57.0 + uTime * 0.5),
    sin(seed * 23.0 + uTime * 0.4)
  ) * sin(s * 3.14159) * 1.6;
  pos = mix(pos, aStream, s) + swirl;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  float size = uSize * (0.5 + lum * 0.55 + edge * 0.35) * mix(1.0, 0.55, s);
  gl_PointSize = size * uScale / -mvPosition.z;
  // Fade the bottom of the shirt instead of cutting it off at the photo's edge.
  float bottom = smoothstep(-uHalfHeight, -uHalfHeight + 1.4, position.y);
  vAlpha = (0.16 + 0.84 * max(lum, edge * 0.8)) * smoothstep(0.0, 0.25, a) * mix(bottom, 0.35, s);
  vLum = lum;
}
`

export const particleFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHot;
uniform float uIntensity;
uniform float uAdditive;
varying float vAlpha;
varying float vLum;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  vec3 color = mix(uColor, uHot, vLum * vLum) * uIntensity;
  // Additive (night): brightness carries the glow. Normal (day): ink-like dots on cream.
  gl_FragColor = vec4(color * mix(1.0, soft, uAdditive), vAlpha * soft);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
