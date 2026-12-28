import { findLesson, toneOf, type ArticulationKey } from "./lessons";
import type { ToneName } from "./progress";

/**
 * "Mẹo thực hành tại nhà 15 giây" — quick, playful home drills a teacher can send
 * to a parent, tagged by tone and by the consonant pair they help with.
 */

export type TherapyHack = {
  id: string;
  title: string;
  steps: string;
  durationSec: number;
  forTones?: ToneName[];
  forArticulation?: ArticulationKey[];
};

export const THERAPY_HACKS: TherapyHack[] = [
  {
    id: "bong-bong-hoi-tho",
    title: "Thổi bong bóng luyện hơi",
    steps:
      "Cho bé thổi bong bóng xà phòng thật chậm trong 15 giây để tập lấy hơi dài và đều trước khi nói.",
    durationSec: 15,
    forTones: ["Ngang", "Huyền"],
  },
  {
    id: "vo-nhip-thanh-nga",
    title: "Vỗ nhịp tay cho thanh Ngã",
    steps:
      "Bé vỗ tay hai nhịp rồi nói từ: nhịp một ngắt nhẹ, nhịp hai vút giọng lên cao để bật đúng thanh Ngã.",
    durationSec: 15,
    forTones: ["Ngã"],
  },
  {
    id: "truot-cau-thanh-huyen",
    title: "Trượt cầu trượt cho thanh Huyền",
    steps:
      "Bé đưa tay từ cao xuống thấp như trượt cầu trượt trong khi hạ giọng đều để giữ đúng thanh Huyền.",
    durationSec: 15,
    forTones: ["Huyền"],
  },
  {
    id: "may-bay-thanh-sac",
    title: "Máy bay cất cánh cho thanh Sắc",
    steps: "Bé đưa tay chếch lên như máy bay cất cánh và vút giọng lên theo để bật rõ thanh Sắc.",
    durationSec: 15,
    forTones: ["Sắc"],
  },
  {
    id: "hoi-dap-thanh-hoi",
    title: "Giọng hỏi cho thanh Hỏi",
    steps: "Bé nói từ như đang hỏi một câu: giọng xuống rồi lên lại một nhịp để luyện thanh Hỏi.",
    durationSec: 15,
    forTones: ["Hỏi"],
  },
  {
    id: "dam-chan-thanh-nang",
    title: "Dậm chân cho thanh Nặng",
    steps:
      "Bé dậm nhẹ một bước chân đúng lúc nói từ, hạ giọng xuống thấp và dừng gọn để bật thanh Nặng.",
    durationSec: 15,
    forTones: ["Nặng"],
  },
  {
    id: "banh-vom-tren-am-l",
    title: "Đầu lưỡi lên vòm cho âm L",
    steps:
      "Đặt một mẩu bánh nhỏ ở vòm miệng trên, sau răng cửa, rồi cho bé đưa đầu lưỡi lên chạm vào đó khi nói âm L.",
    durationSec: 15,
    forArticulation: ["L-N"],
  },
  {
    id: "bit-mui-l-n",
    title: "Bịt mũi phân biệt L và N",
    steps:
      "Cho bé bịt nhẹ mũi rồi nói: âm N sẽ nghẹt lại (hơi ra mũi), âm L vẫn vang rõ — giúp bé nghe khác biệt.",
    durationSec: 15,
    forArticulation: ["L-N"],
  },
  {
    id: "ong-hut-s-x",
    title: "Ống hút luyện luồng hơi S/X",
    steps:
      "Cho bé thổi qua một ống hút hoặc mẩu giấy: âm S hơi mạnh và dài, âm X hơi nhẹ và ngắn hơn.",
    durationSec: 15,
    forArticulation: ["S-X"],
  },
  {
    id: "guong-cong-luoi-ch-tr",
    title: "Soi gương cong lưỡi CH/TR",
    steps:
      "Bé soi gương, cong đầu lưỡi chạm vòm: CH chạm phía trước, TR cong sâu hơn một chút rồi bật ra.",
    durationSec: 15,
    forArticulation: ["CH-TR"],
  },
  {
    id: "rung-luoi-r",
    title: "Rung đầu lưỡi cho âm R",
    steps:
      "Cho bé thử rung nhẹ đầu lưỡi như tiếng xe máy “rrr” trong 15 giây trước khi nói các từ có âm R.",
    durationSec: 15,
    forArticulation: ["D-GI-R"],
  },
];

const GENERAL_HACK_IDS = ["bong-bong-hoi-tho"];

export function hackById(id: string): TherapyHack | undefined {
  return THERAPY_HACKS.find((hack) => hack.id === id);
}

/**
 * Suggest the most relevant home drills for a word, putting tone- and
 * consonant-matched hacks first and always returning at least one general tip.
 */
export function getRecommendedHacks(input: {
  word?: string;
  tone?: ToneName;
  lessonId?: string;
}): TherapyHack[] {
  const tone: ToneName | undefined = input.tone ?? (input.word ? toneOf(input.word) : undefined);
  const articulation = input.lessonId ? findLesson(input.lessonId)?.articulationKey : undefined;

  const matched = THERAPY_HACKS.filter((hack) => {
    const toneHit = tone ? (hack.forTones?.includes(tone) ?? false) : false;
    const artHit = articulation ? (hack.forArticulation?.includes(articulation) ?? false) : false;
    return toneHit || artHit;
  });

  const result = [...matched];
  for (const id of GENERAL_HACK_IDS) {
    const general = hackById(id);
    if (general && !result.some((hack) => hack.id === general.id)) result.push(general);
  }
  return result;
}
