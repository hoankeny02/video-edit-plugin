# music-beat-sync — Phân tích nhịp BGM và phương pháp khớp nhịp nhạc

Với video có BGM nhịp mạnh, **mọi chuyển cảnh và chuyển động then chốt phải rơi đúng phách**. Tài liệu này
đưa ra quy trình có thể lặp lại từ "có trong tay một bài nhạc" đến "sai số điểm cắt của video thành phẩm ≤3 frame".
Thực đo: một video promo 70s, 18 cảnh, 131,97 BPM, trống mạnh, làm theo cách này; đo lại sau render thì mọi điểm cắt
sai số ≤2,2f (ngưỡng cảm nhận khoảng 3f).

## Mục lục

- Khi nào bật
- Xác định lưới nhịp
- Phân loại tiếng trống và cấu trúc năng lượng
- Nghiệm thu lưới và sản phẩm đầu ra
- Viết timeline bằng số phách
- Đo lại sau render
- Ghi chú công cụ

## 0. Khi nào bật

Giai đoạn 0 kiểm tra trước xem người dùng đã chỉ định nhạc chưa.
- Đã chọn → theo tài liệu này: phân tích nhịp trước, rồi để mọi điểm cắt/chuyển động của storyboard neo vào số phách
- Chưa chọn → chọn BGM dời sang giai đoạn 6 (xem pipeline.md), lúc này timeline chuyển động xếp theo
  nhịp nội dung, không ép khớp nhịp

**Luật sắt: nhạc đi trước.** Lưới chưa qua nghiệm thu thì chưa thiết kế storyboard; thời lượng không khớp thì sửa
tham số thời gian, không xoá sửa câu chữ của người dùng. Toàn bộ phân tích ghi thời điểm bằng giây số thực, **đổi sang frame
chỉ xảy ra ở bước cuối cùng khi vào Remotion** (làm tròn sớm sẽ khiến sai số lăn như cầu tuyết trong pipeline).

## 1. Xác định lưới nhịp (đừng tin giá trị vô hướng tempo của beat_track)

Dùng `uv run --with librosa --with scipy --python 3.11` chạy một script dùng một lần:

```python
import numpy as np, librosa

y, sr = librosa.load("bgm.mp3", sr=None, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, tightness=400, units="time")

# Bước then chốt: fit lưới cách đều bình phương tối thiểu cho chuỗi beat, tìm BPM và pha thật.
# Giá trị vô hướng tempo do beat_track trả về có thể lệch 2%+ (thực đo 129.2 so với giá trị thật 131.97),
# nhưng chuỗi thời điểm beat nó xuất ra thì tốt — dùng cả chuỗi fit đường thẳng t_i = t0 + i*T:
i = np.arange(len(beats))
A = np.vstack([i, np.ones_like(i)]).T
(T, t0), *_ = np.linalg.lstsq(A, beats, rcond=None)
bpm = 60.0 / T
residual = beats - (t0 + i * T)
print(f"BPM={bpm:.2f}  t0={t0:.4f}s  T={T:.5f}s  sai số dư ±{np.abs(residual).max()*1000:.0f}ms")
```

Tiêu chuẩn nghiệm thu: sai số dư ≤ ±15ms (trong nửa frame) cho thấy bài là trống máy, lưới đáng tin;
sai số dư lớn cho thấy có đoạn đổi tốc độ, cần fit theo từng đoạn.

**Bắt buộc kiểm tra mơ hồ nửa nhịp/gấp đôi**: phát hiện beat thường nhảy giữa 2x/0,5x (70 BPM báo thành
140). Căn cứ không phải cảm giác khi nghe mà là dữ liệu tiếng trống ở mục kế — với lưới đúng thì kick phải
chủ yếu rơi đúng phách nguyên; nếu kick một nửa rơi đúng phách một nửa rơi nửa phách, nhiều khả năng lưới nhanh gấp đôi.
Lấy ba ứng viên 0,5x/1x/2x, mỗi cái tính điểm theo chỉ số ở §3, chọn cái có độ phủ cao nhất.

**Bài phức tạp thì tách stem trống trước**: bản phối dày giọng hát/bass sẽ chôn mất đòn tấn công của trống,
beat_track và onset đều trôi. Phương án nhẹ `librosa.effects.hpss` lấy thành phần gõ;
phương án nặng Demucs tách cả track trống (xem §6), sau đó mọi phát hiện tiếng trống đều làm trên
stem trống, không làm trên bản mix đầy đủ.

## 2. Phân loại tiếng trống và cấu trúc năng lượng (quyết định ghim gì vào phách nào)

### 2a. Phát hiện transient ba loại

Các nhạc cụ trống khác nhau điều khiển các loại chuyển động khác nhau, đo riêng từng dải tần
(trên stem trống hoặc thành phần gõ hpss):

| Loại | Dải tần | Chuyển động được điều khiển |
|------|------|-----------|
| kick | 40–160 Hz | va chạm / slam / co đột ngột — nhịp khung hình "bị đập" |
| snare | thân 150–500 Hz + mặt gõ 1–3 kHz (cần có cả hai) | thay thế / cắt chớp / đổi bố cục — nhịp "đổi sang việc khác" |
| hihat | 6–14 kHz | mật độ chuyển động nhỏ — đoạn hihat dày thì chuyển động nhỏ được dày, đoạn thưa thì phải thu lại |

```python
from scipy.signal import butter, sosfilt
def band_env(y, sr, lo, hi):
    sos = butter(4, [lo, hi], btype="band", fs=sr, output="sos")
    env = librosa.onset.onset_strength(y=sosfilt(sos, y), sr=sr)
    return env, librosa.times_like(env, sr=sr)

kick_env, times = band_env(y, sr, 40, 160)
# Liệt kê năng lượng env tại mỗi vị trí phách nguyên, sắp xếp để tìm hit mạnh nhất:
for n in range(int((times[-1]-t0)/T)):
    t = t0 + n*T
    e = kick_env[np.argmin(np.abs(times - t))]
    # Ghi (số phách n, năng lượng e), lấy top một số làm "phách ứng viên big slam"
```

Ghi các hit thành danh sách `{t giây, s cường độ, k loại}` lưu trữ, khi thiết kế storyboard thì lấy dùng theo loại.

**Bảng hit là kho ứng viên, không phải cò súng.** Mỗi kick phát hiện được không có nghĩa là đều phải
ứng với một cú va chạm khung hình — bài trống mạnh (kiểu tech-house) gần như phách nào cũng có kick, thực thi từng phách
"bị đập" chính là "cảnh quay rung theo nhịp" (người dùng thực sự đã phàn nàn, xem aesthetic-rules R4).
Ánh xạ kick→va chạm chỉ dùng để chọn từ kho ứng viên ra hit mạnh nhất ở §2b (2–3 chỗ cả video);
các kick còn lại chỉ làm tham chiếu **thời điểm** cho điểm cắt và chuyển động cấp phần tử, không điều khiển biên độ khung hình.

### 2b. Đường cong năng lượng RMS và bảng cấu trúc

`librosa.feature.rms` lấy đường cong năng lượng cả bài, phối hợp mật độ tiếng trống để chia ranh giới đoạn.
Tạo ra hai thứ đưa vào spec thiết kế:

- **Bảng cấu trúc âm nhạc**: năng lượng đầy từ phách thứ mấy, đoạn breakdown/im lặng ở phách thứ mấy —
  đường năng lượng của storyboard phải xếp bám theo nó (chỗ breakdown đặt vị trí thở của thương hiệu là cấu trúc tự nhiên),
  đoạn năng lượng cao thì cảnh quay được chạy song song nhiều lớp chuyển động, đoạn năng lượng thấp thu về 1–2 lớp
- **Danh sách số phách hit mạnh nhất**: 2–3 big slam lớn nhất cả video (mở đề/cao trào/kết)
  phải ghim vào những phách này

**Điểm dễ sai (thực tế đã vấp)**: slam lớn nhất ghim ở b52.5 (giữa hai phách) trong khi kick mạnh nhất
nằm ở phách nguyên b52, đo lại sau render lệch +5,75f. Trọng âm của bài trống mạnh gần như luôn nằm ở
phách nguyên, ghim nửa phách phải có dữ liệu env hỗ trợ, không được dựa vào cảm giác khi nghe.

## 3. Nghiệm thu lưới và sản phẩm đầu ra (nghiệm thu trước, storyboard sau)

Lấy các lưới ứng viên (gồm 0,5x/1x/2x) căn từng cái vào transient trống thật gần nhất, tính bốn chỉ số:

| Chỉ số | Ý nghĩa | Ngưỡng |
|------|------|------|
| match | tỉ lệ phách của lưới trúng transient thật | ≥98% |
| mean_abs_ms | sai số căn chỉnh tuyệt đối trung bình | <10ms |
| drift | độ dốc hồi quy tuyến tính của sai số dư theo thời gian (trôi) | tích luỹ cả bài <5ms |
| Hiệu lực phách đầu | phách thứ 0 của lưới có rơi đúng đòn tấn công âm nhạc thật không | bắt buộc |

Chọn lưới thắng theo điểm số, ghi **tất cả ứng viên và lý do thắng** vào sản phẩm phân tích để lưu hồ sơ.
Khi chưa chắc, tổng hợp một track click cho từng lưới ứng viên chồng lên bài gốc nghe một lượt,
nhưng cuối cùng quyết theo chỉ số, không quyết theo cảm giác khi nghe.

Sản phẩm phân tích lưu cùng dự án (là chuỗi kiểm toán của từng điểm cắt):

```text
analysis/
  beat_data.json    # bpm, t0, T, beats[], hits[{t,s,k}], rms[], sections[]
  grid_drift.json   # match/sai số/trôi của từng lưới ứng viên và lý do thắng
  click_*.wav       # track click ứng viên (tuỳ chọn, để nghe kiểm lại)
```

Thời điểm trong `beat_data.json` luôn là giây số thực, không làm tròn trước; phía hạ nguồn chỉ phụ thuộc
các tên trường `bpm / beats / hits / rms / sections`.

## 4. Timeline viết bằng số phách, không viết bằng số frame

Trong dự án Remotion hằng số hoá lưới, mọi ranh giới cảnh/keyframe chuyển động đều biểu diễn bằng `beatF()`:

```ts
export const FPS = 30;
export const SOURCE_BEAT0 = 0.2244;  // t0 phân tích của nhạc nguồn, giây, khớp beat_data.json
export const BEAT_INT = 0.45465;     // T, giây
export const OUTPUT_AUDIO_OFFSET_SEC = 0; // điền giá trị thực đo khi đo lại sau render xác nhận có lệch track âm đầu ra (§5b)
export const beatT = (n: number) =>
  SOURCE_BEAT0 + OUTPUT_AUDIO_OFFSET_SEC + n * BEAT_INT;           // phách→giây
export const beatF = (n: number) => Math.round(beatT(n) * FPS);    // phách→frame

export const SHOTS = {
  s0_open:  { from: 0,        to: beatF(8) },
  s1_slam:  { from: beatF(8), to: beatF(16) },
  // …ranh giới mỗi cảnh đều là beatF(phách nguyên); chuyển động bên trong cảnh dùng phách cục bộ:
};
export const localBeat = (shot: {from: number}, n: number) => beatF(n) - shot.from;
```

Lợi ích: đổi bài/đổi đoạn thì sửa hai hằng số là cả video sắp xếp lại; bảng ghim frame SFX cũng viết `beatF(n)`,
dùng chung một nguồn sự thật với hình ảnh, không bao giờ lệch. Giá trị phân tích nguồn và độ lệch render ghi sổ riêng:
`SOURCE_BEAT0` là giá trị thật để kiểm toán, không bao giờ sửa, độ lệch đầu ra chỉ đưa vào `OUTPUT_AUDIO_OFFSET_SEC`.

**Quy tắc gắn neo** (cái nào dùng lưới, cái nào dùng transient thật):

- Điểm cắt đều dày (mỗi phách/mỗi hai phách một cắt) → dùng `beatF(n)` của lưới thắng
- Trọng âm thưa, định khung đơn lẻ → **ghim transient thật**, không dùng điểm nội suy của lưới (lưới trôi nhẹ
  ở chỗ thưa sẽ bị một trọng âm đơn lẻ phóng đại thành lệch cảm nhận được)
- Định khung kết thúc → transient thật cuối cùng + xác nhận im lặng RMS (tránh ghim vào đuôi dư âm)
- Tư liệu video/SFX căn theo **đỉnh nội bộ**, không căn theo đầu file:
  `điểm bắt đầu tư liệu = thời điểm phách mục tiêu − (thời điểm đỉnh − độ lệch cắt)`; đỉnh định vị bằng đường bao
  năng lượng âm thanh hoặc FFmpeg frame diff

Quy tắc thiết kế:
- Thời lượng cảnh tính theo phách (4/8 phách một cảnh), đoạn tăng tốc có thể dùng bậc nửa phách/một phần tư phách
  (như CUT_BEATS = [48, 49.5, 50.5, 51, 51.25] tiệm cận hội tụ)
- Cảnh kiểu bước từng phách một hành động (liệt kê từng mục, mosaic từng ô) thì map thẳng số phách
- Khi trống BGM đã dày thì SFX tiết chế: chỉ ghim hành động riêng của khung hình, big slam chỉ cho 2–3 chỗ,
  phần còn lại nhường cho trống của BGM
- **Va chạm cấp toàn khung có giới hạn cứng** (scale pump toàn khung/rung màn hình/flash frame/frame âm bản và mọi
  va chạm tức thời tác động lên toàn khung hoặc lớp máy quay): cả video ≤3 chỗ, tương ứng một-một với danh sách hit mạnh nhất §2b,
  hai chỗ liền nhau cách nhau ≥16 phách; loại pump theo nhịp đánh liên tiếp mỗi lần ≤4 phách
  và cả video ≤1 lần, đánh xong phải nối hold đủ (giá trị ghi trên từng thẻ là mức sàn).
  Đơn vị đếm là **một lần dùng thủ pháp** (một lần áp dụng một thẻ = một suất), thẻ có
  nhiều lần flash bên trong (chớp liên tiếp/chuỗi cắt nhiều nhát) không đếm lặp từng frame, cấu trúc bên trong
  do bảng thông số và giới hạn số lần của chính thẻ đó quản
- **Chuyển động khớp nhịp mặc định rơi ở lớp phần tử chính** (thẻ/tiêu đề/con số), toàn khung và lớp máy quay
  mặc định không tham gia chuyển động từng phách; "mỗi phách một hành động" chỉ bước nội dung (liệt kê từng mục/mosaic
  từng ô), không phải xung biên độ khung hình
- Chuyển động mang tính cấu trúc (biến dạng/chuyển động máy/tư thế) dùng hàm frame liên tục; sự kiện va chạm (xuất hiện/thay thế/
  chớp/co đột ngột) bật tắt ở đúng frame đã chọn. Nhiều lớp chuyển động trúng cùng frame tạo thành trọng âm; muốn
  so le thì chỉ so le 1–2 frame và phải là ý đồ thiết kế, không cho phép lệch ngoài ý muốn do làm tròn

## 5. Đo lại sau render (vòng khép kín, bắt buộc)

### 5a. Báo hai loại sai số riêng, không trộn lẫn

- **Sai số chân trị âm thanh**: khoảng cách giữa giây của điểm cắt thiết kế và giây của transient thật,
  kiểm tra pipeline phân tích; ngưỡng: trung bình <5ms, tất cả trong ±33ms, 90% trong ±15ms
- **Sai số lượng tử hoá hình ảnh**: sai số làm tròn khi đổi giây sang frame có thể render gần nhất,
  kiểm tra tốc độ khung hình có đủ không; bước làm tròn của `beatF()` chính là nó, ghi từng neo một

Giới hạn trên của sai số làm tròn frame gần nhất do FPS quyết định: 30fps là ±16,7ms, 60fps là
±8,3ms, 120fps là ±4,2ms. **Giao ở 30fps đừng tuyên bố độ chính xác hình ảnh <5ms**;
bảng sai số lượng tử hoá vượt ngưỡng chịu được thì tăng fps, chứ không đi sửa phân tích âm thanh.

### 5b. Trích track âm từ video render để đo lại

```bash
ffmpeg -i out/promo.mp4 -vn -acodec pcm_s16le /tmp/render-audio.wav
```

Chạy lại fit lưới ở bước 1 trên track âm render ra (BGM đo từ trong video, không đo từ file nguồn —
như vậy kiểm luôn cả lệch mã hoá âm thanh/căn chỉnh), rồi đối chiếu từng cái:
**số frame điểm cắt thiết kế so với số frame của phách đo được gần nhất**, xuất bảng sai số.

| Phán định | Sai số |
|------|------|
| Đạt | ≤3f (ngưỡng cảm nhận) |
| Lý tưởng | ≤1,5f |
| Bắt buộc sửa | mọi điểm cắt >3f |

Điểm ghim vượt sai số thì quay về bước 4 sửa số phách hoặc độ lệch frame, render lại đo lại, cho đến khi cả bảng đạt.

**Lệch cùng chiều có hệ thống thì kiểm lệch track âm đầu ra trước, không sửa tay từng điểm.** Bảng sai số nếu cho thấy lệch cùng chiều
cùng lượng (mọi điểm cắt đều +N frame), nguyên nhân gần như luôn là lệch track âm của chuỗi xuất render
(AAC encoder priming và các khâu mã hoá/đóng gói khác, 48kHz điển hình ≈1,28f,
cơ chế và cách đo thực xem sound-design §4.6), chứ không phải phân tích nhịp sai. Chẩn đoán: lấy
file gốc BGM và track âm render ra làm tương quan chéo chuẩn hoá để đo lượng lệch. Cách sửa: **độ lệch đầu ra
đặt hằng số riêng, không ghi ngược vào giá trị phân tích nguồn** — t0 trong `beat_data.json` là giá trị thật phân tích
nhạc nguồn và là chuẩn kiểm toán, trộn độ lệch render vào sẽ gây bù hai lần khi đổi codec/phân tích lại. Trong mã
ghi sổ riêng:

```ts
export const SOURCE_BEAT0 = 0.2244;        // t0 phân tích nhạc nguồn, khớp beat_data.json, không bao giờ trộn độ lệch render
export const OUTPUT_AUDIO_OFFSET_SEC = 0.0427; // lệch track âm đầu ra, đo thực theo pipeline render (sound-design §4.6)
export const beatT = (n: number) => SOURCE_BEAT0 + OUTPUT_AUDIO_OFFSET_SEC + n * BEAT_INT;
```

Điểm cắt cả video về vị trí một lần theo `beatT`, **đừng sửa tay số phách từng neo**; phần bù phía SFX
dùng cùng hằng số này theo sound-design §4.6. Tác hại cảm nhận của kiểu lệch này không chỉ là "không chuẩn":
va chạm khung hình lệch 2–3 frame thì không nghe ra là theo trống, động tác khớp nhịp hợp lý sẽ bị đọc thành rung vô cớ.

## 6. Ghi chú công cụ

- librosa không có sẵn trong python hệ thống: `uv run --with librosa --with scipy --python 3.11 script.py`
- Bài chỉ có giọng hát/bản phối phức tạp thì beat_track sẽ trôi: dùng `librosa.effects.hpss`
  tách thành phần gõ rồi mới đo; vẫn chưa sạch thì dùng Demucs tách track trống —
  `uvx --from demucs demucs --two-stems=drums -n htdemucs bgm.mp3 -o analysis/`,
  sau đó §1/§2 đều chạy trên `drums.wav`
- BPM không chắc (kiểm chéo nhiều phương pháp): RNN+DBN của madmom và RhythmExtractor2013 của Essentia có thể làm
  phiếu thứ hai, thứ ba ngoài librosa; ba bên không khớp thì
  quay về §3 bỏ phiếu theo độ phủ transient, không đoán
- Bài đổi tốc độ (chuyển DJ, accelerando): trước tiên dùng tempogram cục bộ của librosa
  (cửa sổ khoảng 5s) xác nhận điểm đổi tốc độ, rồi fit theo từng đoạn năng lượng, mỗi đoạn có t0/T riêng
