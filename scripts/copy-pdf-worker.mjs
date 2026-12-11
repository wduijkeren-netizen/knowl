import { copyFileSync, mkdirSync } from 'node:fs'

// De PDF-lezer heeft een apart hulpbestand nodig. We zetten de versie uit node_modules in public/,
// zodat die altijd overeenkomt met de geïnstalleerde pdfjs-dist.
mkdirSync('public', { recursive: true })
copyFileSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs', 'public/pdf.worker.min.mjs')
