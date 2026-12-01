import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import gsap from "gsap";
import { LoginCard } from "../../components/public/LoginCard";
import { Logo } from "../../components/ui/Logo";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { user, loading, onboardingData } = useAuth();
  const cardRef = useRef(null);

  // NOTE: All hooks must run before any early return (Rules of Hooks)
  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, x: 20 },
      { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" }
    );
  }, []);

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
      {/* Infinite-Loop Full-Viewport 3D Student Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-left pointer-events-none select-none"
      >
        <source src="/login_Video.mp4" type="video/mp4" />
      </video>

      {/* Right-Side Clean White Card (covers right half & bottom-right watermark) */}
      <aside
        ref={cardRef}
        className="relative z-10 w-full max-w-[430px] lg:max-w-[490px] xl:max-w-[530px] min-h-[calc(100vh-1.5rem)] md:min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-2.5rem)]
          bg-white rounded-[28px] lg:rounded-[34px]
          shadow-[0_24px_70px_-18px_rgba(20,52,34,0.28)]
          flex flex-col justify-between px-8 py-10 lg:px-12 lg:py-12"
      >
        {/* Top Brand Identity */}
        <div className="flex items-center justify-center pt-2">
          <Logo
            showText
            textClassName="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[19px] tracking-[-0.02em] text-[#1A241E]"
          />
        </div>

        {/* Center Auth Form */}
        <div className="my-auto py-8">
          <LoginCard variant="botanical" />
        </div>

        {/* Quiet Bottom Help Link */}
        <footer className="text-center pb-1">
          <p className="text-[12px] text-[#88958D]">
            Need help?{" "}
            <a
              href="mailto:admin@dpms.edu"
              className="text-[#56A826] hover:text-[#3D8216] font-medium transition-colors"
            >
              Contact administrator
            </a>
          </p>
        </footer>
      </aside>
    </div>
  );
}
