import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Local play uses the default base path. GitHub Pages will need a
// repository base later, after the local game loop works.
export default defineConfig({
  plugins: [react()],
})
