cd "$(dirname "$0")" && npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=dist/fig3d.js --log-level=warning && ls -la dist/fig3d.js && gzip -c dist/fig3d.js | wc -c
