import * as THREE from "three";

const LOGICAL_SIZE = 180;

let sharedRenderer = null;
let sharedDpr = 1;
let contextFailed = false;
let animFrameId = null;
const widgets = new Set();

function getRenderer() {
  if (contextFailed) return null;
  if (sharedRenderer) return sharedRenderer;

  try {
    sharedDpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(sharedDpr);
    renderer.setSize(LOGICAL_SIZE, LOGICAL_SIZE, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.07;

    renderer.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      contextFailed = true;
      sharedRenderer = null;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      widgets.forEach((w) => w.onFallback?.());
      widgets.clear();
    });

    sharedRenderer = renderer;
    return sharedRenderer;
  } catch {
    contextFailed = true;
    return null;
  }
}

function renderLoop(now) {
  if (widgets.size === 0) {
    animFrameId = null;
    return;
  }

  const renderer = getRenderer();
  if (!renderer) {
    animFrameId = null;
    return;
  }

  const timeSec = now * 0.001;
  const srcCanvas = renderer.domElement;

  widgets.forEach((widget) => {
    const { canvas, ctx, scene, camera, onTick } = widget;
    if (!ctx || !canvas.isConnected) return;

    onTick?.(timeSec);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(srcCanvas, 0, 0, canvas.width, canvas.height);
  });

  animFrameId = requestAnimationFrame(renderLoop);
}

/**
 * Registers a lightweight 2D target <canvas> to be rendered using the single
 * shared Three.js WebGL context (prevents "Too many active WebGL contexts").
 */
export function registerWebGLWidget({ canvas, scene, camera, onTick, onFallback }) {
  const renderer = getRenderer();
  if (!renderer) {
    onFallback?.();
    return () => {};
  }

  const targetSize = Math.round(LOGICAL_SIZE * sharedDpr);
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext("2d");

  const entry = { canvas, ctx, scene, camera, onTick, onFallback };
  widgets.add(entry);

  // Render first frame immediately so there's zero blank flash
  onTick?.(performance.now() * 0.001);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(scene, camera);
  ctx?.clearRect(0, 0, canvas.width, canvas.height);
  ctx?.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);

  if (!animFrameId) {
    animFrameId = requestAnimationFrame(renderLoop);
  }

  return () => {
    widgets.delete(entry);
    if (widgets.size === 0 && animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  };
}
