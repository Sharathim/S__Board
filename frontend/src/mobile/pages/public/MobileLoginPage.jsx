import { Navigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useBlobVideo } from "../../../hooks/useBlobVideo";
import { Logo } from "../../../components/ui/Logo";
import { LoginCard } from "../../../components/public/LoginCard";
import { SessionLoader } from "../../../components/ui/SessionLoader";

export default function MobileLoginPage() {
  const { user, loading, onboardingData } = useAuth();
  const { videoRef, videoSrc, videoReady, setVideoReady } = useBlobVideo("/login_video_mobile.mp4");

  if (loading) return <SessionLoader />;
  if (onboardingData) {
    if (onboardingData.invite_type === "faculty") return <Navigate to="/onboard/faculty" replace />;
    if (onboardingData.invite_type === "student") return <Navigate to="/onboard/student" replace />;
  }
  if (user) {
    const dest = user.role === "HOD" ? "/dashboard" : user.role === "FACULTY" ? "/faculty" : "/classes";
    return <Navigate to={dest} replace />;
  }

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#CBEB94] via-[#B8DE9B] to-[#9FC88A] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] select-none">
      {/* Top Hero Video Banner (~31% viewport height) */}
      <div className="relative w-full h-[31dvh] min-h-[185px] max-h-[280px] shrink-0 overflow-hidden bg-[#CBEB94]">
        {/* Instant Frame-0 Poster Fallback (zero flash & iOS Low Power Mode safe) */}
        <img
          src="/login-poster-mobile.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        {/* In-Memory Blob Looping Video */}
        {videoSrc && (
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onPlaying={() => setVideoReady(true)}
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>

      {/* Overlapping Warm Botanical Login Sheet Card */}
      <main
        className="relative z-10 flex-1 min-h-0 -mt-7 mx-3 mb-[max(0.75rem,env(safe-area-inset-bottom))]
          rounded-[30px] overflow-hidden
          bg-gradient-to-br from-[#FBFDF7] via-[#F4F9EB] to-[#EAF3DD]
          border border-[#DCEACA]
          shadow-[0_-12px_40px_-10px_rgba(20,56,33,0.22),0_20px_50px_-12px_rgba(20,56,33,0.18)]
          flex flex-col justify-evenly px-5 pt-5 pb-9"
      >
        {/* Bottom-edge botanical organic curves */}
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

        {/* Card Header: Left Brand + Title, Right 3D Books & Plant */}
        <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <Logo
              showText
              textClassName="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[19px] tracking-[-0.02em] text-[#17261C]"
            />
            <h1 className="text-[25px] sm:text-[27px] leading-[1.12] font-bold tracking-[-0.03em] text-[#15241A] mt-3">
              Sign in to Hive
            </h1>
            <p className="text-[12.5px] font-medium text-[#607266] mt-1">
              Choose your role to continue
            </p>
          </div>

          <img
            src="/login-books-plant.png"
            alt=""
            aria-hidden="true"
            className="w-28 sm:w-32 h-auto shrink-0 select-none pointer-events-none self-end -mr-2"
          />
        </div>

        {/* Role Switcher & Google Sign-In */}
        <div className="relative z-10">
          <LoginCard variant="botanical" compact />
        </div>

        {/* Bottom Help Link */}
        <footer className="relative z-10 text-center shrink-0">
          <p className="text-[12px] font-medium text-[#617367]">
            Need help?{" "}
            <a
              href="mailto:admin@dpms.edu"
              className="text-[#266E33] hover:text-[#184B22] font-semibold transition-colors"
            >
              Contact administrator
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
