import { useState, useRef, useEffect } from "react";
import {
  Heart,
  FileText,
  ArrowUpRight,
  ChevronRight,
  Download,
} from "lucide-react";
import { getFileType } from "./updateHelpers";

export function ImageGallery({ urls, onOpenLightbox }) {
  const containerRef = useRef(null);
  const [showPrev, setShowPrev] = useState(false);
  const [showNext, setShowNext] = useState(urls.length > 1);

  const checkScroll = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      setShowPrev(scrollLeft > 10);
      setShowNext(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (dir) => {
    if (containerRef.current) {
      const offset =
        dir === "left"
          ? -containerRef.current.clientWidth * 0.85
          : containerRef.current.clientWidth * 0.85;
      containerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [urls]);

  if (!urls || urls.length === 0) return null;

  return (
    <div className="relative group/gallery w-full my-3">
      <div
        ref={containerRef}
        onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none py-1 cursor-grab active:cursor-grabbing"
      >
        {urls.map((url, idx) => {
          const type = getFileType(url);
          return (
            <div
              key={idx}
              onClick={() => onOpenLightbox && type === "image" && onOpenLightbox(urls, idx)}
              className={`snap-start shrink-0 ${
                urls.length === 1 ? "w-full" : "w-[86%] sm:w-[62%]"
              } aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-gray-200/80 ${
                onOpenLightbox && type === "image" ? "cursor-pointer" : ""
              }`}
            >
              {type === "video" ? (
                <video src={url} controls className="w-full h-full object-cover" />
              ) : (
                <img
                  src={url}
                  alt={`attachment-${idx + 1}`}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  loading="lazy"
                />
              )}
            </div>
          );
        })}
      </div>
      {showPrev && (
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Previous attachment"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 shadow-lg border border-gray-200/50 flex items-center justify-center text-gray-700 z-10 hover:scale-110 active:scale-95 transition-all"
        >
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
      )}
      {showNext && (
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Next attachment"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 shadow-lg border border-gray-200/50 flex items-center justify-center text-gray-700 z-10 hover:scale-110 active:scale-95 transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

export function CardMediaRenderer({ urls, onOpenLightbox }) {
  const imageUrls = urls.filter((url) => getFileType(url) === "image");
  const otherUrls = urls.filter((url) => getFileType(url) !== "image");

  return (
    <div className="w-full">
      {imageUrls.length > 0 && (
        <ImageGallery urls={imageUrls} onOpenLightbox={onOpenLightbox} />
      )}

      {otherUrls.length > 0 && (
        <div className="space-y-2 mt-2">
          {otherUrls.map((url, idx) => {
            const type = getFileType(url);
            if (type === "video") {
              return (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden bg-slate-900 max-h-[280px] aspect-video w-full border border-slate-200 mb-2"
                >
                  <video src={url} controls className="w-full h-full object-contain" />
                </div>
              );
            }
            const filename = decodeURIComponent(
              url.split("/").pop()?.split("?")[0] || "Attachment Document"
            );
            return (
              <a
                key={idx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                download={filename}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-emerald-50/60 hover:border-emerald-200 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-800 truncate">{filename}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">
                    Document Attachment · Open / Download
                  </p>
                </div>
                <div className="flex items-center gap-1 text-emerald-700 shrink-0">
                  <Download className="w-3.5 h-3.5" />
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function LikeButton({ liked, count, onClick }) {
  const [animate, setAnimate] = useState(false);

  const handleLike = () => {
    setAnimate(true);
    onClick();
    setTimeout(() => setAnimate(false), 300);
  };

  return (
    <button
      type="button"
      onClick={handleLike}
      aria-label={liked ? "Unlike announcement" : "Like announcement"}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-all duration-200 border ${
        liked
          ? "bg-rose-50 border-rose-200 text-rose-600 shadow-sm"
          : "bg-gray-50 border-gray-200 text-gray-500 hover:text-rose-500 hover:bg-rose-50"
      } ${animate ? "scale-110" : "scale-100"}`}
    >
      <Heart
        className={`w-4 h-4 transition-all duration-200 ${
          liked ? "fill-rose-500 text-rose-500" : ""
        }`}
      />
      <span>{count || 0}</span>
    </button>
  );
}
