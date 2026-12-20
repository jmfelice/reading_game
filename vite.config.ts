import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Local play keeps the default `/` base. The GitHub Pages project site
// is served under the repository name, so the Pages build uses /reading_game/.
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES === 'true' ? '/reading_game/' : '/',
})
