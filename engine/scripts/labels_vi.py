"""Tên tiếng Việt của loại đồ hoạ (khớp editor/src/labels.ts)."""

TYPE_VI = {
    "TitlePop": "Tiêu đề bật",
    "KeywordBadge": "Nhãn nhấn",
    "CounterNumber": "Số nhảy",
    "BulletList": "Danh sách ý",
    "Arrow": "Mũi tên",
    "ZoomPunch": "Zoom nhấn",
    "LowerThird": "Thanh tên",
    "CTA": "Kêu gọi cuối",
    "ProgressBar": "Thanh tiến trình",
    "QuoteCard": "Thẻ trích dẫn",
    "Compare": "So sánh 2 cột",
    "Flash": "Chớp sáng",
    "WhipPan": "Chuyển cảnh lia máy",
    "GlitchCut": "Chuyển cảnh nhiễu số",
    "LightLeak": "Chuyển cảnh vệt sáng",
    "IrisWipe": "Chuyển cảnh mống mắt",
    "PixelDissolve": "Chuyển cảnh vỡ ô",
    "FilmBurn": "Chuyển cảnh cháy phim",
    "PolyBurst": "Chuyển cảnh bung đa giác",
    "EyeBlink": "Chuyển cảnh chớp mắt",
    "FilmRoll": "Chuyển cảnh cuộn phim",
    "HandSlide": "Chuyển cảnh kéo trượt",
    "SwirlSpin": "Chuyển cảnh xoáy",
    "SlashWipe": "Chuyển cảnh cắt chéo",
    "Spotlight": "Đèn rọi",
    "SplitScreen": "Chia khung",
    "LineCallout": "Kẻ line chú thích",
    "BrandIcon": "Icon thương hiệu",
    "MarkBox": "Khung nhấn",
    "SectionTitle": "Tiêu đề cảnh",
    "Sticker": "Sticker",
    "PillStack": "Nhãn cộng dồn",
    "BigStat": "Số to",
    "BrandBoard": "Bảng thương hiệu",
}


def type_vi(t):
    return TYPE_VI.get(t, t)
