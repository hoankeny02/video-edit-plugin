import type { CardDef } from "./types";
import { textBasicCard } from "./text-basic";
import { titleCardCard } from "./inkpress/title-card";
import { captionStripCard } from "./inkpress/caption-strip";
import { flashCutCard } from "./inkpress/flash-cut";
import { audioClipCard, imageClipCard, videoClipCard } from "./media-cards";
import { BG_CARDS } from "./background-cards";
import { DEMO_CARDS } from "./demoCards";
import { PROJECT_CARDS } from "./projectCards";
import { LEGACY_CARDS } from "./legacyCards";
import { buildCardRegistry } from "./buildRegistry";

/** Bảng đăng ký (cùng id thì ai đến trước được dùng):
 *  - Thẻ gốc của Workbench: chữ thông dụng / thẻ chữ Ink Press / thanh thuyết minh / chuyển cảnh chớp trắng (tất cả tham số hoá bằng schema)
 *  - Thẻ media: âm thanh / video / ảnh (public/ của dự án video thành phẩm và thư viện SFX của repo đều dùng chúng)
 *  - Thẻ nền
 *  - Thẻ đơn vị thành phẩm: cảnh / chuyển cảnh / phụ đề / lớp phủ trong danh sách workbench.ts của dự án video thành phẩm đã liên kết
 *  - Thư viện chuyển động: 150 component demo trong demos/ (chỉ mục tĩnh của gen-index)
 *  - Thẻ tương thích dự án cũ: chỉ vào CARDS, không vào CARD_LIST mà thư viện tài nguyên / Studio dùng */
const ALL: CardDef[] = [
  textBasicCard,
  titleCardCard,
  captionStripCard,
  flashCutCard,
  audioClipCard,
  videoClipCard,
  imageClipCard,
  ...BG_CARDS,
  ...PROJECT_CARDS,
  ...DEMO_CARDS,
];

const registry = buildCardRegistry(ALL, LEGACY_CARDS);
export const CARD_LIST: CardDef[] = registry.cardList;
export const CARDS: Record<string, CardDef> = registry.cards;
