import { useEffect, useRef, useState } from "react";

/**
 * Loads a video asset into an in-memory Blob URL so native `<video loop>`
 * restarts silently from RAM without re-fetching or blinking.
 */
export function useBlobVideo(srcPath) {
  const videoRef = useRef(null);
  const [videoSrc, setVideoSrc] = useState(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = null;

    fetch(srcPath, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch video");
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setVideoSrc(objectUrl);
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setVideoSrc(srcPath);
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [srcPath]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;
    vid.play().catch(() => {});
  }, [videoSrc]);

  return { videoRef, videoSrc, videoReady, setVideoReady };
}
