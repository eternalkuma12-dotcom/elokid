import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CircleCheck,
  Clock3,
  Film,
  Flame,
  GraduationCap,
  Info,
  Lightbulb,
  ListChecks,
  MessageCircleMore,
  RotateCcw,
  ShieldCheck,
  Target,
  Trash2,
  TrendingUp,
  UserRound,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  createEmptyProgress,
  createSampleProgress,
  clearProgress,
  loadProgress,
  PROGRESS_STORAGE_KEY,
  PROGRESS_CHANGED_EVENT,
  type DayProgress,
} from "../lib/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { Switch } from "../components/ui/switch";
import { CONSENT_CHANGED_EVENT, loadConsent, setSaveClips, type Consent } from "../lib/consent";
import {
  clearSnippets,
  latestReviewedSnippet,
  loadSnippets,
  SNIPPETS_CHANGED_EVENT,
  type SnippetMeta,
} from "../lib/snippets";
import { hackById } from "../lib/therapy-hacks";

export const Route = createFileRoute("/bao-cao-tien-do")({
  head: () => ({
    meta: [
      { title: "Báo cáo tiến độ | EloKid" },
      {
        name: "description",
        content: "Theo dõi điểm phát âm 7 ngày và độ chuẩn xác 6 thanh điệu tiếng Việt của bé.",
      },
      { property: "og:title", content: "Báo cáo tiến độ | EloKid" },
      {
        property: "og:description",
        content: "Báo cáo trực quan dành cho phụ huynh và chuyên gia đồng hành cùng bé.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressReportPage,
});

function ProgressReportPage() {
  // The fixed first render keeps server and client markup identical; real local data loads after hydration.
  const [progress, setProgress] = useState(() => createEmptyProgress(new Date(2026, 10, 29, 12)));

  const [showSample, setShowSample] = useState(false);
  const [sample, setSample] = useState(() => createSampleProgress(new Date(2026, 10, 29, 12)));
  const [resetOpen, setResetOpen] = useState(false);
  const [clearClipsOpen, setClearClipsOpen] = useState(false);
  // Consent and clips load after hydration so server and client markup match.
  const [consent, setConsent] = useState<Consent>({
    version: 1,
    media: false,
    saveClips: false,
    decidedAt: null,
  });
  const [snippets, setSnippets] = useState<SnippetMeta[]>([]);

  useEffect(() => {
    const syncProgress = () => setProgress(loadProgress());
    syncProgress();
    const onStorage = (event: StorageEvent) => {
      if (event.key === PROGRESS_STORAGE_KEY || event.key === null) syncProgress();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(PROGRESS_CHANGED_EVENT, syncProgress);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(PROGRESS_CHANGED_EVENT, syncProgress);
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      setConsent(loadConsent());
      setSnippets(loadSnippets());
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    window.addEventListener(SNIPPETS_CHANGED_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
      window.removeEventListener(SNIPPETS_CHANGED_EVENT, sync);
    };
  }, []);

  const confirmReset = () => {
    setProgress(clearProgress());
    setShowSample(false);
    setResetOpen(false);
  };

  const confirmClearClips = () => {
    void clearSnippets();
    setClearClipsOpen(false);
    toast("Đã xóa toàn bộ clip đã lưu.", { icon: "🗑️", id: "clips-cleared" });
  };

  const teacherReview = latestReviewedSnippet(snippets);
  const displayed = showSample ? sample : progress;
  const weekScores = displayed.weekScores;
  const tones = displayed.tones;
  const firstDay = weekScores[0];
  const today = weekScores.at(-1);
  const average = displayed.average;
  const improvement = (today?.score ?? 0) - (firstDay?.score ?? 0);
  const practicedTones = tones.filter((tone) => tone.attempts > 0);
  const strongest = practicedTones.slice().sort((a, b) => b.accuracy - a.accuracy)[0];
  const weakest = practicedTones.slice().sort((a, b) => a.accuracy - b.accuracy)[0];
  const emptyAdvice = "Hãy luyện tập vài từ để hệ thống đưa ra gợi ý phù hợp cho bé nhé!";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-extrabold text-secondary-foreground">
            <UserRound className="size-4" /> Dành cho phụ huynh & chuyên gia
          </p>
          <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl">Báo cáo tiến độ</h1>
          <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-muted-foreground">
            <CalendarDays className="size-5" /> 7 ngày gần nhất: {firstDay?.date.slice(0, 5)} –{" "}
            {today?.date}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-sun bg-card px-4 py-2 text-sm font-bold text-muted-foreground">
            <Info className="size-4 text-primary" />{" "}
            {showSample ? "Đang xem dữ liệu mẫu" : "Tiến độ đã lưu trên trình duyệt"}
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-secondary bg-card px-3 py-2 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
          >
            <RotateCcw className="size-4" /> Xóa tiến độ
          </button>
          <button
            type="button"
            aria-pressed={showSample}
            onClick={() => {
              setSample(createSampleProgress(new Date()));
              setShowSample((value) => !value);
            }}
            className="rounded-2xl border-2 border-sun bg-card px-3 py-2 text-sm font-bold text-foreground"
          >
            {showSample ? "Xem tiến độ thật" : "Xem dữ liệu mẫu"}
          </button>
        </div>
      </div>

      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Tóm tắt tiến độ">
        <div className="flex items-center gap-4 rounded-3xl border-4 border-sun bg-card p-5 toy-shadow">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-sun text-sun-foreground">
            <TrendingUp className="size-7" />
          </span>
          <div>
            <p className="font-bold text-muted-foreground">Điểm trung bình</p>
            <p className="text-3xl font-extrabold text-foreground">
              {average}
              <span className="text-lg text-muted-foreground">/100</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-3xl border-4 border-secondary bg-card p-5 toy-shadow">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
            <Clock3 className="size-7" />
          </span>
          <div>
            <p className="font-bold text-muted-foreground">Thời gian luyện</p>
            <p className="text-3xl font-extrabold text-foreground">
              {Math.round((displayed.totalSeconds / 60) * 10) / 10}{" "}
              <span className="text-lg text-muted-foreground">phút</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-3xl border-4 border-primary/30 bg-card p-5 toy-shadow">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Flame className="size-7" />
          </span>
          <div>
            <p className="font-bold text-muted-foreground">Chuỗi luyện tập</p>
            <p className="text-3xl font-extrabold text-foreground">
              {displayed.streak} <span className="text-lg text-muted-foreground">ngày</span>
            </p>
          </div>
        </div>
      </section>

      <p className="mb-4 font-semibold text-muted-foreground">
        Tổng lượt luyện: {displayed.totalAttempts} · Điểm và độ chuẩn xác là tỷ lệ lượt nhận diện
        đúng, không phải đánh giá chuyên môn. Lượt mô phỏng được tính là đúng; không cộng thời gian
        giả.
      </p>
      <div className="grid gap-6 lg:grid-cols-5">
        <section
          className="rounded-3xl border-4 border-secondary bg-card p-4 toy-shadow sm:p-6 lg:col-span-3"
          aria-labelledby="weekly-chart-title"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2
                id="weekly-chart-title"
                className="flex items-center gap-2 text-2xl font-extrabold"
              >
                <BarChart3 className="size-6 text-primary" /> Điểm phát âm
              </h2>
              <p className="mt-1 font-semibold text-muted-foreground">
                Điểm tổng hợp mỗi ngày, thang điểm 100
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <span className="rounded-full bg-grass/30 px-3 py-1 text-sm font-extrabold text-foreground">
                {improvement >= 0 ? "+" : ""}
                {improvement} điểm
              </span>
              <span className="rounded-full bg-secondary px-3 py-1 text-sm font-extrabold text-secondary-foreground">
                Hôm nay: {today?.practices ?? 0} lượt luyện tập
              </span>
            </div>
          </div>
          <div
            className="h-80 w-full"
            aria-label="Biểu đồ cột điểm phát âm 7 ngày, cột cuối là hôm nay"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekScores} margin={{ top: 24, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="5 5" />
                <XAxis
                  dataKey="day"
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontWeight: 700, fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.55 }}
                  contentStyle={{
                    background: "var(--card)",
                    border: "2px solid var(--border)",
                    borderRadius: "16px",
                    color: "var(--foreground)",
                    fontWeight: 700,
                  }}
                  labelFormatter={(_, payload) => payload[0]?.payload.date ?? ""}
                  formatter={(value, _name, item) => [
                    `${value} điểm • ${(item.payload as DayProgress).practices} lượt luyện tập`,
                    "Phát âm",
                  ]}
                />
                <Bar dataKey="score" radius={[10, 10, 4, 4]} maxBarSize={48}>
                  {weekScores.map((entry, index) => (
                    <Cell
                      key={entry.dateKey}
                      fill={index === weekScores.length - 1 ? "var(--primary)" : "var(--water)"}
                    />
                  ))}
                  <LabelList
                    dataKey="score"
                    position="top"
                    fill="var(--foreground)"
                    fontSize={12}
                    fontWeight={800}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          className="rounded-3xl border-4 border-sun bg-card p-5 toy-shadow sm:p-6 lg:col-span-2"
          aria-labelledby="tone-accuracy-title"
        >
          <h2 id="tone-accuracy-title" className="text-2xl font-extrabold">
            Độ chuẩn xác thanh điệu
          </h2>
          <p className="mb-5 mt-1 font-semibold text-muted-foreground">
            Tỷ lệ nhận diện đúng theo từng thanh
          </p>
          <div className="space-y-4">
            {tones.map((tone) => (
              <div key={tone.name} className="grid grid-cols-[42px_1fr_46px] items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-2xl font-extrabold text-primary">
                  {tone.example}
                </span>
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-extrabold text-foreground">{tone.name}</span>
                    {tone.accuracy >= 85 && (
                      <CircleCheck className="size-4 text-grass" aria-label="Phát âm tốt" />
                    )}
                  </div>
                  <div
                    className="h-3 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label={`Độ chuẩn xác thanh ${tone.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={tone.accuracy}
                  >
                    <div
                      className={`h-full rounded-full ${tone.accuracy >= 85 ? "bg-grass" : tone.accuracy >= 75 ? "bg-water" : "bg-sun"}`}
                      style={{ width: `${tone.accuracy}%` }}
                    />
                  </div>
                </div>
                <span className="text-right text-lg font-extrabold text-foreground">
                  {tone.accuracy}%
                </span>
              </div>
            ))}
          </div>
          <p className="mt-5 rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">
            {weakest
              ? `Thanh ${weakest.name}: ${weakest.accuracy}% qua ${weakest.attempts} lượt. Hãy tiếp tục luyện các thanh chưa thử nhé!`
              : "Chưa có lượt luyện thanh điệu nào được ghi nhận."}
          </p>
        </section>
      </div>

      <section
        className="mt-6 rounded-3xl border-4 border-secondary bg-card p-5 toy-shadow sm:p-6"
        aria-labelledby="practice-log-title"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="practice-log-title" className="flex items-center gap-2 text-2xl font-extrabold">
            <ListChecks className="size-7 text-primary" /> Nhật ký luyện tập hôm nay
          </h2>
          <span className="rounded-full bg-accent px-3 py-1 text-sm font-extrabold text-accent-foreground">
            {displayed.todayLog.length} từ đọc đúng
          </span>
        </div>
        {displayed.todayLog.length === 0 ? (
          <p className="rounded-2xl bg-muted p-4 font-semibold text-muted-foreground">
            Chưa có từ nào được ghi nhận hôm nay. Bé hãy sang 'Luyện nói AI' để bắt đầu luyện từ đầu
            tiên nhé!
          </p>
        ) : (
          <ul
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Các từ bé đã đọc đúng hôm nay"
          >
            {displayed.todayLog.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/60 p-4"
              >
                <div>
                  <p className="text-2xl font-extrabold text-primary">{entry.word}</p>
                  <p className="font-bold text-secondary-foreground">Thanh {entry.tone}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-sm font-bold text-muted-foreground">
                  <Clock3 className="size-4" /> {entry.time}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        className="mt-6 overflow-hidden rounded-3xl border-4 border-primary/30 bg-card toy-shadow"
        aria-labelledby="expert-advice-title"
      >
        <div className="flex flex-col gap-2 border-b-2 border-secondary bg-secondary/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <h2 id="expert-advice-title" className="flex items-center gap-2 text-2xl font-extrabold">
            <MessageCircleMore className="size-7 text-primary" /> Nhận xét & gợi ý từ chuyên gia
          </h2>
          <span className="self-start rounded-full bg-card px-3 py-1 text-xs font-extrabold text-muted-foreground">
            {teacherReview ? "Có nhận xét mới từ giáo viên" : "Gợi ý từ kết quả luyện tập"}
          </span>
        </div>
        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-3">
          <article className="rounded-2xl bg-grass/20 p-4">
            <CircleCheck className="mb-3 size-7 text-grass" />
            <h3 className="mb-2 text-lg font-extrabold">Điểm mạnh</h3>
            <p className="font-semibold leading-relaxed text-muted-foreground">
              {strongest
                ? `Thanh ${strongest.name} đạt ${strongest.accuracy}% nhận diện đúng trong ${strongest.attempts} lượt luyện.`
                : emptyAdvice}
            </p>
          </article>
          <article className="rounded-2xl bg-sun/25 p-4">
            <Target className="mb-3 size-7 text-primary" />
            <h3 className="mb-2 text-lg font-extrabold">Cần tập trung</h3>
            <p className="font-semibold leading-relaxed text-muted-foreground">
              {weakest
                ? `Tiếp tục luyện thanh ${weakest.name} (${weakest.accuracy}%). Nghe mẫu rồi thử lại từng từ nhé!`
                : emptyAdvice}
            </p>
          </article>
          <article className="rounded-2xl bg-secondary/60 p-4">
            {teacherReview && teacherReview.review ? (
              <>
                <GraduationCap className="mb-3 size-7 text-primary" />
                <h3 className="mb-2 text-lg font-extrabold">Nhận xét từ giáo viên</h3>
                <p className="font-semibold leading-relaxed text-foreground">
                  Bài “{teacherReview.word}”: {teacherReview.review.level}.
                </p>
                {teacherReview.review.note && (
                  <p className="mt-1 font-semibold leading-relaxed text-muted-foreground">
                    {teacherReview.review.note}
                  </p>
                )}
                {teacherReview.review.hackIds.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {teacherReview.review.hackIds.map((id) => {
                      const hack = hackById(id);
                      return hack ? (
                        <li
                          key={id}
                          className="flex items-start gap-1.5 text-sm font-semibold text-foreground"
                        >
                          <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" /> {hack.title}
                        </li>
                      ) : null;
                    })}
                  </ul>
                )}
              </>
            ) : (
              <>
                <Lightbulb className="mb-3 size-7 text-primary" />
                <h3 className="mb-2 text-lg font-extrabold">Gợi ý buổi tập</h3>
                <p className="font-semibold leading-relaxed text-muted-foreground">
                  {displayed.hasRealData
                    ? `Bé đã luyện ${displayed.totalAttempts} lượt. Chọn một bài chưa hoàn thành trên Bản đồ học để tiếp tục nhé!`
                    : emptyAdvice}
                </p>
              </>
            )}
          </article>
        </div>
      </section>

      <section
        className="mt-6 rounded-3xl border-4 border-sun bg-card p-5 toy-shadow sm:p-6"
        aria-labelledby="privacy-title"
      >
        <h2 id="privacy-title" className="flex items-center gap-2 text-2xl font-extrabold">
          <ShieldCheck className="size-7 text-primary" /> Quyền riêng tư & Clip ngắn
        </h2>
        <p className="mb-4 mt-1 font-semibold text-muted-foreground">
          Nhận diện khuôn mặt và khẩu hình chạy trực tiếp trên máy của bé. Đoạn clip ngắn chỉ được
          lưu khi bố mẹ cho phép và có thể xóa bất cứ lúc nào.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 rounded-2xl bg-secondary/50 px-4 py-3">
            <Switch
              checked={consent.saveClips}
              onCheckedChange={(value) => setConsent(setSaveClips(value))}
              aria-label="Cho phép lưu đoạn clip ngắn gửi giáo viên"
            />
            <span className="font-bold text-foreground">
              Cho phép lưu đoạn clip ngắn gửi giáo viên
            </span>
          </label>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-bold text-muted-foreground">
              <Film className="size-4" /> {snippets.length} clip đã lưu
            </span>
            <button
              type="button"
              onClick={() => setClearClipsOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-secondary bg-card px-3 py-2 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
            >
              <Trash2 className="size-4" /> Xóa toàn bộ clip
            </button>
          </div>
        </div>
      </section>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent className="rounded-3xl border-4 border-sun bg-card toy-shadow sm:rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-extrabold text-foreground">
              Xóa toàn bộ tiến độ?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-semibold text-muted-foreground">
              Toàn bộ tiến độ luyện tập và sao bài học của bé sẽ bị xóa và không khôi phục được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full font-extrabold">Giữ lại</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReset} className="rounded-full font-extrabold">
              Xóa tiến độ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={clearClipsOpen} onOpenChange={setClearClipsOpen}>
        <AlertDialogContent className="rounded-3xl border-4 border-sun bg-card toy-shadow sm:rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-extrabold text-foreground">
              Xóa toàn bộ clip đã lưu?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-semibold text-muted-foreground">
              Mọi đoạn clip ngắn đã lưu trên máy sẽ bị xóa. Bố mẹ có thể bật lại việc lưu clip bất
              cứ lúc nào.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full font-extrabold">Giữ lại</AlertDialogCancel>
            <AlertDialogAction onClick={confirmClearClips} className="rounded-full font-extrabold">
              Xóa clip
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
