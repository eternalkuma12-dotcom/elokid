import { createFileRoute, Link, stripSearchParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Lightbulb,
  Mic,
  PartyPopper,
  Send,
  SpellCheck2,
  Star,
  Volume2,
} from "lucide-react";
import { z } from "zod";
import { WebcamPanel } from "../components/elokid/WebcamPanel";
import { RiverGame } from "../components/elokid/RiverGame";
import { ArticulationCard } from "../components/elokid/ArticulationCard";
import { isCorrectWord } from "../lib/pronounce";
import { DanhVanPanel } from "../components/elokid/DanhVanPanel";
import { getRecognitionCtor, type SR } from "../lib/speech-recognition";
import { shouldOfferSpeechSimulation } from "../lib/speech";
import { recordPractice, PROGRESS_CHANGED_EVENT, loadProgress } from "../lib/progress";
import { loadConsent } from "../lib/consent";
import { addSnippet, createSnippetMeta, pickMimeType, putBlob } from "../lib/snippets";
import { toast } from "sonner";
import {
  DEFAULT_LESSON_ID,
  DEFAULT_WORD,
  findLesson,
  toneOf,
  type Lesson,
  type PracticeWord,
} from "../lib/lessons";
import {
  EMPTY_LESSON_PROGRESS,
  loadLessonProgress,
  summarizeLesson,
  wordId,
  type LessonProgress,
} from "../lib/lesson-progress";

// bai = lesson id, tu = position of the word inside that lesson.
const practiceSearchSchema = z.object({
  bai: z.string().default(DEFAULT_LESSON_ID).catch(DEFAULT_LESSON_ID),
  tu: z.number().int().default(0).catch(0),
});

export const Route = createFileRoute("/")({
  validateSearch: practiceSearchSchema,
  search: { middlewares: [stripSearchParams({ bai: DEFAULT_LESSON_ID, tu: 0 })] },
  head: () => ({
    meta: [
      { title: "EloKid - Bé Luyện Nói Vui" },
      {
        name: "description",
        content:
          "Bé 3-8 tuổi luyện phát âm nguyên âm và thanh điệu tiếng Việt cùng chú cáo hoạt hình.",
      },
      { property: "og:title", content: "EloKid - Bé Luyện Nói Vui" },
      {
        property: "og:description",
        content:
          "Bé 3-8 tuổi luyện phát âm nguyên âm và thanh điệu tiếng Việt cùng chú cáo hoạt hình.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const MAX_STARS = 5;

type Feedback = "" | "ok" | "retry" | "unsupported" | "denied" | "mic-error";

function Index() {
  const { bai, tu } = Route.useSearch();
  const lesson = findLesson(bai) ?? findLesson(DEFAULT_LESSON_ID);
  const index = Math.max(0, Math.min((lesson?.words.length ?? 1) - 1, tu));
  const word = lesson?.words[index] ?? DEFAULT_WORD;
  const mouthPeak = lesson?.mouth ?? 1;

  const [stars, setStars] = useState(0);
  const [foxMouth, setFoxMouth] = useState(0);
  const [crossed, setCrossed] = useState(false);
  const [jumping, setJumping] = useState(false);
  // Saved lesson progress loads after hydration so server and client markup match.
  const [lessonProgress, setLessonProgress] = useState<LessonProgress>(EMPTY_LESSON_PROGRESS);
  const jumpTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const crossTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // Stars reflect how many words the child got right today, so a reload keeps the count.
    const sync = () => {
      setLessonProgress(loadLessonProgress());
      setStars(Math.min(MAX_STARS, loadProgress().todayLog.length));
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(PROGRESS_CHANGED_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROGRESS_CHANGED_EVENT, sync);
    };
  }, []);

  // Clear the river-game timers if the child wins again or leaves the page.
  useEffect(
    () => () => {
      clearTimeout(jumpTimer.current);
      clearTimeout(crossTimer.current);
    },
    [],
  );

  // Fox demonstrates the mouth shape of the current sound on a loop
  useEffect(() => {
    let t = 0;
    const id = setInterval(() => {
      t = (t + 1) % 20;
      setFoxMouth(t < 4 ? 0.15 : t < 12 ? mouthPeak : 0);
    }, 120);
    return () => clearInterval(id);
  }, [mouthPeak]);

  if (!lesson) return null;

  const summary = summarizeLesson(lesson, lessonProgress);

  const win = (seconds: number) => {
    recordPractice({
      word: word.text,
      tone: toneOf(word.text),
      correct: true,
      seconds,
      lessonWordId: wordId(lesson, word),
    });
    // recordPractice dispatches PROGRESS_CHANGED, which refreshes lessonProgress and stars.
    setJumping(true);
    setCrossed(true);
    clearTimeout(jumpTimer.current);
    clearTimeout(crossTimer.current);
    jumpTimer.current = setTimeout(() => setJumping(false), 500);
    crossTimer.current = setTimeout(() => setCrossed(false), 3500);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-6 grid grid-cols-1 items-center gap-3 rounded-3xl bg-card px-6 py-4 toy-shadow sm:flex sm:justify-between">
        <h1 className="text-3xl font-extrabold sm:text-4xl">
          <span className="text-primary">EloKid</span>
          <span className="text-foreground"> - Bé Luyện Nói Vui</span>
        </h1>
        <div
          className="flex items-center gap-1 rounded-full bg-accent px-4 py-2"
          aria-label={`${stars} trên ${MAX_STARS} sao`}
        >
          {Array.from({ length: MAX_STARS }, (_, i) => (
            <Star
              key={i}
              className={`size-7 ${i < stars ? "fill-sun text-sun-foreground" : "text-accent-foreground/40"}`}
            />
          ))}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <WebcamPanel
          foxMouth={foxMouth}
          mouthLabel={lesson.mouthLabel}
          targetSymbol={lesson.symbol}
        />
        <WordPractice
          key={wordId(lesson, word)}
          lesson={lesson}
          word={word}
          index={index}
          doneWords={summary.doneWords}
          lessonCompleted={summary.completed}
          onCorrect={win}
        />
      </div>

      <div className="mt-6">
        <RiverGame crossed={crossed} jumping={jumping} word={word.text} />
      </div>
    </main>
  );
}

function StepLink({
  lessonId,
  target,
  total,
  direction,
}: {
  lessonId: string;
  target: number;
  total: number;
  direction: "prev" | "next";
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  const shape = "grid size-12 shrink-0 place-items-center rounded-full";
  if (target < 0 || target >= total) {
    return (
      <span className={`${shape} bg-muted text-muted-foreground/40`} aria-hidden>
        <Icon className="size-7" />
      </span>
    );
  }
  return (
    <Link
      to="/"
      search={{ bai: lessonId, tu: target }}
      resetScroll={false}
      aria-label={direction === "prev" ? "Từ trước" : "Từ tiếp theo"}
      className={`${shape} bg-primary text-primary-foreground toy-shadow transition-transform active:translate-y-1`}
    >
      <Icon className="size-7" />
    </Link>
  );
}

type WordPracticeProps = {
  lesson: Lesson;
  word: PracticeWord;
  index: number;
  doneWords: boolean[];
  lessonCompleted: boolean;
  onCorrect: (seconds: number) => void;
};

// Keyed by word, so the heard text and feedback start fresh for every word.
function WordPractice({
  lesson,
  word,
  index,
  doneWords,
  lessonCompleted,
  onCorrect,
}: WordPracticeProps) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [feedback, setFeedback] = useState<Feedback>("");
  const [showSimulation, setShowSimulation] = useState(false);
  const [showDanhVan, setShowDanhVan] = useState(false);
  const recRef = useRef<SR | null>(null);
  const startedAt = useRef(0);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const clipStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [canClip, setCanClip] = useState(false);
  const [sending, setSending] = useState(false);
  const total = lesson.words.length;
  const done = doneWords[index] ?? false;

  // Track whether the parent has allowed saving short clips for the teacher.
  useEffect(() => {
    const sync = () => setCanClip(loadConsent().saveClips);
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("elokid-consent-changed", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("elokid-consent-changed", sync);
    };
  }, []);

  const stopClipStream = () => {
    clipStreamRef.current?.getTracks().forEach((track) => track.stop());
    clipStreamRef.current = null;
  };

  // Record a short audio clip alongside the attempt, so a missed word can be sent to the teacher.
  const startClip = async (): Promise<boolean> => {
    if (typeof MediaRecorder === "undefined") return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      clipStreamRef.current = stream;
      const mime = pickMimeType(false);
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      mediaRef.current = recorder;
      recorder.start();
      return true;
    } catch {
      stopClipStream();
      return false;
    }
  };

  const finishClip = (save: boolean, startedAtMs: number) => {
    const recorder = mediaRef.current;
    mediaRef.current = null;
    if (!recorder) {
      stopClipStream();
      return;
    }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
      stopClipStream();
      if (save && blob.size > 0) {
        const meta = createSnippetMeta({
          word: word.text,
          tone: toneOf(word.text),
          lessonId: lesson.id,
          kind: "audio",
          durationMs: Math.max(0, Date.now() - startedAtMs),
        });
        void putBlob(meta.id, blob).then(() => addSnippet(meta));
        toast("Đã gửi clip cho cô kiểm tra!", { icon: "📨", id: "clip-sent" });
      }
    };
    try {
      recorder.stop();
    } catch {
      stopClipStream();
    }
  };

  const sendToTeacher = async () => {
    if (sending || listening) return;
    const started = Date.now();
    const ok = await startClip();
    if (!ok) {
      toast("Thiết bị chưa ghi được clip. Bé thử lại nhé!", { id: "clip-fail" });
      return;
    }
    setSending(true);
    setTimeout(() => {
      finishClip(true, started);
      setSending(false);
    }, 6000);
  };

  useEffect(() => {
    return () => {
      try {
        mediaRef.current?.stop();
      } catch {
        /* already stopped */
      }
      mediaRef.current = null;
      clipStreamRef.current?.getTracks().forEach((track) => track.stop());
      clipStreamRef.current = null;
      const recognition = recRef.current;
      if (!recognition) return;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.stop();
      } catch {
        // Recognition may already have ended.
      }
    };
  }, []);

  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    let spoken = false;
    const say = () => {
      if (spoken) return;
      spoken = true;
      const u = new SpeechSynthesisUtterance(word.text.toLowerCase());
      u.lang = "vi-VN";
      u.rate = 0.7;
      const vi = speechSynthesis.getVoices().find((v) => v.lang.startsWith("vi"));
      if (vi) u.voice = vi;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    };
    // Chrome loads voices asynchronously: on the first tap the list can be empty,
    // so wait for voiceschanged once to pick the Vietnamese voice.
    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.addEventListener("voiceschanged", say, { once: true });
      setTimeout(say, 250); // Fallback in case the event never fires.
    } else {
      say();
    }
  };

  const win = (seconds: number) => {
    setFeedback("ok");
    onCorrect(seconds);
  };

  const listen = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setFeedback("unsupported");
      setShowSimulation(true);
      return;
    }
    if (listening) {
      recRef.current?.stop();
      return;
    }

    const rec = new Ctor();
    rec.lang = "vi-VN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    // Interim and final events can describe the same utterance. Save it only once.
    let settled = false;
    rec.onresult = (event) => {
      if (recRef.current !== rec || settled) return;
      const results = Array.from(event.results);
      setHeard(results.map((result) => result[0]?.transcript ?? "").join(" "));
      setShowSimulation(false);
      const seconds = Math.max(0, (Date.now() - startedAt.current) / 1000);
      const changedResults = results.slice(event.resultIndex ?? 0);
      if (
        changedResults.some((result) =>
          Array.from(result).some((alternative) =>
            isCorrectWord(alternative.transcript, word.text),
          ),
        )
      ) {
        settled = true;
        setListening(false);
        win(seconds);
        rec.stop();
        finishClip(false, startedAt.current);
      } else if (changedResults.some((result) => result.isFinal)) {
        settled = true;
        recordPractice({ word: word.text, tone: toneOf(word.text), correct: false, seconds });
        setFeedback("retry");
        setListening(false);
        rec.stop();
        // A missed word is queued for the teacher when clip saving is allowed.
        finishClip(true, startedAt.current);
      }
    };
    rec.onerror = (event) => {
      if (recRef.current !== rec || settled) return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed")
        setFeedback("denied");
      else if (event.error === "audio-capture") setFeedback("mic-error");
      else setFeedback("retry");
      setShowSimulation(shouldOfferSpeechSimulation(event.error));
      finishClip(false, startedAt.current);
    };
    rec.onend = () => {
      if (recRef.current === rec) setListening(false);
      if (mediaRef.current) finishClip(false, startedAt.current);
    };
    recRef.current = rec;
    setHeard("");
    setFeedback("");
    setShowSimulation(false);
    setListening(true);
    try {
      startedAt.current = Date.now();
      rec.start();
    } catch {
      setListening(false);
      setFeedback("unsupported");
      setShowSimulation(true);
      return;
    }
    // Start the clip recorder only after recognition holds the mic. Grabbing the mic
    // for a MediaRecorder first can make SpeechRecognition fail with audio-capture
    // on devices that can't share the microphone between the two.
    if (loadConsent().saveClips) void startClip();
  };

  return (
    <section
      className="flex flex-col items-center gap-4 rounded-3xl border-4 border-sun bg-card p-5 text-center toy-shadow sm:p-6"
      aria-label={`Luyện nói ${lesson.title}`}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <Link
          to="/ban-do-hoc"
          search={{ chang: lesson.stage }}
          className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-extrabold text-secondary-foreground transition-transform active:translate-y-0.5"
        >
          <ArrowLeft className="size-4" /> Danh sách bài
        </Link>
        <span className="rounded-full bg-accent px-3 py-1.5 text-sm font-extrabold text-accent-foreground">
          Chặng {lesson.stage} · {lesson.title}
        </span>
      </div>

      <div className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-sun/30 p-3 text-left">
        <span
          className="grid size-16 place-items-center rounded-2xl border-4 border-card bg-sun text-4xl font-extrabold text-sun-foreground"
          aria-hidden
        >
          {lesson.symbol}
        </span>
        <p className="min-w-0 font-bold leading-snug text-foreground">
          <span className="mb-0.5 flex items-center gap-1 text-sm font-extrabold text-accent-foreground">
            <Lightbulb className="size-4 shrink-0" /> Mẹo khẩu hình
          </span>
          {lesson.tip}
        </p>
      </div>

      {lesson.articulationKey && <ArticulationCard articulationKey={lesson.articulationKey} />}

      <div className="flex w-full items-center justify-center gap-2 sm:gap-4">
        <StepLink lessonId={lesson.id} target={index - 1} total={total} direction="prev" />
        <div className="relative min-w-0 flex-1 rounded-3xl bg-secondary p-5 sm:max-w-xs">
          {done && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-grass px-2 py-0.5 text-xs font-extrabold text-foreground">
              <CircleCheck className="size-3.5" /> Đã nói đúng
            </span>
          )}
          <div className="text-7xl" aria-hidden>
            {word.emoji}
          </div>
          <div
            className={`font-extrabold tracking-wider text-primary sm:text-8xl ${word.text.length >= 5 ? "text-4xl" : word.text.length === 4 ? "text-5xl" : word.text.length === 3 ? "text-6xl" : "text-7xl"}`}
          >
            {word.text}
          </div>
          <p className="text-lg font-semibold text-secondary-foreground">{word.phrase}</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={speak}
              className="inline-flex items-center gap-2 rounded-full bg-sun px-5 py-2 text-lg font-extrabold text-sun-foreground toy-shadow active:translate-y-1"
            >
              <Volume2 className="size-6" /> Nghe mẫu
            </button>
            <button
              type="button"
              onClick={() => setShowDanhVan((v) => !v)}
              aria-expanded={showDanhVan}
              className={`inline-flex items-center gap-2 rounded-full border-4 px-4 py-2 text-lg font-extrabold transition-transform active:translate-y-1 ${showDanhVan ? "border-grass bg-grass/30 text-foreground" : "border-grass bg-card text-foreground"}`}
            >
              <SpellCheck2 className="size-6 text-grass" /> Đánh vần
            </button>
          </div>
        </div>
        <StepLink lessonId={lesson.id} target={index + 1} total={total} direction="next" />
      </div>

      <nav
        className="flex flex-wrap items-center justify-center gap-2"
        aria-label={`Các từ trong bài ${lesson.title}`}
      >
        {lesson.words.map((item, position) => (
          <Link
            key={item.text}
            to="/"
            search={{ bai: lesson.id, tu: position }}
            resetScroll={false}
            aria-label={`Từ ${item.text}${doneWords[position] ? ", đã nói đúng" : ""}`}
            aria-current={position === index ? "true" : undefined}
            className={`relative grid size-11 place-items-center rounded-2xl border-4 text-xl transition-transform active:translate-y-0.5 ${position === index ? "border-primary bg-card" : "border-transparent bg-muted"}`}
          >
            <span aria-hidden>{item.emoji}</span>
            {doneWords[position] && (
              <CircleCheck
                className="absolute -right-2 -top-2 size-5 rounded-full bg-card text-grass"
                aria-hidden
              />
            )}
          </Link>
        ))}
        <span className="ml-1 text-sm font-extrabold text-muted-foreground">
          Từ {index + 1}/{total}
        </span>
      </nav>

      {showDanhVan && <DanhVanPanel word={word.text} />}

      <button
        type="button"
        onClick={listen}
        className="relative inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 text-2xl font-extrabold text-primary-foreground toy-shadow active:translate-y-1"
      >
        {listening && <span className="absolute inset-0 rounded-full bg-primary animate-ripple" />}
        <Mic className="relative size-8" />
        <span className="relative">{listening ? "Dừng nghe" : "Bấm để nói"}</span>
      </button>

      <div className="min-h-16 text-xl font-bold" aria-live="polite">
        {listening && <p className="text-primary">Đang lắng nghe...</p>}
        {heard && (
          <p className="break-words text-sm font-normal text-muted-foreground">
            AI nghe được: {heard}
          </p>
        )}
        {feedback === "ok" && <p className="text-primary">Tuyệt vời! Bé nói chuẩn rồi!</p>}
        {feedback === "retry" && (
          <p className="text-foreground">Gần đúng rồi, bé thử nói lại từ {word.text} nhé!</p>
        )}
        {feedback === "unsupported" && (
          <p className="text-destructive">
            Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Bé hãy dùng Chrome nhé!
          </p>
        )}
        {feedback === "denied" && (
          <p className="text-destructive">
            Bé chưa cho phép dùng micro. Hãy cho phép micro rồi thử lại nhé!
          </p>
        )}
        {feedback === "mic-error" && (
          <p className="text-destructive">
            Không tìm thấy micro hoặc micro đang bận. Bé hãy kiểm tra lại nhé!
          </p>
        )}
      </div>

      {feedback === "ok" && lessonCompleted && (
        <div className="flex w-full flex-col items-center gap-2 rounded-2xl bg-grass/25 p-3">
          <p className="flex items-center gap-2 text-lg font-extrabold text-foreground">
            <PartyPopper className="size-6 text-primary" /> Bé đã hoàn thành bài {lesson.title}!
          </p>
          <Link
            to="/ban-do-hoc"
            search={{ chang: lesson.stage }}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 font-extrabold text-primary-foreground toy-shadow active:translate-y-1"
          >
            Chọn bài tiếp theo <ChevronRight className="size-5" />
          </Link>
        </div>
      )}
      {feedback === "ok" && !lessonCompleted && index + 1 < total && (
        <Link
          to="/"
          search={{ bai: lesson.id, tu: index + 1 }}
          resetScroll={false}
          className="inline-flex items-center gap-2 rounded-full bg-grass px-5 py-2 font-extrabold text-foreground toy-shadow active:translate-y-1"
        >
          Sang từ tiếp theo <ChevronRight className="size-5" />
        </Link>
      )}

      {showSimulation && (
        <button
          type="button"
          onClick={() => win(0)}
          className="inline-flex items-center gap-2 rounded-full border-2 border-sun bg-card px-4 py-2 text-base font-bold text-foreground transition-transform active:translate-y-1"
        >
          <Star className="size-5 fill-sun text-sun-foreground" />
          Mô phỏng nói đúng
        </button>
      )}

      {canClip && (
        <button
          type="button"
          onClick={sendToTeacher}
          disabled={sending || listening}
          className="inline-flex items-center gap-2 rounded-full border-2 border-secondary bg-card px-4 py-2 text-base font-bold text-foreground transition-transform active:translate-y-1 disabled:opacity-60"
        >
          <Send className="size-5 text-primary" />
          {sending ? "Đang ghi clip..." : "Gửi cô kiểm tra"}
        </button>
      )}
    </section>
  );
}
