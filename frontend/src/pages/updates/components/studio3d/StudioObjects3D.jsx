import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { registerStudioWidget } from "./updatesWebGLRenderer";
import { Calendar, Megaphone, Sparkles, Trophy } from "lucide-react";

/**
 * Soft radial shadow texture placed directly under each 3D sculpture on the oak ledge.
 */
function createContactShadowTexture(rgbaInner = "rgba(62, 40, 12, 0.45)") {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, rgbaInner);
  grad.addColorStop(0.55, "rgba(62, 40, 12, 0.16)");
  grad.addColorStop(1, "rgba(62, 40, 12, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Bulletproof rounded-rect helper for older Android/Safari WebView Canvas2D contexts.
 */
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * High-resolution dynamic CanvasTexture for the 3D Desk Flip Calendar face.
 */
function createCalendarFaceTexture(dateObj, active) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");

  // Warm parchment paper background
  ctx.fillStyle = "#FCFBF6";
  ctx.fillRect(0, 0, 320, 340);

  // Subtle paper border
  ctx.strokeStyle = "#E5DEC9";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 304, 324);

  // Top color header band (amber gold or vibrant emerald when active)
  const headerGrad = ctx.createLinearGradient(0, 0, 320, 96);
  if (active) {
    headerGrad.addColorStop(0, "#F59E0B");
    headerGrad.addColorStop(1, "#D97706");
  } else {
    headerGrad.addColorStop(0, "#248D37");
    headerGrad.addColorStop(1, "#155E24");
  }
  ctx.fillStyle = headerGrad;
  ctx.fillRect(10, 10, 300, 88);

  // Binder punch holes
  ctx.fillStyle = "#2F261D";
  [92, 160, 228].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, 30, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  const monthStr = dateObj
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const dayNum = String(dateObj.getDate()).padStart(2, "0");
  const weekdayStr = dateObj
    .toLocaleDateString("en-US", { weekday: "short" })
    .toUpperCase();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 28px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(monthStr, 160, 80);

  // Giant bold day number
  ctx.fillStyle = "#17241B";
  ctx.font = "900 132px Inter, system-ui, sans-serif";
  ctx.fillText(dayNum, 160, 232);

  // Bottom event tag pill
  ctx.fillStyle = active ? "#FEF3C7" : "#ECF5E4";
  drawRoundedRect(ctx, 62, 260, 196, 44, 22);
  ctx.fill();

  ctx.fillStyle = active ? "#92400E" : "#1D5E29";
  ctx.font = "800 19px Inter, system-ui, sans-serif";
  ctx.fillText(`${weekdayStr} · EVENTS`, 160, 289);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function attachWarmStudioLighting(scene) {
  const ambient = new THREE.AmbientLight(0xfff8ea, 1.4);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.05);
  keyLight.position.set(-2.4, 4.0, 4.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xeef7e4, 0.95);
  fillLight.position.set(3.4, 1.4, 2.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffe7ab, 0.9);
  rimLight.position.set(1.0, 2.5, -3.5);
  scene.add(rimLight);
}

/**
 * Shared drag-to-spin + tap-to-filter pointer hook logic inside Three.js widgets.
 */
function bindDragAndTap(canvasEl, onStateChange, onTap) {
  let isDragging = false;
  let lastX = 0;
  let totalMove = 0;
  let velY = 0;

  const onDown = (e) => {
    isDragging = true;
    lastX = e.clientX;
    totalMove = 0;
    velY = 0;
    onStateChange({ dragging: true, velY: 0 });
    canvasEl.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    totalMove += Math.abs(dx);
    velY = dx * 0.018;
    onStateChange({ dragging: true, deltaY: velY });
  };

  const onUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    canvasEl.releasePointerCapture?.(e.pointerId);
    onStateChange({ dragging: false, velY });
    if (totalMove < 7) {
      onTap?.();
    }
  };

  const onCancel = (e) => {
    if (!isDragging) return;
    isDragging = false;
    canvasEl.releasePointerCapture?.(e.pointerId);
    onStateChange({ dragging: false, velY: 0 });
  };

  const onEnter = () => onStateChange({ hovered: true });
  const onLeave = () => onStateChange({ hovered: false });

  canvasEl.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  canvasEl.addEventListener("pointercancel", onCancel);
  canvasEl.addEventListener("pointerenter", onEnter);
  canvasEl.addEventListener("pointerleave", onLeave);

  return () => {
    canvasEl.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    canvasEl.removeEventListener("pointercancel", onCancel);
    canvasEl.removeEventListener("pointerenter", onEnter);
    canvasEl.removeEventListener("pointerleave", onLeave);
  };
}

/**
 * 1. Interactive 3D Emerald & Satin-Brass Broadcast Megaphone (Announcements)
 */
export function Megaphone3D({
  active = false,
  reducedMotion = false,
  onSelect,
  className = "",
}) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const [dragging, setDragging] = useState(false);
  const activeRef = useRef(active);
  const onSelectRef = useRef(onSelect);
  activeRef.current = active;
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (fallback) return;
    const container = containerRef.current;
    if (!container) return;

    const el = document.createElement("canvas");
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.display = "block";
    el.style.touchAction = "pan-y";
    container.innerHTML = "";
    container.appendChild(el);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 25);
    camera.position.set(0.15, 0.85, 5.1);
    camera.lookAt(0, 0.25, 0);

    attachWarmStudioLighting(scene);

    const root = new THREE.Group();
    root.position.set(0, -0.34, 0);
    scene.add(root);

    // Contact shadow
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.25),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.7, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    root.add(shadowPlane);

    // Materials
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: 0x1f8c39,
      roughness: 0.24,
      metalness: 0.14,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe3b15b,
      roughness: 0.28,
      metalness: 0.52,
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x613e22,
      roughness: 0.55,
      metalness: 0.05,
    });
    const throatMat = new THREE.MeshStandardMaterial({
      color: 0x102817,
      roughness: 0.75,
      metalness: 0.05,
    });

    // Studio Display Base & Cradle Stem
    const basePoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.56, 0),
      new THREE.Vector2(0.58, 0.045),
      new THREE.Vector2(0.50, 0.09),
      new THREE.Vector2(0.22, 0.12),
      new THREE.Vector2(0.08, 0.14),
      new THREE.Vector2(0, 0.14),
    ];
    const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePoints, 40), brassMat);
    root.add(baseMesh);

    const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.44, 24), brassMat);
    stemMesh.position.y = 0.34;
    root.add(stemMesh);

    // Rotating Megaphone Assembly
    const hornPivot = new THREE.Group();
    hornPivot.position.set(0, 0.76, 0);
    hornPivot.rotation.set(0.08, -0.45, 0.14);
    root.add(hornPivot);

    // Flared Horn Body (oriented along +X axis by rotating LatheGeometry -PI/2 around Z)
    const hornProfile = [
      new THREE.Vector2(0.14, -0.58),
      new THREE.Vector2(0.18, -0.54),
      new THREE.Vector2(0.22, -0.32),
      new THREE.Vector2(0.32, 0.02),
      new THREE.Vector2(0.52, 0.38),
      new THREE.Vector2(0.68, 0.62),
      new THREE.Vector2(0.72, 0.66),
      new THREE.Vector2(0.65, 0.67),
      new THREE.Vector2(0.58, 0.60),
    ];
    const hornGeo = new THREE.LatheGeometry(hornProfile, 48);
    const hornMesh = new THREE.Mesh(hornGeo, emeraldMat);
    hornMesh.rotation.z = -Math.PI / 2;
    hornPivot.add(hornMesh);

    // Satin Brass Mouth Lip Ring
    const lipRing = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.055, 20, 48), brassMat);
    lipRing.rotation.y = Math.PI / 2;
    lipRing.position.x = 0.65;
    hornPivot.add(lipRing);

    // Brass Rear Cap & Collar Band
    const rearCap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 18), brassMat);
    rearCap.scale.set(0.75, 1, 1);
    rearCap.position.x = -0.58;
    hornPivot.add(rearCap);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 16, 36), brassMat);
    collarRing.rotation.y = Math.PI / 2;
    collarRing.position.x = -0.25;
    hornPivot.add(collarRing);

    // Dark Acoustic Inner Cone + Brass Center Phase Plug
    const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.72, 36), throatMat);
    innerCone.rotation.z = Math.PI / 2;
    innerCone.position.x = 0.28;
    hornPivot.add(innerCone);

    const phasePlug = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 24), brassMat);
    phasePlug.rotation.z = -Math.PI / 2;
    phasePlug.position.x = 0.34;
    hornPivot.add(phasePlug);

    // Ergonomic Walnut Handle
    const handleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.48, 20), walnutMat);
    handleMesh.position.set(-0.24, -0.34, 0);
    handleMesh.rotation.z = -0.22;
    hornPivot.add(handleMesh);

    // Acoustic Pulse Wave Rings
    const waveMat1 = new THREE.MeshStandardMaterial({
      color: 0x5be376,
      emissive: 0x248d37,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85,
    });
    const waveMat2 = new THREE.MeshStandardMaterial({
      color: 0xf7cf6d,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      transparent: true,
      opacity: 0.7,
    });

    const wave1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 14, 36), waveMat1);
    wave1.rotation.y = Math.PI / 2;
    wave1.position.x = 0.86;
    hornPivot.add(wave1);

    const wave2 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.02, 14, 36), waveMat2);
    wave2.rotation.y = Math.PI / 2;
    wave2.position.x = 1.04;
    hornPivot.add(wave2);

    // Interaction state
    let hovered = false;
    let isDragging = false;
    let velY = 0;
    let pulseBoost = 0;
    const baseRotY = -0.45;
    const startSec = performance.now() * 0.001;

    const unbind = bindDragAndTap(
      el,
      ({ dragging: d, hovered: h, deltaY, velY: v }) => {
        if (typeof d === "boolean") {
          isDragging = d;
          setDragging(d);
        }
        if (typeof h === "boolean") hovered = h;
        if (typeof deltaY === "number") hornPivot.rotation.y += deltaY;
        if (typeof v === "number") velY = v;
      },
      () => {
        pulseBoost = 1;
        onSelectRef.current?.();
      }
    );

    const unregister = registerStudioWidget({
      canvas: el,
      scene,
      camera,
      onTick: (nowSec) => {
        const t = Math.max(0, nowSec - startSec);
        const isHot = hovered || activeRef.current;

        if (!isDragging) {
          hornPivot.rotation.y += velY;
          velY *= 0.92;
          if (!reducedMotion && Math.abs(velY) < 0.002) {
            const idleTarget = baseRotY + Math.sin(t * 1.1) * 0.14;
            hornPivot.rotation.y += (idleTarget - hornPivot.rotation.y) * 0.04;
          }
        }

        pulseBoost *= 0.92;
        const bob = reducedMotion ? 0 : Math.sin(t * 2.0) * 0.025;
        hornPivot.position.y = 0.76 + bob + (isHot ? 0.05 : 0) + pulseBoost * 0.06;
        hornPivot.rotation.z = 0.14 + (isHot ? 0.06 : 0) + pulseBoost * 0.1;

        const wPhase = reducedMotion ? 0 : (t * 2.4) % 1;
        const wScale1 = 0.85 + wPhase * 0.35 + (isHot ? 0.1 : 0);
        const wScale2 = 0.82 + ((wPhase + 0.5) % 1) * 0.38 + (isHot ? 0.12 : 0);
        wave1.scale.setScalar(wScale1);
        wave2.scale.setScalar(wScale2);
        waveMat1.opacity = isHot ? 0.95 - wPhase * 0.45 : 0.65 - wPhase * 0.4;
        waveMat2.opacity = isHot ? 0.85 - ((wPhase + 0.5) % 1) * 0.45 : 0.45 - ((wPhase + 0.5) % 1) * 0.35;
      },
      onFallback: () => setFallback(true),
    });

    return () => {
      unbind();
      unregister();
      shadowTex.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
    };
  }, [fallback, reducedMotion]);

  if (fallback) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-label="Filter Announcements"
        className={`flex items-center justify-center ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4AB45B] to-[#155E24] text-white shadow-lg flex items-center justify-center">
          <Megaphone className="w-8 h-8" />
        </div>
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      title="Drag to spin · Click to filter Announcements"
      className={`relative select-none ${dragging ? "cursor-grabbing" : "cursor-grab"} ${className}`}
    />
  );
}

/**
 * 2. Interactive 3D Oak & Brass Desk Flip Calendar (Events)
 */
export function DeskCalendar3D({
  active = false,
  reducedMotion = false,
  eventDate = null,
  onSelect,
  className = "",
}) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const [dragging, setDragging] = useState(false);
  const activeRef = useRef(active);
  const onSelectRef = useRef(onSelect);
  activeRef.current = active;
  onSelectRef.current = onSelect;

  const displayDateKey = eventDate ? String(eventDate) : "today";

  useEffect(() => {
    if (fallback) return;
    const container = containerRef.current;
    if (!container) return;

    const el = document.createElement("canvas");
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.display = "block";
    el.style.touchAction = "pan-y";
    container.innerHTML = "";
    container.appendChild(el);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 25);
    camera.position.set(0.25, 0.95, 5.0);
    camera.lookAt(0, 0.3, 0);

    attachWarmStudioLighting(scene);

    const root = new THREE.Group();
    root.position.set(0, -0.35, 0);
    scene.add(root);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.3),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    root.add(shadowPlane);

    const oakMat = new THREE.MeshStandardMaterial({
      color: 0xb77b3d,
      roughness: 0.45,
      metalness: 0.05,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe3b15b,
      roughness: 0.28,
      metalness: 0.52,
    });
    const creamBlockMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee0,
      roughness: 0.75,
      metalness: 0.02,
    });

    const targetDate = (() => {
      if (eventDate) {
        const d = new Date(eventDate);
        if (!Number.isNaN(d.getTime())) return d;
      }
      return new Date();
    })();
    const faceTex = createCalendarFaceTexture(targetDate, active);
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.52,
      metalness: 0.02,
    });

    const calPivot = new THREE.Group();
    calPivot.position.set(0, 0.05, 0);
    calPivot.rotation.y = -0.22;
    root.add(calPivot);

    // Oak Base Tray
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 0.88), oakMat);
    basePlinth.position.y = 0.05;
    calPivot.add(basePlinth);

    // Back Support Easel Board
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.24, 0.09), oakMat);
    backBoard.position.set(0, 0.64, -0.08);
    backBoard.rotation.x = -0.28;
    calPivot.add(backBoard);

    // Thick Paper Stack Block
    const paperBlock = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.14, 0.14), creamBlockMat);
    paperBlock.position.set(0, 0.64, 0.04);
    paperBlock.rotation.x = -0.28;
    calPivot.add(paperBlock);

    // Front Printed Calendar Page
    const frontPage = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.12), faceMat);
    frontPage.position.set(0, 0.65, 0.116);
    frontPage.rotation.x = -0.28;
    calPivot.add(frontPage);

    // Brushed Brass Top Binding Rings
    [-0.36, 0, 0.36].forEach((rx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 14, 28), brassMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(rx, 1.19, -0.11);
      calPivot.add(ring);
    });

    // Small Brass Corner Accent Pin
    const cornerPin = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), brassMat);
    cornerPin.position.set(0.42, 1.07, 0.01);
    calPivot.add(cornerPin);

    let hovered = false;
    let isDragging = false;
    let velY = 0;
    let flipImpulse = 0;
    const baseRotY = -0.22;
    const startSec = performance.now() * 0.001;

    const unbind = bindDragAndTap(
      el,
      ({ dragging: d, hovered: h, deltaY, velY: v }) => {
        if (typeof d === "boolean") {
          isDragging = d;
          setDragging(d);
        }
        if (typeof h === "boolean") hovered = h;
        if (typeof deltaY === "number") calPivot.rotation.y += deltaY;
        if (typeof v === "number") velY = v;
      },
      () => {
        flipImpulse = 1;
        onSelectRef.current?.();
      }
    );

    const unregister = registerStudioWidget({
      canvas: el,
      scene,
      camera,
      onTick: (nowSec) => {
        const t = Math.max(0, nowSec - startSec);
        const isHot = hovered || activeRef.current;

        if (!isDragging) {
          calPivot.rotation.y += velY;
          velY *= 0.92;
          if (!reducedMotion && Math.abs(velY) < 0.002) {
            const idleTarget = baseRotY + Math.sin(t * 0.95 + 1.2) * 0.16;
            calPivot.rotation.y += (idleTarget - calPivot.rotation.y) * 0.04;
          }
        }

        flipImpulse *= 0.9;
        const bob = reducedMotion ? 0 : Math.sin(t * 1.8 + 0.8) * 0.018;
        calPivot.position.y = 0.05 + bob + (isHot ? 0.04 : 0) + flipImpulse * 0.08;
        calPivot.rotation.x = (isHot ? -0.06 : 0) - flipImpulse * 0.16;
      },
      onFallback: () => setFallback(true),
    });

    return () => {
      unbind();
      unregister();
      shadowTex.dispose();
      faceTex.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
    };
  }, [fallback, reducedMotion, displayDateKey, active]);

  if (fallback) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-label="Filter Events"
        className={`flex items-center justify-center ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg flex items-center justify-center">
          <Calendar className="w-8 h-8" />
        </div>
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      title="Drag to spin · Click to filter Events"
      className={`relative select-none ${dragging ? "cursor-grabbing" : "cursor-grab"} ${className}`}
    />
  );
}

/**
 * 3. Interactive 3D Brass Cup & Floating Emerald Crystal Trophy (Achievements)
 */
export function AchievementTrophy3D({
  active = false,
  reducedMotion = false,
  onSelect,
  className = "",
}) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const [dragging, setDragging] = useState(false);
  const activeRef = useRef(active);
  const onSelectRef = useRef(onSelect);
  activeRef.current = active;
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (fallback) return;
    const container = containerRef.current;
    if (!container) return;

    const el = document.createElement("canvas");
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.display = "block";
    el.style.touchAction = "pan-y";
    container.innerHTML = "";
    container.appendChild(el);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 25);
    camera.position.set(0, 0.9, 5.15);
    camera.lookAt(0, 0.45, 0);

    attachWarmStudioLighting(scene);

    const root = new THREE.Group();
    root.position.set(0, -0.45, 0);
    scene.add(root);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    root.add(shadowPlane);

    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x4b2f19,
      roughness: 0.42,
      metalness: 0.08,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xebb44d,
      roughness: 0.22,
      metalness: 0.62,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x39b868,
      emissive: 0x0e6620,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.25,
    });

    const trophyPivot = new THREE.Group();
    root.add(trophyPivot);

    // Stepped Walnut & Brass Pedestal
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.24, 32), walnutMat);
    plinth.position.y = 0.13;
    trophyPivot.add(plinth);

    const brassPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.06), goldMat);
    brassPlaque.position.set(0, 0.13, 0.49);
    trophyPivot.add(brassPlaque);

    // Turned Gold Chalice
    const cupPoints = [
      new THREE.Vector2(0.0, 0.25),
      new THREE.Vector2(0.32, 0.25),
      new THREE.Vector2(0.28, 0.32),
      new THREE.Vector2(0.11, 0.42),
      new THREE.Vector2(0.09, 0.64),
      new THREE.Vector2(0.16, 0.72),
      new THREE.Vector2(0.36, 0.90),
      new THREE.Vector2(0.46, 1.24),
      new THREE.Vector2(0.50, 1.30),
      new THREE.Vector2(0.43, 1.30),
      new THREE.Vector2(0.34, 1.02),
      new THREE.Vector2(0.0, 0.92),
    ];
    const cupMesh = new THREE.Mesh(new THREE.LatheGeometry(cupPoints, 44), goldMat);
    trophyPivot.add(cupMesh);

    // Graceful Curved Trophy Handles (Left & Right)
    [-1, 1].forEach((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.42, 1.22, 0),
        new THREE.Vector3(side * 0.72, 1.18, 0),
        new THREE.Vector3(side * 0.66, 0.90, 0),
        new THREE.Vector3(side * 0.24, 0.78, 0),
      ]);
      const handle = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.042, 12, false), goldMat);
      trophyPivot.add(handle);
    });

    // Floating Faceted Emerald Gem + Orbiting Brass Halo above Chalice
    const gemGroup = new THREE.Group();
    gemGroup.position.set(0, 1.56, 0);
    trophyPivot.add(gemGroup);

    const gemMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
    gemMesh.scale.set(0.9, 1.2, 0.9);
    gemGroup.add(gemMesh);

    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.018, 12, 36), goldMat);
    haloRing.rotation.x = Math.PI * 0.38;
    haloRing.rotation.y = 0.25;
    gemGroup.add(haloRing);

    let hovered = false;
    let isDragging = false;
    let velY = 0;
    let celebrateBoost = 0;
    const startSec = performance.now() * 0.001;

    const unbind = bindDragAndTap(
      el,
      ({ dragging: d, hovered: h, deltaY, velY: v }) => {
        if (typeof d === "boolean") {
          isDragging = d;
          setDragging(d);
        }
        if (typeof h === "boolean") hovered = h;
        if (typeof deltaY === "number") trophyPivot.rotation.y += deltaY;
        if (typeof v === "number") velY = v;
      },
      () => {
        celebrateBoost = 1;
        onSelectRef.current?.();
      }
    );

    const unregister = registerStudioWidget({
      canvas: el,
      scene,
      camera,
      onTick: (nowSec) => {
        const t = Math.max(0, nowSec - startSec);
        const isHot = hovered || activeRef.current;

        if (!isDragging) {
          trophyPivot.rotation.y += velY;
          velY *= 0.92;
          if (!reducedMotion && Math.abs(velY) < 0.002) {
            trophyPivot.rotation.y += 0.004;
          }
        }

        celebrateBoost *= 0.92;
        const floatY = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.045;
        gemGroup.position.y = 1.56 + floatY + (isHot ? 0.08 : 0) + celebrateBoost * 0.14;
        if (!reducedMotion) {
          gemGroup.rotation.y = t * 1.4;
          haloRing.rotation.z = t * 0.9;
        }
        crystalMat.emissiveIntensity = isHot ? 0.65 : 0.32;
        trophyPivot.position.y = (isHot ? 0.04 : 0) + celebrateBoost * 0.06;
      },
      onFallback: () => setFallback(true),
    });

    return () => {
      unbind();
      unregister();
      shadowTex.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
    };
  }, [fallback, reducedMotion]);

  if (fallback) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-label="Filter Achievements"
        className={`flex items-center justify-center ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg flex items-center justify-center">
          <Trophy className="w-8 h-8" />
        </div>
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      title="Drag to spin · Click to filter Achievements"
      className={`relative select-none ${dragging ? "cursor-grabbing" : "cursor-grab"} ${className}`}
    />
  );
}

/**
 * Interactive Honey-Oak Studio Shelf displaying the 3 Three.js 3D Sculptures
 * mapped directly to Announcements, Events, and Achievements.
 */
export function StudioOakShelf({
  activeCategory,
  onSelectCategory,
  counts = { all: 0, announcements: 0, events: 0, achievements: 0 },
  nextEventDate = null,
  reducedMotion = false,
  variant = "desktop", // "desktop" | "mobile"
}) {
  const isMobile = variant === "mobile";

  const handleToggle = (key) => {
    onSelectCategory(activeCategory === key ? "all" : key);
  };

  const items = [
    {
      key: "announcements",
      label: "Notices",
      count: counts.announcements ?? 0,
      accentActive: "bg-[#1F7D31] text-white border-[#155E24] shadow-[0_6px_14px_-4px_rgba(31,125,49,0.5)]",
      accentIdle: "bg-white/95 text-[#17241B] border-[#DCE5D1] hover:border-[#78BA6B]",
      node: (
        <Megaphone3D
          active={activeCategory === "announcements"}
          reducedMotion={reducedMotion}
          onSelect={() => handleToggle("announcements")}
          className={isMobile ? "w-[88px] h-[88px]" : "w-[116px] h-[116px] xl:w-[130px] xl:h-[130px]"}
        />
      ),
    },
    {
      key: "events",
      label: "Events",
      count: counts.events ?? 0,
      accentActive: "bg-amber-600 text-white border-amber-700 shadow-[0_6px_14px_-4px_rgba(217,119,6,0.5)]",
      accentIdle: "bg-white/95 text-[#17241B] border-[#DCE5D1] hover:border-amber-400",
      node: (
        <DeskCalendar3D
          active={activeCategory === "events"}
          reducedMotion={reducedMotion}
          eventDate={nextEventDate}
          onSelect={() => handleToggle("events")}
          className={isMobile ? "w-[88px] h-[88px]" : "w-[116px] h-[116px] xl:w-[130px] xl:h-[130px]"}
        />
      ),
    },
    {
      key: "achievements",
      label: "Milestones",
      count: counts.achievements ?? 0,
      accentActive: "bg-sky-600 text-white border-sky-700 shadow-[0_6px_14px_-4px_rgba(2,132,199,0.5)]",
      accentIdle: "bg-white/95 text-[#17241B] border-[#DCE5D1] hover:border-sky-400",
      node: (
        <AchievementTrophy3D
          active={activeCategory === "achievements"}
          reducedMotion={reducedMotion}
          onSelect={() => handleToggle("achievements")}
          className={isMobile ? "w-[88px] h-[88px]" : "w-[116px] h-[116px] xl:w-[130px] xl:h-[130px]"}
        />
      ),
    },
  ];

  return (
    <div className="relative w-full select-none">
      {/* Subtle top hint on desktop */}
      {!isMobile && (
        <div className="flex items-center justify-end gap-1.5 mb-0.5 pr-2">
          <Sparkles className="w-3 h-3 text-[#248D37]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5B6D60]">
            Interactive 3D Studio · Drag to Spin · Click to Filter
          </span>
        </div>
      )}

      {/* 3D Objects Row resting flush on the oak shelf */}
      <div
        className={`relative z-20 grid grid-cols-3 items-end justify-items-center ${
          isMobile ? "gap-1 px-2 -mb-3.5" : "gap-2 px-3 sm:px-5 -mb-4"
        }`}
      >
        {items.map((item) => {
          const isSelected = activeCategory === item.key;
          return (
            <div key={item.key} className="flex flex-col items-center group">
              <div
                className={`transition-transform duration-300 ${
                  isSelected ? "-translate-y-1 scale-[1.04]" : "group-hover:-translate-y-1"
                }`}
              >
                {item.node}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sculpted 3D Beveled Honey-Oak Wood Shelf Ledge */}
      <div className="relative z-10">
        {/* Top sunlit plank face */}
        <div
          className={`w-full rounded-t-xl border-t border-white/60 ${
            isMobile ? "h-3.5" : "h-4"
          }`}
          style={{
            background:
              "linear-gradient(180deg, #F6D8AB 0%, #E7B879 58%, #D39B53 100%)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.65)",
          }}
        />
        {/* Front thick beveled oak edge with interactive category plinth buttons */}
        <div
          className={`w-full rounded-b-xl border-x border-b border-[#AA712C]/40 flex items-center justify-around px-2 ${
            isMobile ? "py-1.5" : "py-2 px-4"
          }`}
          style={{
            background:
              "linear-gradient(180deg, #C78C43 0%, #AF732B 55%, #8D591C 100%)",
            boxShadow:
              "0 14px 26px -10px rgba(82, 50, 14, 0.38), inset 0 1px 0 rgba(255,235,205,0.35)",
          }}
        >
          {items.map((item) => {
            const isSelected = activeCategory === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleToggle(item.key)}
                aria-pressed={isSelected}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border font-extrabold transition-all cursor-pointer active:scale-95 ${
                  isMobile
                    ? "px-2.5 py-1 text-[10px] min-h-[28px]"
                    : "px-3 py-1 text-[11px]"
                } ${isSelected ? item.accentActive : item.accentIdle}`}
              >
                <span>{item.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[9.5px] tabular-nums ${
                    isSelected
                      ? "bg-white/25 text-white"
                      : "bg-[#F4F7F0] text-[#4D5E51]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
