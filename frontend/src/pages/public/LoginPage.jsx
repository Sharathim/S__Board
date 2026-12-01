import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import gsap from "gsap";
import { LoginCard } from "../../components/public/LoginCard";
import { Logo } from "../../components/ui/Logo";
import { useAuth } from "../../context/AuthContext";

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

          <div className="pt-2 -mr-2 self-end">
            <img
              src="/login-books-plant.png"
              alt=""
              aria-hidden="true"
              className="w-28 h-auto lg:w-32 shrink-0 select-none pointer-events-none"
            />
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
