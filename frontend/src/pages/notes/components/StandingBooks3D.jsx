import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Creates a subtle paper-edge texture for the exposed page block of 3D hardcover books.
 */
function createPageEdgeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#F7F1E2";
  ctx.fillRect(0, 0, 64, 128);

  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(180, 165, 138, 0.25)" : "rgba(255, 255, 255, 0.35)";
    ctx.fillRect(0, y, 64, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a soft ground contact shadow texture beneath the 3 books.
 */
function createGroundShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 32, 6, 64, 32, 60);
  grad.addColorStop(0, "rgba(70, 44, 12, 0.5)");
  grad.addColorStop(0.55, "rgba(70, 44, 12, 0.2)");
  grad.addColorStop(1, "rgba(70, 44, 12, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a single 3D hardcover book with curved spine, front/back boards,
 * recessed cream page block, and optional gold spine bands.
 * Origin is at the bottom-right corner so tilting leans naturally on the shelf.
 */
function build3DBook({
  width,
  height,
  depth,
  coverColor,
  bandColor,
  pageTex,
  roughness = 0.52,
}) {
  const book = new THREE.Group();
  const boardThick = 0.036;
  const spineRadius = depth / 2;

  const coverMat = new THREE.MeshStandardMaterial({
    color: coverColor,
    roughness,
    metalness: 0.06,
  });

  const pageMat = new THREE.MeshStandardMaterial({
    map: pageTex,
    roughness: 0.85,
    metalness: 0.0,
  });

  // Inner mesh centered at X = -depth/2..+depth/2? Let's make spine along -Z / +X:
  // Spine faces camera-left (-X / +Z). Let's orient book thickness along X (`depth`) and cover width along Z (`width`),
  // so looking from +Z we see the spine (`X` width = `depth`) and angled side cover (`Z` width = `width`)!
  const inner = new THREE.Group();
  inner.position.set(-depth / 2, height / 2, 0);
  book.add(inner);

  // Page block
  const pagesGeo = new THREE.BoxGeometry(depth - boardThick * 2, height - 0.07, width - 0.05);
  const pagesMesh = new THREE.Mesh(pagesGeo, pageMat);
  pagesMesh.position.set(0, 0, -0.02);
  inner.add(pagesMesh);

  // Left & Right Hardcover Boards
  const boardGeo = new THREE.BoxGeometry(boardThick, height, width);
  const leftBoard = new THREE.Mesh(boardGeo, coverMat);
  leftBoard.position.set(-depth / 2 + boardThick / 2, 0, 0);
  inner.add(leftBoard);

  const rightBoard = new THREE.Mesh(boardGeo, coverMat);
  rightBoard.position.set(depth / 2 - boardThick / 2, 0, 0);
  inner.add(rightBoard);

  // Rounded front Spine facing +Z
  const spineGeo = new THREE.CylinderGeometry(
    spineRadius,
    spineRadius,
    height,
    24,
    1,
    false,
    -Math.PI / 2,
    Math.PI
  );
  const spineMesh = new THREE.Mesh(spineGeo, coverMat);
  spineMesh.position.set(0, 0, width / 2 - 0.01);
  inner.add(spineMesh);

  // Subtle decorative spine bands
  if (bandColor) {
    const bandMat = new THREE.MeshStandardMaterial({
      color: bandColor,
      roughness: 0.3,
      metalness: 0.55,
    });
    const bandGeo = new THREE.CylinderGeometry(
      spineRadius + 0.008,
      spineRadius + 0.008,
      0.032,
      24,
      1,
      true,
      -Math.PI / 2,
      Math.PI
    );
    const topBand = new THREE.Mesh(bandGeo, bandMat);
    topBand.position.set(0, height * 0.34, width / 2 - 0.01);
    inner.add(topBand);

    const botBand = new THREE.Mesh(bandGeo, bandMat);
    botBand.position.set(0, -height * 0.34, width / 2 - 0.01);
    inner.add(botBand);
  }

  return book;
}

/**
 * Interactive Three.js 3D Leaning Book Trio for the Postgraduate shelf right edge.
 */
export default function StandingBooks3D({ className = "", onFallback }) {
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

    const size = 160;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
    camera.position.set(-0.65, 1.38, 5.1);
    camera.lookAt(0.05, 0.74, 0);

    // Warm studio lighting matching the Study Library alcove
    const ambient = new THREE.AmbientLight(0xfff6e5, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d0, 1.9);
    keyLight.position.set(-2.5, 4.0, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf6dfc0, 0.9);
    fillLight.position.set(3.2, 1.4, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe7ad, 0.85);
    rimLight.position.set(1.5, 2.5, -3.5);
    scene.add(rimLight);

    const group = new THREE.Group();
    group.position.set(0.18, -0.1, 0);
    scene.add(group);

    const pageTex = createPageEdgeTexture();
    const shadowTex = createGroundShadowTexture();

    // Ground shadow plane
    const shadowGeo = new THREE.PlaneGeometry(2.35, 1.15);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(-0.22, 0.005, 0.05);
    group.add(shadowPlane);

    // 1. Upright Amber-Gold Book (far right)
    const goldBook = build3DBook({
      width: 1.05,
      height: 1.82,
      depth: 0.4,
      coverColor: 0xd08e32,
      bandColor: 0xfbe09d,
      pageTex,
      roughness: 0.44,
    });
    goldBook.position.set(0.58, 0, 0);
    goldBook.rotation.y = 0.24;
    group.add(goldBook);

    // 2. Leaning Ivory/Cream Book (middle)
    const ivoryBook = build3DBook({
      width: 0.96,
      height: 1.64,
      depth: 0.34,
      coverColor: 0xebe2ce,
      bandColor: null,
      pageTex,
      roughness: 0.58,
    });
    ivoryBook.position.set(0.22, 0, 0.06);
    ivoryBook.rotation.y = 0.28;
    ivoryBook.rotation.z = -0.12;
    group.add(ivoryBook);

    // 3. Leaning Forest-Green Book (front left)
    const greenBook = build3DBook({
      width: 0.94,
      height: 1.48,
      depth: 0.36,
      coverColor: 0x265c3b,
      bandColor: 0xe6c373,
      pageTex,
      roughness: 0.48,
    });
    greenBook.position.set(-0.16, 0, 0.14);
    greenBook.rotation.y = 0.32;
    greenBook.rotation.z = -0.22;
    group.add(greenBook);

    let animId = null;
    let targetHover = 0;
    let currentHover = 0;

    const el = renderer.domElement;
    const onEnter = () => { targetHover = 1; };
    const onLeave = () => { targetHover = 0; };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      currentHover += (targetHover - currentHover) * 0.1;
      group.rotation.y = -0.12 + currentHover * 0.18;
      greenBook.rotation.z = -0.22 + currentHover * 0.04;
      ivoryBook.rotation.z = -0.12 + currentHover * 0.02;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      pageTex.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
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
