import { useEffect, useId, useRef, useState } from "react";
import * as THREE from "three";
import { registerStudioWidget } from "./updatesWebGLRenderer";
import { getDateBadgeParts } from "../updateHelpers";

/**
 * Interactive 3D Clay-Style Cream & Botanical-Green Megaphone (Hero centerpiece).
 * Matches the exact warm cream horn, lush green rim/handle, golden throat accent,
 * and floating soundwave rays from the noticeboard header design.
 */
export function ClayMegaphone3D({
  reducedMotion = false,
  onPulseClick,
  className = "",
}) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const [dragging, setDragging] = useState(false);
  const onPulseRef = useRef(onPulseClick);
  onPulseRef.current = onPulseClick;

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
    camera.position.set(0.2, 0.45, 4.75);
    camera.lookAt(0.08, 0.05, 0);

    // Soft Pixar/Clay studio hemisphere + 3-point warm lighting
    const hemi = new THREE.HemisphereLight(0xfffdf6, 0xc9e4b8, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7e2, 1.85);
    keyLight.position.set(-2.5, 4.2, 4.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef8e6, 0.85);
    fillLight.position.set(3.2, 1.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe9aa, 0.95);
    rimLight.position.set(1.5, 2.5, -3.2);
    scene.add(rimLight);

    const pivot = new THREE.Group();
    pivot.position.set(0.05, 0.04, 0);
    pivot.rotation.set(0.1, -0.58, 0.24);
    scene.add(pivot);

    // Soft Clay Materials
    const creamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf8f0,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    });
    const greenClayMat = new THREE.MeshPhysicalMaterial({
      color: 0x4db029,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    });
    const deepGreenMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a7b1c,
      roughness: 0.4,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
    });
    const goldAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5b942,
      roughness: 0.3,
      metalness: 0.18,
      clearcoat: 0.3,
    });
    const throatMat = new THREE.MeshStandardMaterial({
      color: 0xd9cbb1,
      roughness: 0.72,
      metalness: 0.02,
    });

    // Main Cream Horn Body (oriented along +X)
    const hornProfile = [
      new THREE.Vector2(0.18, -0.62),
      new THREE.Vector2(0.22, -0.52),
      new THREE.Vector2(0.28, -0.22),
      new THREE.Vector2(0.42, 0.15),
      new THREE.Vector2(0.64, 0.50),
      new THREE.Vector2(0.76, 0.68),
      new THREE.Vector2(0.71, 0.70),
      new THREE.Vector2(0.58, 0.54),
    ];
    const hornMesh = new THREE.Mesh(
      new THREE.LatheGeometry(hornProfile, 48),
      creamMat
    );
    hornMesh.rotation.z = -Math.PI / 2;
    pivot.add(hornMesh);

    // Vibrant Green Front Flared Rim
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.73, 0.085, 22, 48),
      greenClayMat
    );
    rimRing.rotation.y = Math.PI / 2;
    rimRing.position.x = 0.68;
    pivot.add(rimRing);

    // Green Rear Band & Rounded Cap
    const rearBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.21, 0.24, 32),
      greenClayMat
    );
    rearBand.rotation.z = -Math.PI / 2;
    rearBand.position.x = -0.56;
    pivot.add(rearBand);

    const rearCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 24, 20),
      deepGreenMat
    );
    rearCap.scale.set(0.68, 1, 1);
    rearCap.position.x = -0.68;
    pivot.add(rearCap);

    // Inner Cone & Warm Golden Center Sound Emitter
    const innerCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 0.78, 36),
      throatMat
    );
    innerCone.rotation.z = Math.PI / 2;
    innerCone.position.x = 0.26;
    pivot.add(innerCone);

    const emitterCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 18),
      goldAccentMat
    );
    emitterCap.scale.set(1.25, 1, 1);
    emitterCap.position.x = 0.24;
    pivot.add(emitterCap);

    // Ergonomic Green Clay Handle
    const handleGroup = new THREE.Group();
    handleGroup.position.set(-0.22, -0.34, 0);
    handleGroup.rotation.z = -0.25;
    pivot.add(handleGroup);

    const handleShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.11, 0.56, 24),
      deepGreenMat
    );
    handleGroup.add(handleShaft);

    const handleEndCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 16),
      deepGreenMat
    );
    handleEndCap.position.y = -0.28;
    handleGroup.add(handleEndCap);

    // Pointer interaction (drag-to-spin + tap pulse)
    let isDragging = false;
    let hovered = false;
    let lastX = 0;
    let totalMove = 0;
    let velY = 0;
    let pulseBoost = 0;
    const baseRotY = -0.58;
    const startSec = performance.now() * 0.001;

    const onDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      totalMove = 0;
      velY = 0;
      setDragging(true);
      el.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      totalMove += Math.abs(dx);
      velY = dx * 0.018;
      pivot.rotation.y += velY;
    };
    const onUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      setDragging(false);
      el.releasePointerCapture?.(e.pointerId);
      if (totalMove < 7) {
        pulseBoost = 1;
        onPulseRef.current?.();
      }
    };
    const onCancel = () => {
      isDragging = false;
      setDragging(false);
    };
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);

    const unregister = registerStudioWidget({
      canvas: el,
      scene,
      camera,
      onTick: (nowSec) => {
        const t = Math.max(0, nowSec - startSec);
        if (!isDragging) {
          pivot.rotation.y += velY;
          velY *= 0.92;
          if (!reducedMotion && Math.abs(velY) < 0.002) {
            const targetY = baseRotY + Math.sin(t * 1.3) * 0.12;
            pivot.rotation.y += (targetY - pivot.rotation.y) * 0.04;
          }
        }
        pulseBoost *= 0.9;
        const bob = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.035;
        pivot.position.y = 0.04 + bob + (hovered ? 0.04 : 0) + pulseBoost * 0.06;
        pivot.rotation.z = 0.24 + (hovered ? 0.06 : 0) + pulseBoost * 0.12;
      },
      onFallback: () => setFallback(true),
    });

    return () => {
      unregister();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          obj.material?.dispose();
        }
      });
    };
  }, [fallback, reducedMotion]);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${className}`}
      title="Drag to spin 3D megaphone"
    >
      {fallback ? (
        /* High-craft Clay-3D SVG Megaphone Fallback */
        <svg viewBox="0 0 110 92" className="w-full h-full drop-shadow-[0_10px_14px_rgba(32,74,24,0.2)]">
          <defs>
            <linearGradient id="megaBodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F5EFE1" />
              <stop offset="100%" stopColor="#DFD5C0" />
            </linearGradient>
            <linearGradient id="megaGreenGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7DE04E" />
              <stop offset="55%" stopColor="#3D9C28" />
              <stop offset="100%" stopColor="#1E5F16" />
            </linearGradient>
          </defs>
          <rect x="28" y="48" width="12" height="24" rx="6" transform="rotate(-14 34 60)" fill="url(#megaGreenGrad)" />
          <path d="M18 38 C18 34, 24 31, 30 30 L74 16 C82 14, 90 36, 86 58 L32 52 C22 50, 18 44, 18 38 Z" fill="url(#megaBodyGrad)" />
          <ellipse cx="80" cy="37" rx="11" ry="23" transform="rotate(-12 80 37)" fill="url(#megaGreenGrad)" />
          <ellipse cx="81" cy="37" rx="7" ry="16" transform="rotate(-12 81 37)" fill="#EAD8B4" />
          <circle cx="77" cy="38" r="5.5" fill="#F5B942" />
          <path d="M16 36 C22 33, 27 36, 28 43 C24 49, 17 48, 16 42 Z" fill="url(#megaGreenGrad)" />
        </svg>
      ) : (
        <div
          ref={containerRef}
          className={`w-full h-full ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ filter: "drop-shadow(0 10px 14px rgba(24, 58, 22, 0.2))" }}
        />
      )}

      {/* Playful yellow & green sound-wave accent rays radiating from mouth */}
      <svg
        aria-hidden="true"
        viewBox="0 0 36 44"
        className="pointer-events-none absolute -right-3.5 top-1 w-6 h-8 overflow-visible"
      >
        <path
          d="M2 15 L14 6 M5 23 L19 21 M4 31 L14 36"
          stroke="#FACC15"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M16 11 L24 7"
          stroke="#5AC534"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Tactile 3D Glossy Botanical Green Pushpin pinned onto the "What's Coming Up?" sticky note.
 */
export function ClayPushpin3D({ className = "" }) {
  return (
    <svg
      viewBox="0 0 56 58"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id="pinHeadTop" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#B8F582" />
          <stop offset="45%" stopColor="#58BD32" />
          <stop offset="100%" stopColor="#1D6616" />
        </radialGradient>
        <linearGradient id="pinNeckGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7ADF50" />
          <stop offset="60%" stopColor="#358C23" />
          <stop offset="100%" stopColor="#195212" />
        </linearGradient>
        <linearGradient id="pinSteel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="50%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <filter id="pinShadow" x="-30%" y="-20%" width="180%" height="180%">
          <feDropShadow dx="2" dy="6" stdDeviation="3.5" floodColor="#4E3914" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Contact shadow directly under pin entry */}
      <ellipse cx="22" cy="45" rx="9" ry="3.2" fill="rgba(78, 57, 20, 0.28)" />

      <g filter="url(#pinShadow)">
        {/* Metallic steel needle entering paper */}
        <path d="M25 32 L21 44 L24 44 L29 33 Z" fill="url(#pinSteel)" />
        {/* Lower green base disc */}
        <ellipse cx="28" cy="30" rx="11.5" ry="7.5" transform="rotate(-18 28 30)" fill="#1E6617" />
        <ellipse cx="28.5" cy="28.5" rx="11.5" ry="7.2" transform="rotate(-18 28.5 28.5)" fill="url(#pinNeckGrad)" />
        {/* Waist stem */}
        <path d="M25 18 L35 16 L33 27 L24 29 Z" fill="url(#pinNeckGrad)" />
        {/* Plump round glossy top head */}
        <ellipse cx="31.5" cy="14" rx="13.5" ry="10.5" transform="rotate(-18 31.5 14)" fill="url(#pinHeadTop)" />
        {/* Specular clay shine */}
        <ellipse cx="27" cy="10.5" rx="5.2" ry="2.6" transform="rotate(-24 27 10.5)" fill="#FFFFFF" opacity="0.58" />
      </g>
    </svg>
  );
}

/**
 * Custom 3D Clay-Rendered Square Thumbnail matching the mockup card art
 * when an announcement/event/achievement has no image attachment.
 */
export function ClayCategoryThumbnail({
  updateType = "Announcement",
  dateTime = null,
  createdAt = null,
  className = "",
}) {
  const uid = useId();
  const normalized = (updateType || "Announcement").toLowerCase();
  const badge = getDateBadgeParts(dateTime, createdAt);

  if (normalized === "event") {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center select-none ${className}`}
        style={{
          background:
            "radial-gradient(circle at 30% 25%, #F2FAEB 0%, #D9EECA 58%, #BBE0A2 100%)",
        }}
      >
        {/* Decorative background leaves */}
        <svg
          viewBox="0 0 140 130"
          aria-hidden="true"
          className="w-full h-full object-cover"
        >
          <defs>
            <linearGradient id={`calLeafA-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#93E258" />
              <stop offset="100%" stopColor="#358524" />
            </linearGradient>
            <linearGradient id={`calPaperFront-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1EBDC" />
            </linearGradient>
            <linearGradient id={`calHeaderBand-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3A8F2E" />
              <stop offset="100%" stopColor="#1B5A18" />
            </linearGradient>
            <filter id={`calDrop-${uid}`} x="-20%" y="-15%" width="145%" height="150%">
              <feDropShadow dx="1" dy="7" stdDeviation="4.5" floodColor="#2C521D" floodOpacity="0.28" />
            </filter>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="70" cy="108" rx="40" ry="6.5" fill="rgba(44, 82, 29, 0.22)" />

          {/* Left & Right botanical leaves cradling the calendar */}
          <path d="M26 98 C12 86, 12 68, 24 64 C34 72, 36 88, 28 98 Z" fill={`url(#calLeafA-${uid})`} />
          <path d="M18 104 C6 102, 4 88, 16 84 C26 88, 28 98, 22 104 Z" fill="#5CB738" />
          <path d="M114 96 C128 84, 128 66, 116 62 C106 70, 104 86, 112 96 Z" fill={`url(#calLeafA-${uid})`} />

          <g filter={`url(#calDrop-${uid})`}>
            {/* Thick back easel shadow */}
            <polygon points="36,34 106,30 112,96 34,104" rx="8" fill="#1C4F18" />
            {/* Side page thickness */}
            <polygon points="100,26 108,30 112,96 102,99" fill="#DDD3BA" />
            {/* Main white calendar face */}
            <rect x="33" y="25" width="70" height="74" rx="9" fill={`url(#calPaperFront-${uid})`} stroke="#E5DAC0" strokeWidth="1" />
            {/* Green Top Strip */}
            <path d="M33 34 C33 28.5, 37 25, 42 25 L94 25 C99 25, 103 28.5, 103 34 L103 43 L33 43 Z" fill={`url(#calHeaderBand-${uid})`} />

            {/* Binder Rings */}
            <rect x="46" y="18" width="5" height="14" rx="2.5" fill="#2A3A2D" />
            <rect x="85" y="18" width="5" height="14" rx="2.5" fill="#2A3A2D" />

            {/* Crisp Dynamic Day & Month */}
            <text
              x="68"
              y="72"
              textAnchor="middle"
              fill="#17241B"
              fontSize="29"
              fontWeight="900"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {badge.day}
            </text>
            <text
              x="68"
              y="90"
              textAnchor="middle"
              fill="#2B7A1F"
              fontSize="12"
              fontWeight="900"
              letterSpacing="1.5"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {badge.month}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (normalized === "achievement") {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center select-none ${className}`}
        style={{
          background:
            "radial-gradient(circle at 30% 25%, #F6FAEE 0%, #DFEFD2 58%, #C4E2AE 100%)",
        }}
      >
        <svg viewBox="0 0 140 130" aria-hidden="true" className="w-full h-full">
          <defs>
            <linearGradient id={`trGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE488" />
              <stop offset="50%" stopColor="#F0AF32" />
              <stop offset="100%" stopColor="#B87214" />
            </linearGradient>
            <linearGradient id={`trWood-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C4B24" />
              <stop offset="50%" stopColor="#A96B38" />
              <stop offset="100%" stopColor="#5D3516" />
            </linearGradient>
            <filter id={`trDrop-${uid}`} x="-20%" y="-15%" width="145%" height="150%">
              <feDropShadow dx="1" dy="7" stdDeviation="4" floodColor="#3A501F" floodOpacity="0.28" />
            </filter>
          </defs>
          <ellipse cx="70" cy="109" rx="34" ry="6" fill="rgba(44, 82, 29, 0.22)" />
          <path d="M28 100 C16 90, 16 74, 28 70 C36 78, 36 92, 30 100 Z" fill="#68BF40" />
          <path d="M112 100 C124 90, 124 74, 112 70 C104 78, 104 92, 110 100 Z" fill="#4FA62E" />
          <g filter={`url(#trDrop-${uid})`}>
            {/* Pedestal */}
            <rect x="46" y="92" width="48" height="13" rx="4" fill={`url(#trWood-${uid})`} />
            <rect x="57" y="95" width="26" height="6" rx="2" fill="#F6D574" />
            {/* Handles */}
            <path d="M44 36 C28 36, 26 58, 44 62" fill="none" stroke={`url(#trGold-${uid})`} strokeWidth="6" strokeLinecap="round" />
            <path d="M96 36 C112 36, 114 58, 96 62" fill="none" stroke={`url(#trGold-${uid})`} strokeWidth="6" strokeLinecap="round" />
            {/* Stem */}
            <path d="M64 68 L76 68 L78 92 L62 92 Z" fill={`url(#trGold-${uid})`} />
            {/* Cup */}
            <path d="M40 26 L100 26 C100 56, 86 72, 70 72 C54 72, 40 56, 40 26 Z" fill={`url(#trGold-${uid})`} />
            <ellipse cx="70" cy="26" rx="30" ry="6" fill="#FCE59B" />
            {/* Emerald Star Crest */}
            <circle cx="70" cy="48" r="10.5" fill="#1F7D31" stroke="#FFF4C2" strokeWidth="1.8" />
            <path d="M70 41 L72.2 45.6 L77.2 46.3 L73.5 49.8 L74.4 54.8 L70 52.4 L65.6 54.8 L66.5 49.8 L62.8 46.3 L67.8 45.6 Z" fill="#FFE68A" />
          </g>
        </svg>
      </div>
    );
  }

  // Default: Announcement 3D Cream & Green Megaphone Thumb
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center select-none ${className}`}
      style={{
        background:
          "radial-gradient(circle at 30% 25%, #F2FAEB 0%, #D9EECA 58%, #BBE0A2 100%)",
      }}
    >
      <svg viewBox="0 0 140 130" aria-hidden="true" className="w-full h-full">
        <defs>
          <linearGradient id={`annBody-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F3EDE0" />
            <stop offset="100%" stopColor="#DCD3BF" />
          </linearGradient>
          <linearGradient id={`annGreen-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#82E352" />
            <stop offset="55%" stopColor="#3B9B26" />
            <stop offset="100%" stopColor="#1B5A15" />
          </linearGradient>
          <filter id={`annDrop-${uid}`} x="-20%" y="-15%" width="145%" height="150%">
            <feDropShadow dx="1" dy="7" stdDeviation="4" floodColor="#2C521D" floodOpacity="0.28" />
          </filter>
        </defs>
        <ellipse cx="68" cy="106" rx="38" ry="6.5" fill="rgba(44, 82, 29, 0.22)" />
        <path d="M24 98 C12 88, 12 72, 24 68 C32 76, 32 90, 26 98 Z" fill="#62B93B" />
        <path d="M114 96 C126 86, 126 70, 114 66 C106 74, 106 88, 112 96 Z" fill="#469B28" />
        <g filter={`url(#annDrop-${uid})`}>
          <rect x="40" y="69" width="13" height="27" rx="6.5" transform="rotate(-14 46 82)" fill={`url(#annGreen-${uid})`} />
          <path d="M28 56 C28 50, 35 47, 42 46 L88 29 C96 27, 104 51, 99 74 L42 68 C32 66, 28 61, 28 56 Z" fill={`url(#annBody-${uid})`} />
          <ellipse cx="94" cy="52" rx="12" ry="25" transform="rotate(-12 94 52)" fill={`url(#annGreen-${uid})`} />
          <ellipse cx="95" cy="52" rx="7.5" ry="17" transform="rotate(-12 95 52)" fill="#EAD8B4" />
          <circle cx="91" cy="53" r="6" fill="#F5B942" />
          <path d="M26 53 C32 50, 38 53, 39 60 C35 67, 27 66, 26 59 Z" fill={`url(#annGreen-${uid})`} />
        </g>
        <path d="M107 34 L117 26 M110 46 L122 44 M109 58 L119 63" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
