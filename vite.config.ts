import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const resume = fileURLToPath(new URL('./public/resume/Ranger_Aganon_F_Wagayen_Resume.pdf', import.meta.url))
const hasResume = existsSync(resume) && readFileSync(resume).subarray(0, 5).toString() === '%PDF-'

/** Gives @react-three/fiber a tree-shakable subset of three.js (see src/scene/three-for-fiber.ts). */
const fiberThreeSubset = (): Plugin => {
  const subset = fileURLToPath(new URL('./src/scene/three-for-fiber.ts', import.meta.url))
  return {
    name: 'fiber-three-subset',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'three' && importer && /[\\/]@react-three[\\/]fiber[\\/]/.test(importer)) return subset
      return null
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [fiberThreeSubset(), react()],
  define: {
    __RESUME_AVAILABLE__: JSON.stringify(hasResume),
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  build: { target: 'es2022' },
})
