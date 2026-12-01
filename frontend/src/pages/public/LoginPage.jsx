import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import gsap from "gsap";
import { LoginCard } from "../../components/public/LoginCard";
import { Logo } from "../../components/ui/Logo";
import { useAuth } from "../../context/AuthContext";

function BotanicalBooksPlantIllustration() {
  return (
    <svg
      viewBox="0 0 120 96"
      className="w-24 h-20 lg:w-28 lg:h-24 shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bookGreenTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8FD468" />
          <stop offset="100%" stopColor="#58A83B" />
        </linearGradient>
        <linearGradient id="bookSageMid" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A9BFA8" />
          <stop offset="100%" stopColor="#7C947B" />
        </linearGradient>
        <linearGradient id="bookSlateBot" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6D8C7D" />
          <stop offset="100%" stopColor="#466355" />
        </linearGradient>
        <linearGradient id="potTerracotta" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E39763" />
          <stop offset="100%" stopColor="#B86B3B" />
        </linearGradient>
        <linearGradient id="leafMain" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7AC94E" />
          <stop offset="100%" stopColor="#3B822B" />
        </linearGradient>
        <filter id="softDrop" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#1E462A" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="62" cy="84" rx="48" ry="6" fill="#2A5B36" opacity="0.12" />

      {/* Stacked Books */}
      <g filter="url(#softDrop)">
        {/* Bottom Book */}
        <path d="M12 69 L54 60 L72 67 L30 78 Z" fill="url(#bookSlateBot)" />
        <path d="M12 69 L30 78 L30 83 L12 74 Z" fill="#3B5448" />
        <path d="M30 78 L72 67 L72 72 L30 83 Z" fill="#F2F5EC" />

        {/* Middle Book */}
        <path d="M16 58 L56 50 L73 56 L33 66 Z" fill="url(#bookSageMid)" />
        <path d="M16 58 L33 66 L33 71 L16 63 Z" fill="#677F66" />
        <path d="M33 66 L73 56 L73 61 L33 71 Z" fill="#F6F8F2" />

        {/* Top Book */}
        <path d="M21 47 L58 39 L74 45 L37 54 Z" fill="url(#bookGreenTop)" />
        <path d="M21 47 L37 54 L37 59 L21 52 Z" fill="#468B2E" />
        <path d="M37 54 L74 45 L74 50 L37 59 Z" fill="#FAFDF6" />
      </g>

      {/* Potted Plant */}
      <g filter="url(#softDrop)">
        {/* Leaves */}
        <path d="M90 48 C83 34, 75 26, 78 16 C85 21, 91 32, 91 46 Z" fill="url(#leafMain)" />
        <path d="M92 48 C90 30, 91 16, 97 10 C101 19, 99 33, 94 48 Z" fill="#4C9637" />
        <path d="M95 49 C101 35, 110 28, 113 20 C114 29, 107 40, 96 50 Z" fill="url(#leafMain)" />
        <path d="M89 50 C81 42, 73 41, 69 34 C76 34, 84 40, 90 49 Z" fill="#62B241" />

        {/* Pot Soil */}
        <ellipse cx="92" cy="50" rx="14" ry="4" fill="#593B2A" />

        {/* Terracotta Pot */}
        <path d="M78 50 L106 50 L102 77 C102 79, 82 79, 82 77 Z" fill="url(#potTerracotta)" />
        <rect x="76" y="47" width="32" height="6" rx="3" fill="#EA9F6C" />
      </g>
    </svg>
  );
}

export default function LoginPage() {
  const { user, loading, onboardingData } = useAuth();
  const cardRef = useRef(null);
  const videoARef = useRef(null);
  const videoBRef = useRef(null);
  const activeLayerRef = useRef(0);
  const isCrossfadingRef = useRef(false);
  const fadeTimeoutRef = useRef(null);
  const blobUrlRef = useRef(null);

  const [srcA, setSrcA] = useState("/login_video_new.mp4");
  const [srcB, setSrcB] = useState("/login_video_new.mp4");
  const [activeLayer, setActiveLayer] = useState(0);

  // NOTE: All hooks must run before any early return (Rules of Hooks)
  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, x: 20 },
      { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" }
    );
  }, []);

  // Preload video into an in-memory Blob URL in the background without interrupting initial playback
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = null;

    fetch("/login_video_new.mp4", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch video");
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        blobUrlRef.current = objectUrl;
        // Upgrade standby layer B right away if layer A is currently active
        if (activeLayerRef.current === 0) {
          setSrcB(objectUrl);
        } else {
          setSrcA(objectUrl);
        }
      })
      .catch(() => {
        // Keep direct URL fallback if fetch fails/aborts
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // Seamless dual-layer A/B crossfade loop (eliminates end-of-video reload/seek lag)
  useEffect(() => {
    let rafId = null;
    const vidA = videoARef.current;
    const vidB = videoBRef.current;
    if (!vidA || !vidB) return;

    vidB.pause();
    vidA.play().catch(() => {});

    const tick = () => {
      const currentIdx = activeLayerRef.current;
      const activeVid = currentIdx === 0 ? vidA : vidB;
      const standbyVid = currentIdx === 0 ? vidB : vidA;

      if (
        !isCrossfadingRef.current &&
        activeVid.readyState >= 2 &&
        Number.isFinite(activeVid.duration) &&
        activeVid.duration > 0.8
      ) {
        const fadeDuration = Math.min(0.45, activeVid.duration * 0.18);
        if (activeVid.currentTime >= activeVid.duration - fadeDuration) {
          isCrossfadingRef.current = true;
          const nextIdx = currentIdx === 0 ? 1 : 0;

          standbyVid.currentTime = 0;
          standbyVid.play().catch(() => {});

          activeLayerRef.current = nextIdx;
          setActiveLayer(nextIdx);

          clearTimeout(fadeTimeoutRef.current);
          fadeTimeoutRef.current = setTimeout(() => {
            activeVid.pause();
            activeVid.currentTime = 0;
            // Upgrade the now-hidden layer to the in-memory Blob URL if ready
            if (blobUrlRef.current) {
              if (currentIdx === 0) {
                setSrcA((prev) => (prev === blobUrlRef.current ? prev : blobUrlRef.current));
              } else {
                setSrcB((prev) => (prev === blobUrlRef.current ? prev : blobUrlRef.current));
              }
            }
            isCrossfadingRef.current = false;
          }, fadeDuration * 1000 + 60);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(fadeTimeoutRef.current);
    };
  }, []);

  // Safety fallback if browser throttles rAF in a background tab and active video hits ended
  const handleFallbackEnded = (idx) => {
    const vid = idx === 0 ? videoARef.current : videoBRef.current;
    if (!vid) return;
    if (activeLayerRef.current === idx) {
      vid.currentTime = 0;
      vid.play().catch(() => {});
    }
  };

  // Redirect based on session and onboarding requirements (placed after hooks per Rules of Hooks)
  if (!loading) {
    if (onboardingData) {
      if (onboardingData.invite_type === "faculty") return <Navigate to="/onboard/faculty" replace />;
      if (onboardingData.invite_type === "student") return <Navigate to="/onboard/student" replace />;
    }
    if (user) {
      const dest = user.role === "HOD" ? "/dashboard" : user.role === "FACULTY" ? "/faculty" : "/classes";
      return <Navigate to={dest} replace />;
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#CFEFA0] flex items-stretch justify-end p-3 md:p-4 lg:p-5 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Dual-Buffered Seamless Infinite-Loop 3D Video Background */}
      <video
        ref={videoARef}
        src={srcA}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={() => handleFallbackEnded(0)}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover object-left pointer-events-none select-none transition-opacity duration-[450ms] ease-in-out ${
          activeLayer === 0 ? "opacity-100" : "opacity-0"
        }`}
      />
      <video
        ref={videoBRef}
        src={srcB}
        muted
        playsInline
        preload="auto"
        onEnded={() => handleFallbackEnded(1)}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover object-left pointer-events-none select-none transition-opacity duration-[450ms] ease-in-out ${
          activeLayer === 1 ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Right-Side Warm Botanical Login Card (covers right half & bottom-right watermark) */}
      <aside
        ref={cardRef}
        className="relative z-10 w-full max-w-[440px] lg:max-w-[480px] xl:max-w-[515px] min-h-[calc(100vh-1.5rem)] md:min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-2.5rem)]
          overflow-hidden rounded-[28px] lg:rounded-[34px]
          bg-gradient-to-br from-[#FBFDF7] via-[#F4F9EB] to-[#EAF3DD]
          border border-[#DCEACA]
          shadow-[0_28px_80px_-16px_rgba(20,56,33,0.32)]
          flex flex-col justify-between px-7 py-8 lg:px-10 lg:py-10"
      >
        {/* Bottom-edge botanical organic curves (eliminates sterile empty corners) */}
        <svg
          viewBox="0 0 500 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 w-full h-24 pointer-events-none select-none"
        >
          <path
            d="M0,120 L0,45 C70,35 125,85 205,120 Z"
            fill="#CFE6B7"
            opacity="0.48"
          />
          <path
            d="M500,120 L500,40 C425,35 375,85 295,120 Z"
            fill="#C7E2AC"
            opacity="0.52"
          />
          <path
            d="M0,120 C120,85 380,85 500,120 Z"
            fill="#D9ECC4"
            opacity="0.4"
          />
        </svg>

        {/* Top Header: Left Brand + Title, Right Books/Plant Accent */}
        <div className="relative z-10 flex items-start justify-between gap-3 pt-1">
          <div className="space-y-4">
            <Logo
              showText
              textClassName="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[20px] tracking-[-0.02em] text-[#17261C]"
            />
            <div>
              <h1 className="text-[28px] lg:text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[#15241A]">
                Sign in to Hive
              </h1>
              <p className="text-[13.5px] font-medium text-[#607266] mt-1.5">
                Choose your role to continue
              </p>
            </div>
          </div>

          <div className="pt-2 -mr-1">
            <BotanicalBooksPlantIllustration />
          </div>
        </div>

        {/* Center Auth Form */}
        <div className="relative z-10 my-auto py-6">
          <LoginCard variant="botanical" />
        </div>

        {/* Bottom Help Link */}
        <footer className="relative z-10 text-center pb-1">
          <p className="text-[12.5px] font-medium text-[#617367]">
            Need help?{" "}
            <a
              href="mailto:admin@dpms.edu"
              className="text-[#266E33] hover:text-[#184B22] font-semibold transition-colors"
            >
              Contact administrator
            </a>
          </p>
        </footer>
      </aside>
    </div>
  );
}
