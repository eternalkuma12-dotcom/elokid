import type { ToneName } from "./progress";

export type PracticeWord = { text: string; emoji: string; phrase: string };

/** Pairs of easily confused consonants taught in stage 3; keys the 2D tongue diagram. */
export type ArticulationKey = "L-N" | "S-X" | "CH-TR" | "D-GI-R";

export type Lesson = {
  id: string;
  stage: 1 | 2 | 3;
  /** The sound shown large on cards, e.g. "A" or "á". */
  symbol: string;
  title: string;
  /** Short mouth-shape or voice tip for the child. */
  tip: string;
  /** How wide the fox opens its mouth when modelling the sound (0–1). */
  mouth: number;
  mouthLabel: string;
  words: PracticeWord[];
  /** Set on stage 3 lessons: which tongue-placement diagram to show. */
  articulationKey?: ArticulationKey;
};

export type Stage = {
  number: 1 | 2 | 3;
  title: string;
  topics: string[];
  lessons: Lesson[];
};

const w = (text: string, emoji: string, phrase: string): PracticeWord => ({ text, emoji, phrase });

export const DEFAULT_WORD: PracticeWord = w("CÁ", "🐟", "con cá bơi tung tăng");

const VOWEL_LESSONS: Lesson[] = [
  {
    id: "nguyen-am-a",
    stage: 1,
    symbol: "A",
    title: "Nguyên âm A",
    tip: "Há miệng thật to, lưỡi nằm im rồi nói “aaa”.",
    mouth: 1,
    mouthLabel: "Há miệng to: “A”",
    words: [
      DEFAULT_WORD,
      w("BÀ", "👵", "bà kể chuyện cho bé"),
      w("GÀ", "🐓", "con gà gáy ò ó o"),
      w("NHÀ", "🏠", "ngôi nhà của bé"),
    ],
  },
  {
    id: "nguyen-am-o",
    stage: 1,
    symbol: "O",
    title: "Nguyên âm O",
    tip: "Chu môi tròn như quả trứng rồi nói “ooo”.",
    mouth: 0.7,
    mouthLabel: "Tròn môi: “O”",
    words: [
      w("BÒ", "🐄", "con bò ăn cỏ"),
      w("THỎ", "🐰", "con thỏ ăn cà rốt"),
      w("CHÓ", "🐶", "con chó vẫy đuôi"),
      w("BÓNG", "⚽", "bé đá quả bóng"),
    ],
  },
  {
    id: "nguyen-am-u",
    stage: 1,
    symbol: "U",
    title: "Nguyên âm U",
    tip: "Chu môi nhỏ về phía trước như đang thổi nến: “uuu”.",
    mouth: 0.3,
    mouthLabel: "Chu môi: “U”",
    words: [
      w("TỦ", "🗄️", "cái tủ đựng đồ"),
      w("ĐU", "🎡", "bé chơi đu quay"),
      w("CÚ", "🦉", "con cú thức đêm"),
      w("MŨ", "🧢", "bé đội mũ đi học"),
    ],
  },
  {
    id: "nguyen-am-i",
    stage: 1,
    symbol: "I",
    title: "Nguyên âm I",
    tip: "Kéo hai khóe miệng sang ngang như đang cười: “iii”.",
    mouth: 0.2,
    mouthLabel: "Cười mỉm: “I”",
    words: [
      w("BI", "🔮", "viên bi tròn xoe"),
      w("VỊT", "🦆", "con vịt kêu cạp cạp"),
      w("KHỈ", "🐒", "con khỉ leo cây"),
      w("CHIM", "🐦", "con chim hót líu lo"),
    ],
  },
  {
    id: "nguyen-am-e",
    stage: 1,
    symbol: "E",
    title: "Nguyên âm E",
    tip: "Mở miệng vừa phải, kéo môi sang ngang: “eee”.",
    mouth: 0.6,
    mouthLabel: "Mở miệng vừa: “E”",
    words: [
      w("BÉ", "👶", "em bé cười tươi"),
      w("MẸ", "👩", "mẹ yêu bé nhất"),
      w("XE", "🚗", "xe chạy bon bon"),
      w("MÈO", "🐱", "con mèo kêu meo meo"),
    ],
  },
  {
    id: "nguyen-am-aw",
    stage: 1,
    symbol: "Ă",
    title: "Nguyên âm Ă",
    tip: "Há miệng to như chữ A nhưng nói thật nhanh và ngắn.",
    mouth: 0.9,
    mouthLabel: "Há to, nói ngắn: “Ă”",
    words: [
      w("ĂN", "🍚", "bé ăn cơm ngon"),
      w("MẮT", "👁️", "đôi mắt sáng long lanh"),
      w("RẮN", "🐍", "con rắn bò ngoằn ngoèo"),
      w("TRĂNG", "🌙", "ông trăng tròn"),
    ],
  },
  {
    id: "nguyen-am-aa",
    stage: 1,
    symbol: "Â",
    title: "Nguyên âm Â",
    tip: "Mở miệng vừa, môi thả lỏng và nói thật ngắn.",
    mouth: 0.5,
    mouthLabel: "Mở vừa, nói ngắn: “Â”",
    words: [
      w("CÂY", "🌳", "cái cây xanh mát"),
      w("MÂY", "☁️", "đám mây trắng bay"),
      w("CHÂN", "🦶", "đôi chân bé chạy nhanh"),
      w("GẤU", "🐻", "con gấu thích mật ong"),
    ],
  },
  {
    id: "nguyen-am-ee",
    stage: 1,
    symbol: "Ê",
    title: "Nguyên âm Ê",
    tip: "Mở miệng hẹp hơn chữ E và cười mỉm: “êêê”.",
    mouth: 0.4,
    mouthLabel: "Cười mỉm: “Ê”",
    words: [
      w("BÊ", "🐮", "con bê theo mẹ"),
      w("LÊ", "🍐", "quả lê ngọt mát"),
      w("DẾ", "🦗", "con dế kêu ri ri"),
      w("ẾCH", "🐸", "con ếch kêu ộp ộp"),
    ],
  },
  {
    id: "nguyen-am-oo",
    stage: 1,
    symbol: "Ô",
    title: "Nguyên âm Ô",
    tip: "Chu môi tròn nhỏ hơn chữ O: “ôôô”.",
    mouth: 0.5,
    mouthLabel: "Tròn môi nhỏ: “Ô”",
    words: [
      w("Ô", "☂️", "cái ô che mưa"),
      w("CÔ", "👩‍🏫", "cô giáo dạy bé"),
      w("TÔM", "🦐", "con tôm búng càng"),
      w("HỔ", "🐯", "con hổ gầm vang"),
    ],
  },
  {
    id: "nguyen-am-ow",
    stage: 1,
    symbol: "Ơ",
    title: "Nguyên âm Ơ",
    tip: "Mở miệng vừa, môi thả lỏng không tròn: “ơơơ”.",
    mouth: 0.5,
    mouthLabel: "Thả lỏng môi: “Ơ”",
    words: [
      w("BƠ", "🥑", "quả bơ béo ngậy"),
      w("NƠ", "🎀", "cái nơ xinh xinh"),
      w("CỜ", "🚩", "lá cờ bay phấp phới"),
      w("PHỞ", "🍜", "bát phở nóng hổi"),
    ],
  },
  {
    id: "nguyen-am-uw",
    stage: 1,
    symbol: "Ư",
    title: "Nguyên âm Ư",
    tip: "Kéo môi sang ngang như chữ I, lưỡi lùi về sau: “ưưư”.",
    mouth: 0.25,
    mouthLabel: "Kéo môi ngang: “Ư”",
    words: [
      w("THƯ", "✉️", "bé gửi thư cho bà"),
      w("MỰC", "🦑", "con mực bơi dưới biển"),
      w("RỪNG", "🌲", "khu rừng nhiều cây"),
      w("NGỰA", "🐴", "con ngựa phi nhanh"),
    ],
  },
];

const TONE_LESSONS: Lesson[] = [
  {
    id: "thanh-ngang",
    stage: 2,
    symbol: "a",
    title: "Thanh Ngang",
    tip: "Giữ giọng đều và bằng phẳng như đi trên đường thẳng.",
    mouth: 0.8,
    mouthLabel: "Giọng đều: “a”",
    words: [
      w("MA", "👻", "con ma tí hon"),
      w("BA", "👨", "ba đưa bé đi chơi"),
      w("HOA", "🌸", "bông hoa thơm ngát"),
      w("TAI", "👂", "đôi tai nghe rõ"),
    ],
  },
  {
    id: "thanh-huyen",
    stage: 2,
    symbol: "à",
    title: "Thanh Huyền",
    tip: "Cho giọng đi xuống nhẹ nhàng như trượt cầu trượt.",
    mouth: 0.8,
    mouthLabel: "Giọng xuống: “à”",
    words: [
      w("BÀ", "👵", "bà kể chuyện cho bé"),
      w("CỜ", "🚩", "lá cờ bay phấp phới"),
      w("MÈO", "🐱", "con mèo kêu meo meo"),
      w("DỪA", "🥥", "quả dừa ngọt mát"),
    ],
  },
  {
    id: "thanh-sac",
    stage: 2,
    symbol: "á",
    title: "Thanh Sắc",
    tip: "Cho giọng vút lên cao như máy bay cất cánh.",
    mouth: 0.8,
    mouthLabel: "Giọng lên: “á”",
    words: [
      DEFAULT_WORD,
      w("LÁ", "🍃", "chiếc lá xanh"),
      w("CHÓ", "🐶", "con chó vẫy đuôi"),
      w("BÁNH", "🍰", "cái bánh ngọt"),
    ],
  },
  {
    id: "thanh-hoi",
    stage: 2,
    symbol: "ả",
    title: "Thanh Hỏi",
    tip: "Cho giọng xuống rồi lên lại như đang hỏi.",
    mouth: 0.8,
    mouthLabel: "Xuống rồi lên: “ả”",
    words: [
      w("THỎ", "🐰", "con thỏ ăn cà rốt"),
      w("KHỈ", "🐒", "con khỉ leo cây"),
      w("HỔ", "🐯", "con hổ gầm vang"),
      w("CỎ", "🌱", "bãi cỏ xanh"),
    ],
  },
  {
    id: "thanh-nga",
    stage: 2,
    symbol: "ã",
    title: "Thanh Ngã",
    tip: "Cho giọng lên, ngắt nhẹ một chút rồi vút cao.",
    mouth: 0.8,
    mouthLabel: "Ngắt rồi lên: “ã”",
    words: [
      w("MŨ", "🧢", "bé đội mũ đi học"),
      w("SỮA", "🥛", "ly sữa thơm ngon"),
      w("ĐŨA", "🥢", "đôi đũa gắp thức ăn"),
      w("VẼ", "🎨", "bé vẽ tranh"),
    ],
  },
  {
    id: "thanh-nang",
    stage: 2,
    symbol: "ạ",
    title: "Thanh Nặng",
    tip: "Cho giọng xuống thấp và dừng lại thật nhanh.",
    mouth: 0.8,
    mouthLabel: "Xuống và dừng: “ạ”",
    words: [
      w("MẸ", "👩", "mẹ yêu bé nhất"),
      w("VỊT", "🦆", "con vịt kêu cạp cạp"),
      w("KẸO", "🍬", "viên kẹo ngọt"),
      w("NGỰA", "🐴", "con ngựa phi nhanh"),
    ],
  },
];

const CONSONANT_LESSONS: Lesson[] = [
  {
    id: "phu-am-l-n",
    stage: 3,
    symbol: "L / N",
    title: "Phân biệt L và N",
    tip: "Âm L: cong đầu lưỡi chạm vòm trên. Âm N: đầu lưỡi chạm chân răng, hơi ra mũi.",
    mouth: 0.5,
    mouthLabel: "Đầu lưỡi lên: “L / N”",
    articulationKey: "L-N",
    words: [
      w("LÊ", "🍐", "quả lê ngọt mát"),
      w("NAI", "🦌", "con nai trong rừng"),
      w("LÁ", "🍃", "chiếc lá xanh non"),
      w("NƠ", "🎀", "cái nơ xinh xinh"),
    ],
  },
  {
    id: "phu-am-s-x",
    stage: 3,
    symbol: "S / X",
    title: "Phân biệt S và X",
    tip: "Âm S: cong lưỡi ra sau, hơi mạnh. Âm X: lưỡi phẳng sát răng, hơi nhẹ hơn.",
    mouth: 0.35,
    mouthLabel: "Luồng hơi ra: “S / X”",
    articulationKey: "S-X",
    words: [
      w("SÓC", "🐿️", "con sóc nhảy nhót"),
      w("XE", "🚗", "xe chạy bon bon"),
      w("SAO", "⭐", "ngôi sao sáng lấp lánh"),
      w("XOÀI", "🥭", "quả xoài chín vàng"),
    ],
  },
  {
    id: "phu-am-ch-tr",
    stage: 3,
    symbol: "CH / TR",
    title: "Phân biệt CH và TR",
    tip: "Âm CH: lưỡi chạm phía trước vòm. Âm TR: cong đầu lưỡi lên chạm sâu hơn.",
    mouth: 0.4,
    mouthLabel: "Lưỡi chạm vòm: “CH / TR”",
    articulationKey: "CH-TR",
    words: [
      w("CHÓ", "🐶", "con chó vẫy đuôi"),
      w("TRÂU", "🐃", "con trâu cày ruộng"),
      w("CHIM", "🐦", "con chim hót líu lo"),
      w("TRĂNG", "🌙", "ông trăng tròn sáng"),
    ],
  },
  {
    id: "phu-am-d-gi-r",
    stage: 3,
    symbol: "D / GI / R",
    title: "Phân biệt D, GI và R",
    tip: "D và GI đọc nhẹ như “dờ”. Âm R rung nhẹ đầu lưỡi, hơi mạnh hơn.",
    mouth: 0.4,
    mouthLabel: "Rung đầu lưỡi: “R”",
    articulationKey: "D-GI-R",
    words: [
      w("DÊ", "🐐", "con dê kêu be be"),
      w("GIÀY", "👟", "đôi giày mới tinh"),
      w("RÙA", "🐢", "con rùa bò chậm"),
      w("DƯA", "🍉", "quả dưa hấu đỏ"),
    ],
  },
];

export const STAGES: Stage[] = [
  {
    number: 1,
    title: "Nguyên âm cơ bản",
    topics: VOWEL_LESSONS.map((lesson) => lesson.symbol),
    lessons: VOWEL_LESSONS,
  },
  {
    number: 2,
    title: "6 Thanh điệu vui nhộn",
    topics: ["Ngang", "Huyền", "Sắc", "Hỏi", "Ngã", "Nặng"],
    lessons: TONE_LESSONS,
  },
  {
    number: 3,
    title: "Phụ âm dễ nhầm",
    topics: ["L / N", "S / X", "CH / TR", "D / GI / R"],
    lessons: CONSONANT_LESSONS,
  },
];

export const ALL_LESSONS: Lesson[] = STAGES.flatMap((stage) => stage.lessons);
export const DEFAULT_LESSON_ID = "nguyen-am-a";

export function findLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((lesson) => lesson.id === id);
}

const TONE_MARKS: Record<string, ToneName> = {
  "\u0300": "Huyền",
  "\u0301": "Sắc",
  "\u0309": "Hỏi",
  "\u0303": "Ngã",
  "\u0323": "Nặng",
};

/** The tone a single Vietnamese syllable carries, read from its tone mark. */
export function toneOf(word: string): ToneName {
  for (const char of word.normalize("NFD")) {
    const tone = TONE_MARKS[char];
    if (tone) return tone;
  }
  return "Ngang";
}
