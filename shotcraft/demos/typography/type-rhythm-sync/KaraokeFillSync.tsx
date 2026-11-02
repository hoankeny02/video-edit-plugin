// Tô màu karaoke theo lời đọc (karaoke-fill-sync) — lời dẫn đọc tới từ nào thì từ đó được tô sáng từ trái sang phải.
// Khẩu hiệu hai dòng căn giữa "FRAME MOTION / CRAFT SHOTS" (bản bốn từ của câu ngắn brand mẫu Frame motion. Craft the shot.),
// mỗi từ xếp chồng hai lớp cùng văn bản: lớp dưới là chữ chưa đọc màu mực độ trong suốt thấp,
// lớp trên dùng mask mở dần tuyến tính theo tiến độ trong từ (mỗi từ chồng lớp độc lập, phần trăm mở chính là tiến độ trong từ, không cần đo độ rộng từ;
// mép mở là viền mềm ±4% chứ không phải cắt cứng). Từ đang đọc tô màu nhấn, đọc xong trong 10f lùi về màu mực chính —
// màu nhấn chỉ thuộc về "khoảnh khắc này". Bảng thời gian từng từ mô phỏng tốc độ nói: FRAME 20–38, MOTION 42–75 (từ dài đọc chậm),
// CRAFT 85–103, SHOTS 107–130, giữa các từ có quãng ngừng (lấy hơi).
// Con trỏ đọc: dưới từ đang tô có gạch chân bo tròn màu nhấn dày 8px, mép phải bám theo mép tô; đọc xong thu dần từ trái sang phải (6f), không để lại gạch.
// Dưới đáy có một dải waveform lời dẫn làm tham chiếu cho bản xem thử không tiếng: nhấp nhô trong từ, hạ xuống ở chỗ lấy hơi, phần đã phát được tô màu.
// 0–19f hold; 130–149f đứng yên thật (lùi màu / thu gạch cuối cùng hoàn tất trước f140).
import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT, ramp, tracking } from '../../_fixtures/Polish';

export const KARAOKE_FILL_SYNC_DURATION = 150;

type Word = { text: string; start: number; end: number };

const LINES: Word[][] = [
  [
    { text: 'FRAME', start: 20, end: 38 },
    { text: 'MOTION', start: 42, end: 75 },
  ],
  [
    { text: 'CRAFT', start: 85, end: 103 },
    { text: 'SHOTS', start: 107, end: 130 },
  ],
];
const ALL = LINES.flat();
const SIZE = 150;
const FEATHER = 4; // Viền mềm của mép mở (%)
const ACC = [91, 99, 211]; // G.accent
const INK = [23, 24, 28]; // G.ink1

const rgbMix = (a: number[], b: number[], k: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

const KaraokeWord: React.FC<{ word: Word; frame: number }> = ({ word, frame }) => {
  // Tiến độ tô tuyến tính trong từ, clamp để đọc xong thì giữ nguyên (theo tốc độ nói, không thêm easing)
  const p = interpolate(frame, [word.start, word.end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const edge = p * (100 + FEATHER * 2) - FEATHER; // Tâm viền mềm (%), p=0/1 thì giấu hoàn toàn / lộ hoàn toàn
  const mask = `linear-gradient(90deg, #000 ${(edge - FEATHER).toFixed(2)}%, transparent ${(edge + FEATHER).toFixed(2)}%)`;
  const settle = ramp(frame, word.end, 10, EASE.out); // Đọc xong lùi về màu mực chính
  const fillColor = rgbMix(ACC, INK, settle);
  // Con trỏ đọc: lúc đọc bám theo mép tô, đọc xong 6f thu dần từ trái sang phải
  const retract = ramp(frame, word.end, 6, EASE.swift);
  const showLine = frame >= word.start && retract < 1;
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {/* Lớp dưới: chữ chưa đọc màu mực độ trong suốt thấp */}
      <span style={{ color: 'rgba(23,24,28,0.13)' }}>{word.text}</span>
      {/* Lớp trên: mở dần viền mềm từ trái sang phải theo tiến độ */}
      {p > 0 && (
        <span style={{
          position: 'absolute', inset: 0, color: fillColor,
          WebkitMaskImage: mask, maskImage: mask,
        }}>
          {word.text}
        </span>
      )}
      {/* Gạch chân con trỏ đọc: mép phải bám theo mép tô, đọc xong thu từ trái */}
      {showLine && (
        <span style={{
          position: 'absolute', bottom: -6, height: 8, borderRadius: 4,
          left: `${(retract * p * 100).toFixed(2)}%`,
          width: `${(Math.max(0, p - retract * p) * 100).toFixed(2)}%`,
          background: G.accent, boxShadow: '0 2px 10px rgba(91,99,211,0.35)',
        }} />
      )}
    </span>
  );
};

// Waveform lời dẫn: 48 thanh dọc, tạo đường bao theo "lúc này có đang đọc từ không", nhấp nhô lấy từ hash xác định
const BARS = 48;
const WAVE_W = 560;
const WAVE_T0 = 14;
const WAVE_T1 = 136;
const h = (n: number) => {
  const s = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return s - Math.floor(s);
};
const speechAt = (f: number) => {
  let e = 0.06;
  for (const w of ALL) {
    const fadeIn = ramp(f, w.start - 2, 3, EASE.out);
    const fadeOut = 1 - ramp(f, w.end - 2, 4, EASE.out);
    e = Math.max(e, fadeIn * fadeOut);
  }
  return e;
};

export const KaraokeFillSync: React.FC = () => {
  const frame = useCurrentFrame();
  const playhead = (frame - WAVE_T0) / (WAVE_T1 - WAVE_T0);
  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: FONT.sans }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.22 }} accent="#5b63d3" />

      {/* Khẩu hiệu: hai dòng căn giữa */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 0, bottom: 60,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontSize: SIZE, fontWeight: 800, letterSpacing: tracking(SIZE, true), lineHeight: 1.18,
      }}>
        {LINES.map((words, li) => (
          <div key={li} style={{ display: 'flex', gap: 56 }}>
            {words.map((w) => (
              <KaraokeWord key={w.text} word={w} frame={frame} />
            ))}
          </div>
        ))}
      </div>

      {/* Waveform lời dẫn: phần đã phát màu nhấn, phần chưa phát mực nhạt */}
      <div style={{
        position: 'absolute', left: 960 - WAVE_W / 2, top: 860, width: WAVE_W, height: 56,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {Array.from({ length: BARS }, (_, i) => {
          const u = i / (BARS - 1);
          const at = WAVE_T0 + u * (WAVE_T1 - WAVE_T0); // Thời điểm lời dẫn ứng với thanh này
          const env = speechAt(at);
          const amp = 0.12 + env * (0.35 + 0.65 * h(i * 3 + 1));
          const played = u <= playhead;
          return (
            <div key={i} style={{
              width: 4, height: `${(amp * 100).toFixed(1)}%`, borderRadius: 2,
              background: played ? G.accent : 'rgba(23,24,28,0.16)',
              opacity: played ? 0.9 : 1,
            }} />
          );
        })}
      </div>
    </div>
  );
};
