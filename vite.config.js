import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

const SOUND_IDS = ['zen', 'bell', 'gong', 'pip', 'ping', 'resonance'];
const SOUND_EXTS = ['.mp3', '.ogg', '.wav'];

function resolveCustomSoundsMap() {
  const soundsDir = path.resolve('.', 'public', 'sounds');
  const entries = {};
  if (!fs.existsSync(soundsDir)) return entries;

  for (const id of SOUND_IDS) {
    for (const ext of SOUND_EXTS) {
      const candidate = path.join(soundsDir, `${id}${ext}`);
      if (fs.existsSync(candidate)) {
        entries[id] = `/sounds/${id}${ext}`;
        break;
      }
    }
  }
  return entries;
}

function customSoundsPlugin() {
  const virtualId = 'virtual:custom-sounds';
  const resolvedVirtualId = `\0${virtualId}`;

  return {
    name: 'breakmark-custom-sounds',
    resolveId(id) {
      if (id === virtualId) return resolvedVirtualId;
    },
    load(id) {
      if (id === resolvedVirtualId) {
        return `export default ${JSON.stringify(resolveCustomSoundsMap())};`;
      }
    },
    configureServer(server) {
      const soundsDir = path.resolve('.', 'public', 'sounds');
      if (fs.existsSync(soundsDir)) {
        server.watcher.add(soundsDir);
      }
      const invalidate = (changedPath) => {
        if (!changedPath || !changedPath.includes(`${path.sep}sounds${path.sep}`)) return;
        const mod = server.moduleGraph.getModuleById(resolvedVirtualId);
        if (mod) server.moduleGraph.invalidateModule(mod);
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig({
  root: '.',
  plugins: [tailwindcss(), customSoundsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve('.'),
    },
  },
  server: {
    port: 3000,
    open: false,
  },
  build: {
    outDir: 'dist',
  }
});
