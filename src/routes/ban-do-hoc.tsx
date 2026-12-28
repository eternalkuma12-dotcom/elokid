import { PROGRESS_CHANGED_EVENT } from "../lib/progress";
import { createFileRoute, Link, stripSearchParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, CheckCircle2, ChevronRight, LockKeyhole, Mic2, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Fox } from "../components/elokid/Fox";
import { IslandIllustration } from "../components/elokid/IslandIllustration";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { ALL_LESSONS, STAGES, type Stage } from "../lib/lessons";
import {
  EMPTY_LESSON_PROGRESS,
  isStageLocked,
  loadLessonProgress,
  MAX_LESSON_STARS,
  nextOpenLesson,
  summarizeLesson,
  summarizeStage,
  type LessonProgress,
} from "../lib/lesson-progress";

// chang = number of the stage whose lesson list is open; 0 means closed.
const mapSearchSchema = z.object({ chang: z.number().int().default(0).catch(0) });

export const Route = createFileRoute("/ban-do-hoc")({
  validateSearch: mapSearchSchema,
  search: { middlewares: [stripSearchParams({ chang: 0 })] },
  head: () => ({
    meta: [
      { title: "Bản đồ học | EloKid" },
      {
        name: "description",
        content: "Hành trình luyện phát âm tiếng Việt qua 3 hòn đảo vui nhộn dành cho bé.",
      },
      { property: "og:title", content: "Bản đồ học | EloKid" },
      {
        property: "og:description",
        content: "Khám phá nguyên âm, 6 thanh điệu và phụ âm dễ nhầm cùng EloKid.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearningMapPage,
});

const LOCKED_MESSAGE = "Hoàn thành Chặng 2 để mở khóa nhé!";

const statusStyles = {
  done: {
    label: "Đã hoàn thành",
    icon: CheckCircle2,
    card: "border-grass",
    badge: "bg-grass text-foreground",
    bar: "bg-grass",
  },
  open: {
    label: "Đang học",
    icon: Sparkles,
    card: "border-sun",
    badge: "bg-sun text-sun-foreground",
    bar: "bg-primary",
  },
  locked: {
    label: "Bị khóa",
    icon: LockKeyhole,
    card: "border-border",
    badge: "bg-muted text-muted-foreground",
    bar: "bg-muted",
  },
};

const stageOffset: Record<Stage["number"], string> = { 1: "md:mt-12", 2: "", 3: "md:mt-16" };

function StarRow({
  earned,
  max,
  className = "size-4",
}: {
  earned: number;
  max: number;
  className?: string;
}) {
  return (
    <span className="flex" role="img" aria-label={`${earned} trên ${max} sao`}>
      {Array.from({ length: max }, (_, star) => (
        <Star
          key={star}
          className={`${className} ${star < earned ? "fill-sun text-sun-foreground" : "text-muted-foreground/40"}`}
        />
      ))}
    </span>
  );
}

function LearningMapPage() {
  const { chang } = Route.useSearch();
  const navigate = Route.useNavigate();
  // Saved lesson progress loads after hydration so server and client markup match.
  const [progress, setProgress] = useState<LessonProgress>(EMPTY_LESSON_PROGRESS);
  // Lets a teacher or judge open stage 3 for a demo without completing stage 2.
  const [previewStage3, setPreviewStage3] = useState(false);

  useEffect(() => {
    const sync = () => setProgress(loadLessonProgress());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(PROGRESS_CHANGED_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROGRESS_CHANGED_EVENT, sync);
    };
  }, []);

  const stageSummaries = STAGES.map((stage) => summarizeStage(stage, progress));
  const completedStages = stageSummaries.filter((summary) => summary.completed).length;
  const completedLessons = stageSummaries.reduce(
    (sum, summary) => sum + summary.completedLessons,
    0,
  );
  const journeyPercent = Math.round((completedLessons / ALL_LESSONS.length) * 100);
  const stageUnlocked = (number: Stage["number"]) =>
    !isStageLocked(number, progress) || (number === 3 && previewStage3);
  const openStage = STAGES.find(
    (stage) => stage.number === chang && stage.lessons.length > 0 && stageUnlocked(stage.number),
  );
  const upNext = nextOpenLesson(progress);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <div className="mb-6 text-center">
        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-sun px-4 py-1.5 text-sm font-extrabold text-sun-foreground">
          <Sparkles className="size-4" /> Hành trình của bé
        </p>
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl">Bản đồ học</h1>
        <p className="mx-auto mt-2 max-w-xl text-lg font-semibold text-muted-foreground">
          Chạm vào một hòn đảo để chọn bài, luyện từng âm và thu thập thật nhiều ngôi sao!
        </p>
      </div>

      <section
        className="relative overflow-hidden rounded-[2rem] border-4 border-secondary bg-sky/55 p-4 toy-shadow sm:p-7"
        aria-label="Lộ trình ba chặng luyện tập"
      >
        <div className="absolute -right-8 -top-8 size-28 rounded-full bg-sun/70" aria-hidden />
        <div className="relative mb-7 flex flex-col gap-3 rounded-2xl bg-card/90 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold">Hành trình phát âm</h2>
            <p className="font-semibold text-muted-foreground">
              Bé đã hoàn thành {completedStages} trong 3 chặng · {completedLessons}/
              {ALL_LESSONS.length} bài học
            </p>
          </div>
          <div className="flex items-center gap-3 sm:w-72">
            <div
              className="h-4 flex-1 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Tiến độ toàn bộ hành trình"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={journeyPercent}
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${journeyPercent}%` }}
              />
            </div>
            <span className="text-lg font-extrabold text-primary">{journeyPercent}%</span>
          </div>
        </div>

        <div className="relative grid gap-6 md:grid-cols-3 md:gap-5">
          <div
            className="absolute left-[14%] right-[14%] top-[46%] hidden border-t-4 border-dashed border-card md:block"
            aria-hidden
          />
          {STAGES.map((stage, stageIndex) => {
            const summary = stageSummaries[stageIndex];
            if (!summary) return null;
            const locked = !stageUnlocked(stage.number);
            const comingSoon = stage.lessons.length === 0;
            const style =
              statusStyles[locked || comingSoon ? "locked" : summary.completed ? "done" : "open"];
            const StatusIcon = style.icon;
            const cardClass = `relative z-10 flex flex-col rounded-3xl border-4 ${style.card} bg-card p-3 text-left toy-shadow transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring active:translate-y-0.5 ${stageOffset[stage.number]}`;
            const body = (
              <>
                <IslandIllustration stage={stage.number} locked={locked || comingSoon} />
                <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
                      Chặng {stage.number}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${style.badge}`}
                    >
                      <StatusIcon className="size-3.5" />{" "}
                      {locked ? style.label : comingSoon ? "Sắp ra mắt" : style.label}
                    </span>
                  </div>
                  <h3 className="min-h-16 text-2xl font-extrabold leading-tight text-foreground">
                    {stage.title}
                  </h3>
                  <div className="my-4 flex flex-wrap gap-1.5">
                    {stage.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-lg bg-secondary px-2 py-1 text-xs font-extrabold text-secondary-foreground"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto">
                    <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold text-muted-foreground">
                      <span>
                        {comingSoon
                          ? "Hoàn thành chặng 2 để mở"
                          : `${summary.completedLessons}/${summary.totalLessons} bài học`}
                      </span>
                      {!comingSoon && (
                        <span className="inline-flex items-center gap-1 font-extrabold text-foreground">
                          <Star className="size-4 fill-sun text-sun-foreground" aria-hidden />{" "}
                          {summary.stars}/{summary.maxStars}
                        </span>
                      )}
                    </div>
                    <div
                      className="h-3 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-label={`Tiến độ chặng ${stage.number}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={summary.percent}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                        style={{ width: `${summary.percent}%` }}
                      />
                    </div>
                    {!comingSoon && (
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-extrabold text-primary">
                        Chọn bài học <ChevronRight className="size-4" />
                      </span>
                    )}
                  </div>
                </div>
              </>
            );

            if (locked || comingSoon) {
              return (
                <button
                  key={stage.number}
                  type="button"
                  onClick={() =>
                    toast(locked ? LOCKED_MESSAGE : "Chặng 3 sắp ra mắt, bé chờ thêm chút nhé!", {
                      icon: "🔒",
                      id: "stage-locked",
                    })
                  }
                  aria-label={`Chặng ${stage.number}: ${stage.title} (đang khóa)`}
                  className={cardClass}
                >
                  {body}
                </button>
              );
            }
            return (
              <Link
                key={stage.number}
                to="/ban-do-hoc"
                search={{ chang: stage.number }}
                resetScroll={false}
                aria-label={`Mở Chặng ${stage.number}: ${stage.title}`}
                className={cardClass}
              >
                {body}
              </Link>
            );
          })}
        </div>
      </section>

      {isStageLocked(3, progress) && !previewStage3 && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setPreviewStage3(true);
              void navigate({ to: ".", search: { chang: 3 }, resetScroll: false });
            }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-primary bg-card px-5 py-2 text-sm font-extrabold text-primary transition-transform active:translate-y-0.5"
          >
            <Sparkles className="size-4" /> Mở thử Chặng 3 (Bản thử nghiệm)
          </button>
        </div>
      )}

      <section className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-4 border-sun bg-card p-5 toy-shadow sm:flex-row sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="hidden w-24 shrink-0 sm:block">
            <Fox mouth={0.65} className="animate-bob" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-foreground">
              {upNext ? `Bài “${upNext.title}” đang chờ bé!` : "Bé đã hoàn thành tất cả bài học!"}
            </p>
            <p className="font-semibold text-muted-foreground">
              {upNext
                ? `Luyện các từ ${upNext.words.map((word) => word.text).join(", ")} cùng chú cáo nhé.`
                : "Bé có thể luyện lại bất kỳ bài nào để nói thật chuẩn."}
            </p>
          </div>
        </div>
        <Link
          to="/"
          search={upNext ? { bai: upNext.id, tu: summarizeLesson(upNext, progress).nextIndex } : {}}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-6 py-3 text-lg font-extrabold text-primary-foreground toy-shadow transition-transform active:translate-y-1"
        >
          <Mic2 className="size-6" /> Luyện ngay
        </Link>
      </section>

      <p className="mt-5 flex items-center justify-center gap-2 text-center text-sm font-semibold text-muted-foreground">
        <Check className="size-4" /> Nói đúng tất cả các từ trong một bài để hoàn thành bài đó và
        nhận 3 sao.
      </p>

      <Dialog
        open={openStage !== undefined}
        onOpenChange={(open) => {
          if (!open) void navigate({ to: ".", search: { chang: 0 }, resetScroll: false });
        }}
      >
        {openStage && (
          <DialogContent className="max-h-[88vh] w-[calc(100%-1.5rem)] max-w-3xl gap-4 overflow-y-auto rounded-3xl border-4 border-sun bg-card p-4 sm:rounded-3xl sm:p-6">
            <DialogHeader className="pr-8">
              <DialogTitle className="text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                Chặng {openStage.number}: {openStage.title}
              </DialogTitle>
              <DialogDescription className="text-base font-semibold text-muted-foreground">
                Chọn một bài để luyện nói cùng chú cáo. Nói đúng hết các từ để nhận 3 sao!
              </DialogDescription>
            </DialogHeader>
            <ul
              className="grid gap-3 sm:grid-cols-2"
              aria-label={`Các bài học của chặng ${openStage.number}`}
            >
              {openStage.lessons.map((lesson) => {
                const summary = summarizeLesson(lesson, progress);
                return (
                  <li key={lesson.id}>
                    <Link
                      to="/"
                      search={{ bai: lesson.id, tu: summary.nextIndex }}
                      className={`grid h-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border-4 p-3 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${summary.completed ? "border-grass bg-grass/15" : "border-secondary bg-secondary/40"}`}
                    >
                      <span
                        className="grid size-16 place-items-center rounded-2xl border-4 border-card bg-sun text-4xl font-extrabold text-sun-foreground"
                        aria-hidden
                      >
                        {lesson.symbol}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-lg font-extrabold text-foreground">
                            {lesson.title}
                          </span>
                          <StarRow
                            earned={summary.stars}
                            max={MAX_LESSON_STARS}
                            className="size-5"
                          />
                        </span>
                        <span className="block truncate text-xl" aria-hidden>
                          {lesson.words.map((word) => word.emoji).join(" ")}
                        </span>
                        <span className="flex items-center justify-between gap-2 text-sm font-bold text-muted-foreground">
                          <span>{lesson.words.map((word) => word.text).join(" · ")}</span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold ${summary.completed ? "bg-grass text-foreground" : "bg-card text-muted-foreground"}`}
                          >
                            {summary.completed && <CheckCircle2 className="size-3.5" />}
                            {summary.completed
                              ? "Hoàn thành"
                              : `${summary.done}/${summary.total} từ`}
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}
