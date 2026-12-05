import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Generates a warm antique cream & golden-tan world map CanvasTexture + bump heightmap
 * matching the studio clay/vintage 3D globe aesthetic.
 */
function createGlobeTextures() {
  const width = 1024;
  const height = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");

  // Warm parchment-cream ocean
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, "#F6EEDC");
  oceanGrad.addColorStop(0.5, "#EFE2C6");
  oceanGrad.addColorStop(1, "#E5D3AE");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Base ocean height (low)
  bCtx.fillStyle = "#2A2A2A";
  bCtx.fillRect(0, 0, width, height);

  // Subtle latitude / longitude graticule lines
  ctx.strokeStyle = "rgba(155, 108, 48, 0.14)";
  ctx.lineWidth = 1.2;
  for (let lat = 1; lat < 6; lat++) {
    const y = (lat / 6) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let lon = 0; lon < 12; lon++) {
    const x = (lon / 12) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Stylized world continents in normalized [0..1] equirectangular coordinates
  const continents = [
    // North America
    [
      [0.10, 0.19], [0.16, 0.15], [0.26, 0.16], [0.33, 0.21],
      [0.31, 0.28], [0.27, 0.34], [0.24, 0.42], [0.21, 0.46],
      [0.18, 0.40], [0.15, 0.34], [0.11, 0.27],
    ],
    // Greenland
    [
      [0.33, 0.08], [0.40, 0.07], [0.42, 0.14], [0.37, 0.18], [0.33, 0.14],
    ],
    // South America
    [
      [0.24, 0.48], [0.30, 0.49], [0.36, 0.56], [0.35, 0.65],
      [0.31, 0.75], [0.27, 0.85], [0.25, 0.78], [0.24, 0.64], [0.22, 0.55],
    ],
    // Europe
    [
      [0.44, 0.17], [0.51, 0.15], [0.57, 0.19], [0.56, 0.27],
      [0.50, 0.31], [0.45, 0.29], [0.43, 0.23],
    ],
    // Africa
    [
      [0.44, 0.34], [0.53, 0.34], [0.59, 0.41], [0.61, 0.50],
      [0.57, 0.63], [0.53, 0.73], [0.49, 0.68], [0.47, 0.55],
      [0.42, 0.47], [0.41, 0.39],
    ],
    // Madagascar
    [
      [0.62, 0.60], [0.64, 0.59], [0.64, 0.67], [0.61, 0.66],
    ],
    // Asia
    [
      [0.57, 0.16], [0.68, 0.13], [0.80, 0.16], [0.89, 0.21],
      [0.86, 0.30], [0.81, 0.38], [0.75, 0.44], [0.69, 0.47],
      [0.64, 0.42], [0.58, 0.35], [0.56, 0.26],
    ],
    // Japan / SE Islands
    [
      [0.87, 0.26], [0.90, 0.25], [0.89, 0.34], [0.86, 0.33],
    ],
    [
      [0.76, 0.49], [0.83, 0.48], [0.85, 0.53], [0.78, 0.54],
    ],
    // Australia
    [
      [0.77, 0.60], [0.85, 0.58], [0.90, 0.64], [0.89, 0.73],
      [0.82, 0.75], [0.76, 0.69],
    ],
    // Antarctica strip
    [
      [0.02, 0.91], [0.28, 0.89], [0.55, 0.90], [0.82, 0.89],
      [0.98, 0.91], [0.98, 0.99], [0.02, 0.99],
    ],
  ];

  const drawSmoothPoly = (targetCtx, pts, close = true) => {
    targetCtx.beginPath();
    const mapped = pts.map(([px, py]) => [px * width, py * height]);
    const len = mapped.length;
    const startMidX = (mapped[len - 1][0] + mapped[0][0]) / 2;
    const startMidY = (mapped[len - 1][1] + mapped[0][1]) / 2;
    targetCtx.moveTo(startMidX, startMidY);
    for (let i = 0; i < len; i++) {
      const next = mapped[(i + 1) % len];
      const midX = (mapped[i][0] + next[0]) / 2;
      const midY = (mapped[i][1] + next[1]) / 2;
      targetCtx.quadraticCurveTo(mapped[i][0], mapped[i][1], midX, midY);
    }
    if (close) targetCtx.closePath();
  };

  continents.forEach((poly) => {
    // Color map: warm caramel-ochre continents with crisp sienna coastline
    drawSmoothPoly(ctx, poly);
    const landGrad = ctx.createLinearGradient(0, 0, width, height);
    landGrad.addColorStop(0, "#D7A666");
    landGrad.addColorStop(0.5, "#C7924F");
    landGrad.addColorStop(1, "#B77F3D");
    ctx.fillStyle = landGrad;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#915E27";
    ctx.stroke();

    // Bump map: raised continents
    drawSmoothPoly(bCtx, poly);
    bCtx.fillStyle = "#E6E6E6";
    bCtx.fill();
    bCtx.lineWidth = 2;
    bCtx.strokeStyle = "#888888";
    bCtx.stroke();
  });

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 4;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = 4;

  return { colorTex, bumpTex };
}

/**
 * Interactive Three.js 3D Vintage Desk Globe on Stand.
 * Gently auto-rotates on its tilted axis and supports drag-to-spin.
 */
export default function DesktopGlobe3D({ className = "", onFallback }) {
  const containerRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onFallback?.();
      return;
    }

    const size = 160;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 25);
    camera.position.set(0, 0.12, 6.0);
    camera.lookAt(0, -0.04, 0);

    // Warm studio 3-point lighting matching the Study Library shelf lights
    const ambientLight = new THREE.AmbientLight(0xfff7e8, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff3d4, 2.0);
    keyLight.position.set(-2.8, 3.8, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf6dfc0, 0.9);
    fillLight.position.set(3.5, 1.2, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe6a8, 0.85);
    rimLight.position.set(1.2, -1.8, -3.2);
    scene.add(rimLight);

    const globeAssembly = new THREE.Group();
    globeAssembly.position.y = -0.06;
    scene.add(globeAssembly);

    // ── 1. Tilted Axis Group (Sphere + C-Meridian Ring + Axle Pins) ──
    const tiltGroup = new THREE.Group();
    tiltGroup.position.set(0, 0.36, 0);
    tiltGroup.rotation.z = -0.34;
    globeAssembly.add(tiltGroup);

    const { colorTex, bumpTex } = createGlobeTextures();

    const sphereGeo = new THREE.SphereGeometry(1.0, 64, 48);
    const sphereMat = new THREE.MeshStandardMaterial({
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.028,
      roughness: 0.42,
      metalness: 0.04,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.rotation.y = -0.6;
    tiltGroup.add(sphere);

    // Warm satin gold/brass stand material
    const standMat = new THREE.MeshStandardMaterial({
      color: 0xd4a259,
      roughness: 0.34,
      metalness: 0.28,
    });

    // C-shaped meridian cradle wrapping right side from South Pole to North Pole
    const ringRadius = 1.15;
    const ringGeo = new THREE.TorusGeometry(ringRadius, 0.065, 24, 64, Math.PI * 1.04);
    const meridianRing = new THREE.Mesh(ringGeo, standMat);
    meridianRing.rotation.z = -Math.PI * 0.52;
    tiltGroup.add(meridianRing);

    // North & South Pole axle pins & finials
    const pinGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.24, 20);
    const northPin = new THREE.Mesh(pinGeo, standMat);
    northPin.position.y = 1.07;
    tiltGroup.add(northPin);

    const southPin = new THREE.Mesh(pinGeo, standMat);
    southPin.position.y = -1.07;
    tiltGroup.add(southPin);

    const capGeo = new THREE.SphereGeometry(0.088, 20, 16);
    const northCap = new THREE.Mesh(capGeo, standMat);
    northCap.position.y = 1.21;
    tiltGroup.add(northCap);

    const southCap = new THREE.Mesh(capGeo, standMat);
    southCap.position.y = -1.21;
    tiltGroup.add(southCap);

    // ── 2. Vertical Stem & Stepped Circular Base (sits flush on shelf) ──
    const stemGeo = new THREE.CylinderGeometry(0.085, 0.11, 0.44, 28);
    const stem = new THREE.Mesh(stemGeo, standMat);
    stem.position.set(0, -0.96, 0);
    globeAssembly.add(stem);

    // Lathe profile for smooth stepped round pedestal
    const basePoints = [
      new THREE.Vector2(0.0, -1.36),
      new THREE.Vector2(0.76, -1.36),
      new THREE.Vector2(0.78, -1.32),
      new THREE.Vector2(0.74, -1.27),
      new THREE.Vector2(0.62, -1.25),
      new THREE.Vector2(0.42, -1.20),
      new THREE.Vector2(0.18, -1.16),
      new THREE.Vector2(0.0, -1.16),
    ];
    const baseGeo = new THREE.LatheGeometry(basePoints, 48);
    const baseMesh = new THREE.Mesh(baseGeo, standMat);
    globeAssembly.add(baseMesh);

    // ── 3. Animation + Pointer Drag Interaction ──
    let animId = null;
    let isDragging = false;
    let lastX = 0;
    let dragVelocity = 0;

    const canvasEl = renderer.domElement;
    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      dragVelocity = 0;
      setDragging(true);
      canvasEl.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragVelocity = dx * 0.015;
      sphere.rotation.y += dragVelocity;
    };
    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      setDragging(false);
      canvasEl.releasePointerCapture?.(e.pointerId);
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        sphere.rotation.y += 0.0045 + dragVelocity;
        dragVelocity *= 0.92;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      colorTex.dispose();
      bumpTex.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      ringGeo.dispose();
      pinGeo.dispose();
      capGeo.dispose();
      stemGeo.dispose();
      baseGeo.dispose();
      standMat.dispose();
      renderer.dispose();
    };
  }, [onFallback]);

  return (
    <div
      ref={containerRef}
      title="Drag to spin 3D globe"
      className={`relative select-none shrink-0 z-20 ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
      style={{
        filter: "drop-shadow(0 6px 8px rgba(78, 52, 18, 0.25))",
      }}
    />
  );
}
