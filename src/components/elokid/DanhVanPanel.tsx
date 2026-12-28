import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ChevronRight, Mic, PartyPopper, SkipForward, Volume2 } from "lucide-react";
import { syllableSteps } from "../../lib/danh-van";
import { isCorrectWord } from "../../lib/pronounce";
import { getRecognitionCtor, type SR } from "../../lib/speech-recognition";

type Feedback = "" | "ok" | "retry" | "unsupported" | "denied";

/**
 * "Đánh vần" (sound-it-out) exercise for a single syllable. The child says each
 * part in turn — âm đầu, vần, ghép tiếng, cả từ — and the mic checks it. Single
 * sounds are hard for the recognizer, so every step can also be skipped with
 * "Bỏ qua" and heard first with "Nghe".
 */
export function DanhVanPanel({ word }: { word: string }) {
  const steps = useMemo(() => syllableSteps(word), [word]);
  const [stepIndex, setStepIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [feedback, setFeedback] = useState<Feedback>("");
  const recRef = useRef<SR | null>(null);

  // Restart the exercise whenever the practice word changes.
  useEffect(() => {
    setStepIndex(0);
    setListening(false);
    setHeard("");
    setFeedback("");
  }, [word]);

  // Stop any live recognition when the panel unmounts.
  useEffect(() => {
    return () => {
      const rec = recRef.current;
      if (!rec) return;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    };
  }, []);

  const current = steps[stepIndex];
  const finished = stepIndex >= steps.length;

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    let spoken = false;
    const say = () => {
      if (spoken) return;
      spoken = true;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "vi-VN";
      u.rate = 0.6;
      const vi = speechSynthesis.getVoices().find((v) => v.lang.startsWith("vi"));
      if (vi) u.voice = vi;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    };
    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.addEventListener("voiceschanged", say, { once: true });
      setTimeout(say, 250);
    } else {
      say();
    }
  };

  // Moves on from one specific step, so a delayed "correct" and a tap on "Bỏ qua"
  // for the same step only count once.
  const advanceFrom = (from: number) => {
    const rec = recRef.current;
    recRef.current = null; // Handlers ignore results from a detached recognizer.
    try {
      rec?.stop();
    } catch {
      /* already stopped */
    }
    setListening(false);
    setHeard("");
    setFeedback("");
    setStepIndex((i) => (i === from ? i + 1 : i));
  };

  const listen = () => {
    if (!current) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setFeedback("unsupported");
      return;
    }
    const rec = new Ctor();
    rec.lang = "vi-VN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    let settled = false;
    rec.onresult = (event) => {
      if (recRef.current !== rec || settled) return;
      const results = Array.from(event.results);
      setHeard(results.map((r) => r[0]?.transcript ?? "").join(" "));
      const changed = results.slice(event.resultIndex ?? 0);
      const matched = changed.some((r) =>
        Array.from(r).some((alt) => isCorrectWord(alt.transcript, current.say)),
      );
      if (matched) {
        settled = true;
        setListening(false);
        setFeedback("ok");
        rec.stop();
        setTimeout(() => {
          if (recRef.current === rec) advanceFrom(stepIndex);
        }, 650);
      } else if (changed.some((r) => r.isFinal)) {
        settled = true;
        setListening(false);
        setFeedback("retry");
        rec.stop();
      }
    };
    rec.onerror = (event) => {
      if (recRef.current !== rec || settled) return;
      const blocked = event.error === "not-allowed" || event.error === "service-not-allowed";
      setFeedback(blocked ? "denied" : "retry");
    };
    rec.onend = () => {
      if (recRef.current === rec) setListening(false);
    };
    recRef.current = rec;
    setHeard("");
    setFeedback("");
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setFeedback("unsupported");
    }
  };

  return (
    <section
      className="flex w-full flex-col items-center gap-3 rounded-3xl border-4 border-grass bg-card p-4 text-center toy-shadow"
      aria-label={`Đánh vần từ ${word}`}
    >
      <p className="flex items-center gap-1.5 text-base font-extrabold text-foreground">
        <span aria-hidden>🔤</span> Cùng đánh vần nào!
      </p>

      <ol
        className="flex flex-wrap items-center justify-center gap-1.5"
        aria-label="Các bước đánh vần"
      >
        {steps.map((step, i) => {
          const isDone = i < stepIndex;
          const isCurrent = i === stepIndex && !finished;
          return (
            <li key={`${step.label}-${i}`} className="flex items-center gap-1.5">
              <span
                className={`grid min-w-11 place-items-center rounded-2xl border-4 px-3 py-1.5 text-xl font-extrabold transition-colors ${
                  isCurrent
                    ? "border-primary bg-card text-primary"
                    : isDone
                      ? "border-grass bg-grass/30 text-foreground"
                      : "border-transparent bg-muted text-muted-foreground"
                }`}
              >
                {step.say}
              </span>
              {i < steps.length - 1 && (
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
            </li>
          );
        })}
      </ol>

      {finished ? (
        <p className="flex items-center gap-2 rounded-2xl bg-grass/25 px-4 py-2 text-lg font-extrabold text-foreground">
          <PartyPopper className="size-6 text-primary" /> Giỏi quá! Bé đã đánh vần xong từ {word}!
        </p>
      ) : (
        current && (
          <>
            <p className="text-sm font-extrabold text-accent-foreground">
              {current.label}: đọc “{current.say}”
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => speak(current.say)}
                className="inline-flex items-center gap-2 rounded-full bg-sun px-4 py-2 text-base font-extrabold text-sun-foreground toy-shadow active:translate-y-0.5"
              >
                <Volume2 className="size-5" /> Nghe
              </button>
              <button
                type="button"
                onClick={listen}
                className="relative inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-base font-extrabold text-primary-foreground toy-shadow active:translate-y-0.5"
              >
                {listening && (
                  <span className="absolute inset-0 rounded-full bg-primary animate-ripple" />
                )}
                <Mic className="relative size-5" />
                <span className="relative">{listening ? "Dừng" : "Bấm để nói"}</span>
              </button>
              <button
                type="button"
                onClick={() => advanceFrom(stepIndex)}
                className="inline-flex items-center gap-2 rounded-full border-2 border-secondary bg-card px-4 py-2 text-base font-bold text-foreground active:translate-y-0.5"
              >
                <SkipForward className="size-5 text-secondary-foreground" /> Bỏ qua
              </button>
            </div>
          </>
        )
      )}

      <div className="min-h-6 text-sm font-bold" aria-live="polite">
        {listening && <span className="text-primary">Đang lắng nghe...</span>}
        {feedback === "ok" && (
          <span className="inline-flex items-center gap-1 text-grass">
            <CheckCircle2 className="size-4" /> Đúng rồi!
          </span>
        )}
        {feedback === "retry" && <span className="text-foreground">Bé thử đọc lại nhé!</span>}
        {feedback === "denied" && (
          <span className="text-destructive">
            Bé chưa cho phép dùng micro. Hãy cho phép micro rồi thử lại nhé!
          </span>
        )}
        {feedback === "unsupported" && (
          <span className="text-muted-foreground">
            Trình duyệt chưa hỗ trợ micro. Bé bấm “Nghe” rồi “Bỏ qua” để tập nhé!
          </span>
        )}
        {heard && !listening && (
          <span className="block font-normal text-muted-foreground">AI nghe được: {heard}</span>
        )}
      </div>
    </section>
  );
}
