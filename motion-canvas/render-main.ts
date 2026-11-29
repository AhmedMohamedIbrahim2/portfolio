import {bootstrap, Logger, MetaFile, Renderer, ValueDispatcher, Vector2} from '@motion-canvas/core';
import scene from './src/scene';

declare global {
  interface Window {
    saveFrame?: (name: string, dataUrl: string) => Promise<void>;
    renderDone?: (ok: boolean) => void;
  }
}

const FramesExporter = {
  id: 'frames-png',
  displayName: 'Frames PNG',
  meta() {
    return null as never;
  },
  async create() {
    return {
      async start() {},
      async handleFrame(canvas: HTMLCanvasElement, frame: number) {
        await window.saveFrame?.(String(frame).padStart(4, '0'), canvas.toDataURL('image/png'));
      },
      async stop() {},
    };
  },
};

const framesPlugin = {
  name: 'frames-plugin',
  exporters() {
    return [FramesExporter];
  },
};

async function run() {
  const desc = scene as unknown as {onReplaced?: unknown; config: unknown};
  desc.onReplaced ??= new ValueDispatcher(desc.config);

  const logger = new Logger();
  logger.onLogged.subscribe((e) => console.log('[mc]', e.level, e.message, e.object ? JSON.stringify(e.object).slice(0,300) : '', e.stack ? String(e.stack).slice(0,300) : ''));
  const project = bootstrap(
    'logo-mark',
    {core: '0.0.0', two: '0.0.0', ui: '0.0.0', vitePlugin: '0.0.0'},
    [framesPlugin],
    {name: 'logo-mark', scenes: [scene as never]},
    new MetaFile('project.meta', false),
    new MetaFile('settings', false),
    logger,
  );
  console.log("project booted", typeof project, typeof project.meta); const renderer = new Renderer(project);
  renderer.onFinished.subscribe((result) => { console.log("finished result:", result); window.renderDone?.(result === 0); });
  await renderer.render({
    name: project.name,
    range: [0, 3.5],
    fps: 30,
    size: new Vector2(960, 540),
    exporter: {name: 'frames-png', options: {}},
  });
}

run().catch((e) => {
  console.log("run error:", e.message, e.stack);
  window.renderDone?.(false);
});

console.log('render-main loaded');
window.addEventListener('error', (e) => console.log('window error:', e.message));
window.addEventListener('unhandledrejection', (e) => console.log('unhandled:', String(e.reason)));
