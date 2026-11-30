import { useEffect, useMemo, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BloomEffect, EffectComposer, EffectPass, RenderPass } from 'postprocessing'
import { HalfFloatType } from 'three'
import type { SceneBus } from './bus'
import { createQuality } from './quality'

/**
 * Renders the scene through a bloom pass that only catches HDR colours (> 1): packets, nodes,
 * the shield and the brightest particles. Watches the frame rate and lowers quality if needed.
 */
export function Effects({ bus }: { bus: SceneBus }) {
  const { gl, scene, camera, size, setDpr } = useThree()
  const dpr = useThree((state) => state.viewport.dpr)
  const [bloom, setBloom] = useState(true)

  const composer = useMemo(() => {
    const effectComposer = new EffectComposer(gl, { frameBufferType: HalfFloatType })
    effectComposer.addPass(new RenderPass(scene, camera))
    effectComposer.addPass(
      new EffectPass(
        camera,
        new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1, luminanceSmoothing: 0.25, intensity: 0.85, radius: 0.7 }),
      ),
    )
    return effectComposer
  }, [gl, scene, camera])

  useEffect(() => composer.setSize(size.width, size.height), [composer, size, dpr])
  useEffect(() => () => composer.dispose(), [composer])

  const quality = useMemo(
    () =>
      createQuality({
        maxDpr: window.devicePixelRatio || 1,
        onChange: (level) => {
          bus.quality = level
          setDpr(level.dpr)
          setBloom(level.bloom)
        },
      }),
    [bus, setDpr],
  )

  useFrame((_, delta) => {
    quality.sample(delta * 1000)
    if (bloom) composer.render(delta)
    else gl.render(scene, camera)
  }, 1)

  return null
}
