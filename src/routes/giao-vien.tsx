import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Clapperboard,
  Filter,
  GraduationCap,
  Info,
  Lightbulb,
  Send,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "../components/ui/textarea";
import {
  addSnippet,
  filterSnippets,
  getBlob,
  loadSnippets,
  sampleSnippets,
  saveReview,
  SNIPPETS_CHANGED_EVENT,
  SOURCE_LABEL,
  TEACHER_LEVELS,
  type SnippetFilter,
  type SnippetMeta,
  type TeacherLevel,
} from "../lib/snippets";
import { findLesson } from "../lib/lessons";
import { getRecommendedHacks, hackById } from "../lib/therapy-hacks";

export const Route = createFileRoute("/giao-vien")({
  head: () => ({
    meta: [
      { title: "Cổng giáo viên | EloKid" },
      {
        name: "description",
        content:
          "Giáo viên xem clip luyện nói của bé, nhận xét và gửi mẹo thực hành 15 giây tại nhà.",
      },
      { property: "og:title", content: "Cổng giáo viên | EloKid" },
      {
        property: "og:description",
        content: "Nhận xét bài luyện nói và gửi mẹo thực hành tại nhà cho phụ huynh.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TeacherPortalPage,
});

const SEEDED_KEY = "elokid.snippets.seeded.v1";

const FILTER_LABELS: Record<SnippetFilter, string> = {
  all: "Tất cả",
  pending: "Chờ nhận xét",
  reviewed: "Đã phản hồi",
};

const LEVEL_STYLES: Record<TeacherLevel, string> = {
  "Cần luyện thêm": "border-sun bg-sun/20",
  Đạt: "border-water bg-water/20",
  Tốt: "border-grass bg-grass/20",
};

function primaryFilterNote(snippet: SnippetMeta): string {
  const lesson = findLesson(snippet.lessonId);
  const topic = lesson?.title ?? snippet.word;
  return `Khẩu hình từ “${snippet.word}” (${topic}), thanh ${snippet.tone}. Nên nghe kỹ để nhận xét chính xác.`;
}

function ClipPreview({ snippet }: { snippet: SnippetMeta }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let revoked = false;
    let objectUrl: string | null = null;
    void getBlob(snippet.id).then((blob) => {
      if (revoked || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [snippet.id]);

  if (url && snippet.kind === "video") {
    return (
      <video
        src={url}
        controls
        playsInline
        className="aspect-[4/3] w-full rounded-2xl bg-muted object-cover"
      />
    );
  }
  if (url && snippet.kind === "audio") {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl bg-secondary/50 p-3">
        <Volume2 className="size-10 text-primary" />
        <audio src={url} controls className="w-full" />
      </div>
    );
  }
  // Demo clips have no real media: show a friendly framed placeholder.
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border-4 border-dashed border-secondary bg-secondary/30 p-4 text-center">
      {snippet.kind === "video" ? (
        <Clapperboard className="size-10 text-primary" />
      ) : (
        <Volume2 className="size-10 text-primary" />
      )}
      <p className="text-sm font-bold text-muted-foreground">
        Nội dung minh họa — bé “{snippet.word}”
      </p>
    </div>
  );
}

function ReviewForm({ snippet, onDone }: { snippet: SnippetMeta; onDone: () => void }) {
  const [level, setLevel] = useState<TeacherLevel>("Đạt");
  const [note, setNote] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const recommended = useMemo(
    () =>
      getRecommendedHacks({ word: snippet.word, tone: snippet.tone, lessonId: snippet.lessonId }),
    [snippet],
  );

  const toggle = (id: string) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  const submit = () => {
    const fullNote = custom.trim()
      ? `${note.trim()}${note.trim() ? " " : ""}Mẹo riêng: ${custom.trim()}`
      : note.trim();
    saveReview(snippet.id, { level, note: fullNote, hackIds: picked });
    toast("Đã gửi nhận xét cho phụ huynh!", { icon: "✅", id: "review-saved" });
    onDone();
  };

  return (
    <div className="mt-3 space-y-3 rounded-2xl bg-secondary/30 p-3">
      <div>
        <p className="mb-1.5 text-sm font-extrabold text-foreground">Mức đánh giá</p>
        <div className="grid grid-cols-3 gap-2">
          {TEACHER_LEVELS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={level === item}
              onClick={() => setLevel(item)}
              className={`rounded-xl border-4 px-2 py-2 text-sm font-extrabold text-foreground transition-transform active:translate-y-0.5 ${level === item ? LEVEL_STYLES[item] : "border-transparent bg-card"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-extrabold text-foreground"
          htmlFor={`note-${snippet.id}`}
        >
          Nhận xét cho bé
        </label>
        <Textarea
          id={`note-${snippet.id}`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Ví dụ: Bé nói rõ hơn rồi, chú ý chu môi khi phát âm nhé!"
          className="min-h-20 rounded-xl border-2 border-secondary bg-card"
        />
      </div>

      <div>
        <p className="mb-1.5 flex items-center gap-1.5 text-sm font-extrabold text-foreground">
          <Lightbulb className="size-4 text-primary" /> Mẹo 15 giây tại nhà{" "}
          <span className="font-bold text-muted-foreground">(gợi ý lên đầu)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {recommended.map((hack) => (
            <button
              key={hack.id}
              type="button"
              aria-pressed={picked.includes(hack.id)}
              onClick={() => toggle(hack.id)}
              className={`rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-transform active:translate-y-0.5 ${picked.includes(hack.id) ? "border-primary bg-primary/15 text-foreground" : "border-secondary bg-card text-muted-foreground"}`}
            >
              {hack.title}
            </button>
          ))}
        </div>
        <input
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          placeholder="Hoặc tự nhập mẹo riêng cho phụ huynh…"
          className="mt-2 w-full rounded-xl border-2 border-secondary bg-card px-3 py-2 text-sm font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <button
        type="button"
        onClick={submit}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-base font-extrabold text-primary-foreground toy-shadow active:translate-y-1"
      >
        <Send className="size-5" /> Gửi nhận xét cho phụ huynh
      </button>
    </div>
  );
}

function TeacherPortalPage() {
  const [snippets, setSnippets] = useState<SnippetMeta[]>([]);
  const [filter, setFilter] = useState<SnippetFilter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const seeded = useRef(false);

  useEffect(() => {
    const sync = () => setSnippets(loadSnippets());
    // Seed demo clips once so the portal is never empty for a demo.
    if (!seeded.current) {
      seeded.current = true;
      const existing = loadSnippets();
      if (existing.length === 0 && window.localStorage.getItem(SEEDED_KEY) !== "1") {
        for (const clip of sampleSnippets()) addSnippet(clip);
        try {
          window.localStorage.setItem(SEEDED_KEY, "1");
        } catch {
          /* ignore */
        }
      }
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(SNIPPETS_CHANGED_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(SNIPPETS_CHANGED_EVENT, sync);
    };
  }, []);

  const shown = filterSnippets(snippets, filter);
  const pendingCount = snippets.filter((snippet) => snippet.status === "pending").length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <div className="mb-6 text-center">
        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-sun px-4 py-1.5 text-sm font-extrabold text-sun-foreground">
          <GraduationCap className="size-4" /> Cổng giáo viên
        </p>
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl">
          Nhận xét bài luyện nói
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-lg font-semibold text-muted-foreground">
          Xem lại clip bé gửi, nhận xét và chọn mẹo thực hành 15 giây để phụ huynh cùng bé luyện tại
          nhà.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-3xl border-4 border-secondary bg-card p-3 toy-shadow">
        <span className="inline-flex items-center gap-1.5 font-extrabold text-muted-foreground">
          <Filter className="size-4" /> Lọc:
        </span>
        {(Object.keys(FILTER_LABELS) as SnippetFilter[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-extrabold transition-transform active:translate-y-0.5 ${filter === key ? "border-primary bg-primary/15 text-foreground" : "border-secondary bg-card text-muted-foreground"}`}
          >
            {FILTER_LABELS[key]}
            {key === "pending" && pendingCount > 0 ? ` (${pendingCount})` : ""}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-3xl border-4 border-secondary bg-card p-6 text-center font-semibold text-muted-foreground toy-shadow">
          Chưa có clip nào ở mục này. Khi bé bật tính năng gửi clip, bài luyện sẽ xuất hiện ở đây.
        </p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {shown.map((snippet) => {
            const open = openId === snippet.id;
            return (
              <li
                key={snippet.id}
                className="flex flex-col rounded-3xl border-4 border-sun bg-card p-4 toy-shadow"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-2xl font-extrabold text-primary">{snippet.word}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${snippet.status === "reviewed" ? "bg-grass text-foreground" : "bg-accent text-accent-foreground"}`}
                  >
                    {snippet.status === "reviewed" ? (
                      <>
                        <BadgeCheck className="size-3.5" /> Đã phản hồi
                      </>
                    ) : (
                      "Chờ nhận xét"
                    )}
                  </span>
                </div>

                <ClipPreview snippet={snippet} />

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">
                    Thanh {snippet.tone}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    {Math.round(snippet.durationMs / 1000)} giây
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    {SOURCE_LABEL[snippet.source]}
                  </span>
                </div>

                <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-muted p-2 text-sm font-semibold text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>
                    <span className="font-extrabold text-foreground">
                      Bộ lọc sơ cấp (tham khảo):{" "}
                    </span>
                    {primaryFilterNote(snippet)}
                  </span>
                </p>

                {snippet.review ? (
                  <div className="mt-3 rounded-2xl bg-grass/15 p-3">
                    <p className="text-sm font-extrabold text-foreground">
                      Nhận xét: {snippet.review.level}
                    </p>
                    {snippet.review.note && (
                      <p className="mt-1 text-sm font-semibold text-muted-foreground">
                        {snippet.review.note}
                      </p>
                    )}
                    {snippet.review.hackIds.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {snippet.review.hackIds.map((id) => {
                          const hack = hackById(id);
                          return hack ? (
                            <li
                              key={id}
                              className="flex items-start gap-1.5 text-sm font-semibold text-foreground"
                            >
                              <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />{" "}
                              {hack.title}
                            </li>
                          ) : null;
                        })}
                      </ul>
                    )}
                  </div>
                ) : open ? (
                  <ReviewForm snippet={snippet} onDone={() => setOpenId(null)} />
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpenId(snippet.id)}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-2 font-extrabold text-secondary-foreground active:translate-y-0.5"
                  >
                    Nhận xét bài này
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
