import { useState } from "react";
import { ShieldCheck, Clapperboard, MonitorSmartphone } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { Switch } from "../ui/switch";
import { decideConsent, type Consent } from "../../lib/consent";

/**
 * Friendly parent-facing privacy gate shown the first time the child turns on the
 * camera, microphone or clip recording. Styled to match the toy UI.
 */
export function ConsentDialog({
  open,
  onDecide,
}: {
  open: boolean;
  onDecide: (consent: Consent) => void;
}) {
  const [saveClips, setSaveClips] = useState(false);

  return (
    <Dialog open={open}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-lg gap-4 rounded-3xl border-4 border-sun bg-card p-5 toy-shadow [&>button]:hidden sm:rounded-3xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-extrabold text-foreground">
            <ShieldCheck className="size-7 text-primary" /> Dành cho phụ huynh
          </DialogTitle>
          <DialogDescription className="text-base font-semibold text-muted-foreground">
            EloKid cần một chút cho phép của bố mẹ trước khi bé bắt đầu luyện nói.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-3">
          <li className="flex items-start gap-3 rounded-2xl bg-secondary/50 p-3">
            <MonitorSmartphone className="mt-0.5 size-6 shrink-0 text-primary" />
            <p className="font-semibold leading-snug text-foreground">
              Nhận diện khuôn mặt và khẩu hình chạy{" "}
              <strong>trực tiếp trên trình duyệt của thiết bị</strong>. Hình ảnh không được gửi đi
              đâu cả.
            </p>
          </li>
          <li className="flex items-start gap-3 rounded-2xl bg-secondary/50 p-3">
            <Clapperboard className="mt-0.5 size-6 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-snug text-foreground">
                Lưu <strong>đoạn clip ngắn 5–10 giây</strong> vào bộ nhớ trên máy để gửi cho giáo
                viên. Tính năng này chỉ bật khi bố mẹ đồng ý.
              </p>
              <label className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-card px-3 py-2">
                <span className="text-sm font-bold text-foreground">
                  Cho phép lưu đoạn clip ngắn gửi giáo viên
                </span>
                <Switch
                  checked={saveClips}
                  onCheckedChange={setSaveClips}
                  aria-label="Cho phép lưu đoạn clip ngắn gửi giáo viên"
                />
              </label>
            </div>
          </li>
        </ul>

        <p className="rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">
          Bố mẹ có thể thu hồi quyền hoặc xóa toàn bộ clip bất cứ lúc nào tại trang{" "}
          <strong>Báo cáo tiến độ</strong>.
        </p>

        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="button"
            onClick={() => onDecide(decideConsent({ media: true, saveClips }))}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-lg font-extrabold text-primary-foreground toy-shadow active:translate-y-1"
          >
            Đồng ý cho bé luyện nói
          </button>
          <button
            type="button"
            onClick={() => onDecide(decideConsent({ media: false, saveClips: false }))}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-secondary bg-card px-5 py-3 text-base font-bold text-foreground active:translate-y-0.5"
          >
            Không, cảm ơn
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
