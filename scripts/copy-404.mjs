// GitHub Pages has no SPA fallback, so unknown paths serve 404.html. Make it the app.
import { copyFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'dist/404.html');
