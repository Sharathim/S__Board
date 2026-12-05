import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Creates a soft radial contact shadow texture beneath the ceramic pot.
 */
function createPotShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
  grad.addColorStop(0, "rgba(68, 44, 14, 0.52)");
  grad.addColorStop(0.55, "rgba(68, 44, 14, 0.2)");
  grad.addColorStop(1, "rgba(68, 44, 14, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a realistic curved 3D heart-shaped pothos leaf geometry.
 * Origin is at the leaf stem attachment (base).
 */
function createCurvedLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.28, 0.04, -0.36, 0.36, -0.22, 0.62);
  shape.bezierCurveTo(-0.12, 0.80, -0.04, 0.92, 0, 1.0);
  shape.bezierCurveTo(0.04, 0.92, 0.12, 0.80, 0.22, 0.62);
  shape.bezierCurveTo(0.36, 0.36, 0.28, 0.04, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural arch along the midrib + gentle cupping along the blade width
    const arch = Math.sin(y * Math.PI) * 0.14 - y * y * 0.08;
    const cup = Math.abs(x) * 0.16;
    pos.setZ(i, arch + cup);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Interactive Three.js 3D Ceramic Potted Pothos Plant for the Undergraduate shelf.
 */
export default function PottedPlant3D({ className = "", onFallback }) {
  const containerRef = useRef(null);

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

    const size = 180;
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
    const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 20);
    camera.position.set(0.25, 1.35, 4.95);
    camera.lookAt(-0.02, 0.72, 0);

    // Warm studio 3-point lighting matching Study Library
    const ambient = new THREE.AmbientLight(0xfff8ea, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff3d4, 2.0);
    keyLight.position.set(-2.5, 4.2, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef7e4, 0.95);
    fillLight.position.set(3.2, 1.5, 2.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe8b0, 0.85);
    rimLight.position.set(1.2, 2.6, -3.4);
    scene.add(rimLight);

    const plantRoot = new THREE.Group();
    plantRoot.position.set(0.06, -0.05, 0);
    scene.add(plantRoot);

    // ── 1. Ground Contact Shadow ──
    const shadowTex = createPotShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.5, 1.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, 0.005, 0);
    plantRoot.add(shadowMesh);

    // ── 2. Glazed Ceramic Pot (LatheGeometry) ──
    const potPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.42, 0.06),
      new THREE.Vector2(0.51, 0.25),
      new THREE.Vector2(0.57, 0.54),
      new THREE.Vector2(0.59, 0.78),
      new THREE.Vector2(0.61, 0.84),
      new THREE.Vector2(0.58, 0.86),
      new THREE.Vector2(0.54, 0.83),
      new THREE.Vector2(0.53, 0.72),
    ];
    const potGeo = new THREE.LatheGeometry(potPoints, 48);
    const potMat = new THREE.MeshStandardMaterial({
      color: 0xfbf8f1,
      roughness: 0.28,
      metalness: 0.03,
    });
    const potMesh = new THREE.Mesh(potGeo, potMat);
    plantRoot.add(potMesh);

    // Dark rich potting soil disc
    const soilGeo = new THREE.CylinderGeometry(0.53, 0.5, 0.06, 32);
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x453324,
      roughness: 0.95,
      metalness: 0.0,
    });
    const soilMesh = new THREE.Mesh(soilGeo, soilMat);
    soilMesh.position.y = 0.74;
    plantRoot.add(soilMesh);

    // ── 3. Foliage Group (Crown + Trailing Vines) ──
    const foliageGroup = new THREE.Group();
    foliageGroup.position.set(0, 0.75, 0);
    plantRoot.add(foliageGroup);

    const leafGeo = createCurvedLeafGeometry();
    const leafMats = [
      new THREE.MeshStandardMaterial({
        color: 0x74cb43,
        roughness: 0.44,
        metalness: 0.03,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x52a52f,
        roughness: 0.48,
        metalness: 0.03,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x357a20,
        roughness: 0.52,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    ];

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x408427,
      roughness: 0.65,
      metalness: 0.02,
    });

    const addLeafWithStem = ({
      endPos,
      midPos,
      scale = 0.7,
      rotX = 0,
      rotY = 0,
      rotZ = 0,
      matIdx = 0,
      startPos = [0, 0, 0],
    }) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(...startPos),
        new THREE.Vector3(...midPos),
        new THREE.Vector3(...endPos),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 10, 0.018, 6, false);
      const stem = new THREE.Mesh(tubeGeo, stemMat);
      foliageGroup.add(stem);

      const leaf = new THREE.Mesh(leafGeo, leafMats[matIdx % leafMats.length]);
      leaf.position.set(...endPos);
      leaf.scale.setScalar(scale);
      leaf.rotation.set(rotX, rotY, rotZ);
      foliageGroup.add(leaf);
    };

    // Crown leaves radiating naturally upward & outward
    const crownSpecs = [
      // Tall center & back dark leaves
      { midPos: [-0.04, 0.25, -0.08], endPos: [-0.06, 0.44, -0.14], scale: 0.68, rotX: -0.25, rotY: 0.2, rotZ: 0.08, matIdx: 2 },
      { midPos: [0.12, 0.24, -0.10], endPos: [0.22, 0.40, -0.18], scale: 0.64, rotX: -0.3, rotY: -0.35, rotZ: -0.28, matIdx: 2 },
      { midPos: [-0.16, 0.22, -0.06], endPos: [-0.30, 0.36, -0.10], scale: 0.65, rotX: -0.2, rotY: 0.4, rotZ: 0.42, matIdx: 2 },
      // Mid bright & medium leaves
      { midPos: [0.02, 0.18, 0.04], endPos: [0.04, 0.34, 0.08], scale: 0.72, rotX: 0.38, rotY: 0.1, rotZ: -0.05, matIdx: 0 },
      { midPos: [-0.18, 0.15, 0.06], endPos: [-0.36, 0.24, 0.12], scale: 0.70, rotX: 0.42, rotY: 0.55, rotZ: 0.58, matIdx: 1 },
      { midPos: [0.18, 0.16, 0.05], endPos: [0.36, 0.25, 0.10], scale: 0.68, rotX: 0.36, rotY: -0.5, rotZ: -0.56, matIdx: 0 },
      { midPos: [-0.22, 0.08, 0.16], endPos: [-0.42, 0.12, 0.26], scale: 0.66, rotX: 0.72, rotY: 0.65, rotZ: 0.78, matIdx: 0 },
      { midPos: [0.22, 0.08, 0.14], endPos: [0.42, 0.11, 0.24], scale: 0.64, rotX: 0.68, rotY: -0.6, rotZ: -0.74, matIdx: 1 },
      // Forward rim-hugging lush leaves
      { midPos: [-0.05, 0.10, 0.18], endPos: [-0.10, 0.14, 0.34], scale: 0.62, rotX: 0.92, rotY: 0.22, rotZ: 0.20, matIdx: 0 },
      { midPos: [0.12, 0.09, 0.18], endPos: [0.22, 0.12, 0.34], scale: 0.60, rotX: 0.88, rotY: -0.28, rotZ: -0.30, matIdx: 1 },
      { midPos: [-0.30, 0.06, -0.02], endPos: [-0.48, 0.08, 0.02], scale: 0.58, rotX: 0.62, rotY: 0.9, rotZ: 0.92, matIdx: 1 },
      { midPos: [0.30, 0.06, -0.02], endPos: [0.48, 0.07, 0.02], scale: 0.56, rotX: 0.58, rotY: -0.9, rotZ: -0.9, matIdx: 2 },
    ];
    crownSpecs.forEach(addLeafWithStem);

    // ── 4. Two Cascading Trailing Vines spilling over the front-left rim ──
    const vine1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.02, 0.20),
      new THREE.Vector3(-0.42, 0.06, 0.38),
      new THREE.Vector3(-0.56, -0.20, 0.44),
      new THREE.Vector3(-0.62, -0.52, 0.42),
      new THREE.Vector3(-0.58, -0.82, 0.38),
    ]);
    const vine1Geo = new THREE.TubeGeometry(vine1Curve, 22, 0.017, 6, false);
    foliageGroup.add(new THREE.Mesh(vine1Geo, stemMat));

    const vine1Leaves = [
      { pos: [-0.46, -0.04, 0.40], scale: 0.46, rot: [1.35, 0.45, 0.65], matIdx: 0 },
      { pos: [-0.57, -0.28, 0.45], scale: 0.44, rot: [1.55, 0.35, 0.28], matIdx: 1 },
      { pos: [-0.62, -0.56, 0.43], scale: 0.42, rot: [1.65, 0.25, 0.15], matIdx: 0 },
      { pos: [-0.58, -0.82, 0.38], scale: 0.38, rot: [1.82, 0.15, -0.08], matIdx: 2 },
    ];
    vine1Leaves.forEach((l) => {
      const m = new THREE.Mesh(leafGeo, leafMats[l.matIdx]);
      m.position.set(...l.pos);
      m.scale.setScalar(l.scale);
      m.rotation.set(...l.rot);
      foliageGroup.add(m);
    });

    const vine2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.02, 0.28),
      new THREE.Vector3(-0.24, 0.04, 0.50),
      new THREE.Vector3(-0.34, -0.26, 0.54),
      new THREE.Vector3(-0.36, -0.58, 0.50),
    ]);
    const vine2Geo = new THREE.TubeGeometry(vine2Curve, 18, 0.015, 6, false);
    foliageGroup.add(new THREE.Mesh(vine2Geo, stemMat));

    const vine2Leaves = [
      { pos: [-0.28, -0.06, 0.52], scale: 0.42, rot: [1.45, 0.22, 0.35], matIdx: 1 },
      { pos: [-0.35, -0.34, 0.54], scale: 0.40, rot: [1.62, 0.18, 0.12], matIdx: 0 },
      { pos: [-0.36, -0.58, 0.50], scale: 0.36, rot: [1.78, 0.1, -0.12], matIdx: 1 },
    ];
    vine2Leaves.forEach((l) => {
      const m = new THREE.Mesh(leafGeo, leafMats[l.matIdx]);
      m.position.set(...l.pos);
      m.scale.setScalar(l.scale);
      m.rotation.set(...l.rot);
      foliageGroup.add(m);
    });

    // ── 5. Gentle Breeze + Interactive Hover Sway ──
    let animId = null;
    let targetHover = 0;
    let currentHover = 0;
    const startTime = performance.now();

    const el = renderer.domElement;
    const onEnter = () => { targetHover = 1; };
    const onLeave = () => { targetHover = 0; };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = (performance.now() - startTime) * 0.001;
      currentHover += (targetHover - currentHover) * 0.08;

      const breeze = Math.sin(t * 1.45) * 0.025 + Math.sin(t * 2.3) * 0.01;
      foliageGroup.rotation.z = breeze + currentHover * Math.sin(t * 5.0) * 0.035;
      foliageGroup.rotation.y = currentHover * 0.18 + Math.sin(t * 0.9) * 0.02;
      plantRoot.rotation.y = currentHover * 0.12;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      potGeo.dispose();
      potMat.dispose();
      soilGeo.dispose();
      soilMat.dispose();
      leafGeo.dispose();
      leafMats.forEach((m) => m.dispose());
      stemMat.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
        }
      });
      renderer.dispose();
    };
  }, [onFallback]);

  return (
    <div
      ref={containerRef}
      className={`relative select-none shrink-0 z-20 ${className}`}
    />
  );
}
