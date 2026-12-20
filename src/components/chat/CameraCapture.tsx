'use client';

import { useEffect, useRef, useState } from 'react';
import { X, SwitchCamera, Send, RotateCcw } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('environment');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captured, setCaptured] = useState<{ blob: Blob; url: string } | null>(null);

  // Computed once on mount (lazy initializer), so no setState is needed inside an effect
  const [unsupported] = useState(
    () => typeof navigator !== 'undefined' && !navigator.mediaDevices?.getUserMedia
  );
  const displayError = unsupported
    ? 'Camera is not available here. It needs HTTPS or localhost.'
    : error;

  // The effect only syncs with the camera. The camera is paused while a captured
  // photo is shown, so the camera light turns off.
  useEffect(() => {
    if (captured || unsupported) return;

    let cancelled = false;
    let stream: MediaStream | null = null;

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        if (!cancelled) setReady(true); // after await, so this is allowed
      } catch (e) {
        if (cancelled) return;
        const name = e instanceof DOMException ? e.name : '';
        setError(
          name === 'NotAllowedError'
            ? 'Camera access was blocked. Allow it in your browser settings and try again.'
            : name === 'NotFoundError'
            ? 'No camera was found on this device.'
            : 'Could not start the camera.'
        );
      }
    })();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing, captured, unsupported]);

  // Free the preview image URL when it changes or on unmount
  useEffect(() => {
    return () => {
      if (captured) URL.revokeObjectURL(captured.url);
    };
  }, [captured]);

  // ── State resets live in event handlers, not in effects ──
  const flipCamera = () => {
    setReady(false);
    setError(null);
    setFacing((f) => (f === 'user' ? 'environment' : 'user'));
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !ready) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          setReady(false);
          setCaptured({ blob, url: URL.createObjectURL(blob) });
        }
      },
      'image/jpeg',
      0.9
    );
  };

  const retake = () => {
    setReady(false);
    setError(null);
    setCaptured(null);
  };

  const sendPhoto = () => {
    if (!captured) return;
    const file = new File([captured.blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
    onCapture(file);
  };

  return (
    <div className="absolute inset-0 z-30 bg-black flex flex-col rounded-2xl overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between p-3 text-white">
        <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10" aria-label="Close camera">
          <X size={22} />
        </button>
        {!captured && !displayError && (
          <button onClick={flipCamera} className="p-2 rounded-full hover:bg-white/10" aria-label="Flip camera">
            <SwitchCamera size={22} />
          </button>
        )}
      </div>

      {/* Viewfinder / captured photo / error */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        {displayError ? (
          <div className="px-8 text-center">
            <p className="text-white/90 text-sm leading-relaxed">{displayError}</p>
            <button onClick={onClose} className="mt-4 px-5 py-2 rounded-full bg-[#00A884] text-white text-sm font-medium">
              Close
            </button>
          </div>
        ) : captured ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={captured.url} alt="Captured" className="max-h-full max-w-full object-contain" />
        ) : (
          <video ref={videoRef} playsInline muted autoPlay className="max-h-full max-w-full object-contain" />
        )}
      </div>

      {/* Controls */}
      {!displayError && (
        <div className="p-5 flex items-center justify-center">
          {captured ? (
            <div className="w-full flex items-center justify-between px-4">
              <button
                onClick={retake}
                className="flex items-center gap-2 text-white/90 text-sm px-4 py-2 rounded-full bg-white/10 hover:bg-white/20"
              >
                <RotateCcw size={16} /> Retake
              </button>
              <button
                onClick={sendPhoto}
                className="w-14 h-14 rounded-full bg-[#00A884] text-white flex items-center justify-center hover:bg-[#008F72]"
                aria-label="Send photo"
              >
                <Send size={22} className="ml-0.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={takePhoto}
              disabled={!ready}
              className="w-[68px] h-[68px] rounded-full border-4 border-white flex items-center justify-center disabled:opacity-40"
              aria-label="Take photo"
            >
              <span className="w-[52px] h-[52px] rounded-full bg-white active:scale-90 transition-transform" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}