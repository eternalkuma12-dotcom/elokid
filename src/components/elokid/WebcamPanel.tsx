import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import { Fox } from "./Fox";
import { ConsentDialog } from "./ConsentDialog";
import {
  assessBrightness,
  evaluateFaceFraming,
  evaluateMouthShape,
  smoothValue,
  type Blendshape,
  type Landmark,
} from "../../lib/mouth-metrics";
import { hasDecided, loadConsent } from "../../lib/consent";

const LIP_IDS = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 185, 40, 39, 37, 0, 267, 269, 270, 409, 78, 95,
  88, 178, 87, 14, 317, 402, 318, 324, 308, 191, 80, 81, 82, 13, 312, 311, 310, 415,
];

// Must match the installed @mediapipe/tasks-vision version exactly: the JS loader and
// the CDN WASM are version-locked, and a mismatch makes FaceLandmarker fail to init.
const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

type FaceResult = {
  faceLandmarks: Landmark[][];
  faceBlendshapes?: { categories: Blendshape[] }[];
};
type Landmarker = {
  detectForVideo: (v: HTMLVideoElement, t: number) => FaceResult;
  close: () => void;
};

export function WebcamPanel({
  foxMouth,
  mouthLabel = "Há miệng: “A”",
  targetSymbol = "A",
}: {
  foxMouth: number;
  mouthLabel?: string;
  targetSymbol?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sampleRef = useRef<HTMLCanvasElement | null>(null);
  const [on, setOn] = useState(false);
  const [status, setStatus] = useState("");
  const [cue, setCue] = useState("");
  const [score, setScore] = useState(0);
  const [consentOpen, setConsentOpen] = useState(false);

  const requestCamera = () => {
    if (on) {
      setOn(false);
      return;
    }
    const consent = loadConsent();
    if (consent.media) {
      setOn(true);
    } else if (!hasDecided(consent)) {
      setConsentOpen(true);
    } else {
      setStatus("Bố mẹ chưa cho phép dùng camera.");
    }
  };

  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | undefined;
    let raf = 0;
    let cancelled = false;
    let landmarker: Landmarker | undefined;
    let lastVideoTime = -1;
    let smooth = NaN;

    const stopStream = () => stream?.getTracks().forEach((track) => track.stop());

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        const v = videoRef.current;
        if (!v || cancelled) {
          stopStream();
          return;
        }
        v.srcObject = stream;
        await v.play();
        setStatus("Đang tải nhận diện miệng...");
        try {
          const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
          const files = await FilesetResolver.forVisionTasks(WASM_BASE);
          if (cancelled) {
            stopStream();
            return;
          }
          const createWith = (delegate: "GPU" | "CPU") =>
            FaceLandmarker.createFromOptions(files, {
              baseOptions: { modelAssetPath: MODEL_URL, delegate },
              runningMode: "VIDEO",
              numFaces: 1,
              outputFaceBlendshapes: true,
            });
          try {
            landmarker = (await createWith("GPU")) as unknown as Landmarker;
          } catch {
            landmarker = (await createWith("CPU")) as unknown as Landmarker;
          }
          if (cancelled) {
            landmarker?.close();
            stopStream();
            return;
          }
          setStatus("");
        } catch {
          if (!cancelled) setStatus("Không tải được nhận diện miệng");
        }

        const loop = () => {
          const c = canvasRef.current;
          if (cancelled || !c || !v) return;
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext("2d");
          // Only run detection on a fresh frame, to save battery.
          if (ctx && landmarker && v.readyState >= 2 && v.currentTime !== lastVideoTime) {
            lastVideoTime = v.currentTime;
            ctx.clearRect(0, 0, c.width, c.height);
            const result = landmarker.detectForVideo(v, performance.now());
            const face = result.faceLandmarks[0];
            if (face) {
              const css = getComputedStyle(c);
              ctx.fillStyle = css.getPropertyValue("--sun").trim() || "gold";
              ctx.strokeStyle = css.getPropertyValue("--fox").trim() || "orange";
              ctx.lineWidth = 3;
              let minX = 1,
                minY = 1,
                maxX = 0,
                maxY = 0;
              for (const id of LIP_IDS) {
                const p = face[id];
                if (!p) continue;
                minX = Math.min(minX, p.x);
                maxX = Math.max(maxX, p.x);
                minY = Math.min(minY, p.y);
                maxY = Math.max(maxY, p.y);
                ctx.beginPath();
                ctx.arc(p.x * c.width, p.y * c.height, 3.5, 0, Math.PI * 2);
                ctx.fill();
              }
              const pad = 0.02;
              ctx.beginPath();
              ctx.roundRect(
                (minX - pad) * c.width,
                (minY - pad) * c.height,
                (maxX - minX + pad * 2) * c.width,
                (maxY - minY + pad * 2) * c.height,
                16,
              );
              ctx.stroke();

              // Score the shape, framing and lighting; show the most useful single cue.
              const framing = evaluateFaceFraming(face);
              const brightness = assessBrightness(sampleBrightness(v, sampleRef));
              const shape = evaluateMouthShape(
                result.faceBlendshapes?.[0]?.categories ?? [],
                targetSymbol,
              );
              smooth = smoothValue(smooth, shape.score, 0.35);
              setScore(Math.round(smooth * 100));
              if (!brightness.ok && brightness.cue) setCue(brightness.cue);
              else if (!framing.ok) setCue(framing.cue);
              else setCue(shape.cue);
            } else {
              setCue("Cho Cáo nhìn thấy khuôn mặt bé nhé!");
            }
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch {
        if (!cancelled) {
          setStatus("Bé hãy cho phép dùng camera nhé!");
          setOn(false);
        }
        stopStream();
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stopStream();
      landmarker?.close();
    };
  }, [on, targetSymbol]);

  return (
    <section className="rounded-3xl border-4 border-secondary bg-card p-4 toy-shadow">
      <ConsentDialog
        open={consentOpen}
        onDecide={(consent) => {
          setConsentOpen(false);
          if (consent.media) setOn(true);
          else setStatus("Bố mẹ chưa cho phép dùng camera.");
        }}
      />
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-2xl font-extrabold text-foreground">Gương thần của bé</h2>
        <button
          onClick={requestCamera}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-secondary px-4 py-2 font-bold text-secondary-foreground toy-shadow active:translate-y-1"
        >
          {on ? <CameraOff className="size-5" /> : <Camera className="size-5" />}
          {on ? "Tắt camera" : "Bật camera"}
        </button>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`size-full -scale-x-100 object-cover ${on ? "" : "hidden"}`}
        />
        <canvas
          ref={canvasRef}
          className={`pointer-events-none absolute inset-0 size-full -scale-x-100 object-cover ${on ? "" : "hidden"}`}
        />

        {/* Fox-ear alignment frame */}
        {on && (
          <svg
            viewBox="0 0 120 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full opacity-70"
            aria-hidden
          >
            <path d="M34 20 L40 4 L52 16 Z" fill="var(--fox)" opacity="0.5" />
            <path d="M86 20 L80 4 L68 16 Z" fill="var(--fox)" opacity="0.5" />
            <ellipse
              cx="60"
              cy="48"
              rx="30"
              ry="34"
              fill="none"
              stroke="var(--sun)"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </svg>
        )}

        {!on && (
          <div className="flex size-full flex-col items-center justify-start gap-2 p-6 pt-12 text-center text-muted-foreground">
            <Camera className="size-14" />
            <p className="max-w-56 text-lg font-semibold">
              Bấm “Bật camera” để xem miệng mình nhé!
            </p>
          </div>
        )}
        {status && (
          <p className="absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-sm font-semibold">
            {status}
          </p>
        )}

        {/* Mouth-shape match meter + cue */}
        {on && !status && (
          <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-2xl bg-card/90 p-2 pr-3 backdrop-blur-sm">
            <div className="flex-1">
              <p className="mb-1 text-sm font-extrabold leading-tight text-foreground">
                {cue || "Giữ khuôn mặt trong khung nhé!"}
              </p>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Độ khớp khẩu hình"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={score}
              >
                <div
                  className={`h-full rounded-full transition-all ${score >= 60 ? "bg-grass" : score >= 35 ? "bg-sun" : "bg-water"}`}
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
            <span className="text-lg font-extrabold text-primary">{score}%</span>
          </div>
        )}

        <div className="absolute right-2 top-2 w-28 rounded-2xl border-4 border-sun bg-card/95 p-1 text-center sm:w-32">
          <Fox mouth={foxMouth} className="w-full animate-bob" />
          <p className="text-sm font-bold leading-tight text-foreground">{mouthLabel}</p>
        </div>
      </div>
    </section>
  );
}

/** Mean luma (0–1) sampled from a tiny offscreen canvas, for the lighting hint. */
function sampleBrightness(
  video: HTMLVideoElement,
  ref: React.MutableRefObject<HTMLCanvasElement | null>,
): number {
  try {
    if (!ref.current) ref.current = document.createElement("canvas");
    const c = ref.current;
    c.width = 16;
    c.height = 12;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return 1;
    ctx.drawImage(video, 0, 0, c.width, c.height);
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum +=
        (0.299 * (data[i] ?? 0) + 0.587 * (data[i + 1] ?? 0) + 0.114 * (data[i + 2] ?? 0)) / 255;
    }
    return sum / (data.length / 4);
  } catch {
    return 1;
  }
}
