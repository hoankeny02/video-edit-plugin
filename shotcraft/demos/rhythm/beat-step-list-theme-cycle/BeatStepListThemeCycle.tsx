// beat-step-list-theme-cycle (bear 22.3–24.6s) — máy đếm nhịp ba kênh: danh sách tính từ (adjective) nhích lên một dòng mỗi nhịp,
// viên nang cố định giữa khung nhìn “đón” từ mới và đổi màu, màu nền cả cảnh đổi cùng nhịp; dòng / màu / nền khoá cùng một điểm nhịp.
//
// Thiết kế lại lần 2 (look = custom “năm bộ skin nền tối” · bộ preset giao diện của brand mẫu):
// - Dàn trang đổi thành một câu: bên trái “Make it” nét mảnh đứng yên (132px / 300) + bên phải tính từ trong viên nang 960px (132px),
//   đọc như “Make it modern → playful → expressive → BOLD → yours.”, nhịp cuối rơi vào khẩu hiệu.
// - Mỗi giao diện = màu viên nang + màu nền + màu chữ trên viên nang + **khí chất font của từ được chọn** (không chân /
//   tròn / serif nghiêng / Futura chữ hoa toàn bộ), nhảy cùng lúc trong một nhịp — đổi skin đọc như “cùng một sản phẩm nhiều khí chất”, chứ không chỉ đổi màu.
// - Viên nang là một “thấu kính”: ngoài viên nang là danh sách không chân thống nhất trắng tối, trong viên nang là bản sao cắt của cùng danh sách (chữ tối + font giao diện),
//   từ vượt qua mép viên nang mới đổi màu đổi font, trong lúc nhảy không xuất hiện lỗi “chưa vào viên nang đã đen”; độ rộng viên nang đi theo bề rộng chữ đo thực của từ được chọn
//   (cùng một phép nội suy tInBeat), không còn là một thanh dài trống một nửa.
// - Nền không phải tô phẳng: màu nền + quầng sáng lớn cùng tông với viên nang (đổi màu theo cùng đồng hồ) + ánh sáng chính trắng lạnh góc trên trái + tối góc + hạt nhiễu;
//   danh sách theo khoảng cách hàng tới tâm khung nhìn mà suy giảm độ trong suốt / cỡ chữ / làm mờ (độ sâu trường ảnh kiểu bánh xe cuộn), nhảy ở đầu nhịp kèm motion blur dọc.
// - Tiếng vọng thứ tư của lớp phần tử: bộ đếm “THEME 03 / 05” ở trên phải, năm chip màu ở dưới trái, đều treo vào cùng một số nguyên beat để đổi trạng thái.
//
// Bảng thời gian (30fps, tổng 140f):
//   0–16    vào: “Make it” và danh sách từ mờ thành rõ nổi lên, viên nang mở rộng theo chiều ngang (snappy)
//   16–30   đệm tĩnh (đẩy cảnh cực chậm 1.0→1.03 suốt cả đoạn), khán giả đọc rõ “đây là một danh sách”
//   30/48/66/84  bốn nhịp (BEAT_LEN 18f ≈ 100BPM): đầu nhịp 6f nhảy ease-out dốc + squash, 12f còn lại tĩnh
//   84–96   dư âm nhịp cuối: dòng khẩu hiệu “Your product, in motion.” nổi lên từng từ
//   96–140  hold: dừng ở poster trạng thái cuối “Make it yours.” vàng / xanh hải quân đậm
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { FONT, Grain, SpeedBlur, Vignette, mix, ramp, velocity, EASE } from '../../_fixtures/Polish';
import { SERIF, TextReveal, alpha } from '../../_fixtures/Look';
import { PITCH, BrandWordmark } from '../../_fixtures/Brand';

export const BEAT_STEP_LIST_THEME_CYCLE_DURATION = 140; // đệm 30f + 4 nhịp × 18f + hold sau nhịp cuối 38f

const ROW_H = 176;
const FS = 132; // cỡ chữ tính từ
const CY = 520; // hàng tâm khung nhìn (hơi cao hơn đường giữa khung hình, chừa chỗ cho chip màu / khẩu hiệu ở dưới)
// Phía trên đệm hai dòng, phía dưới đệm hai dòng từ chưa được chọn: lúc bắt đầu nhịp modern ở tâm, nhịp cuối dừng ở yours. phía dưới vẫn còn từ đệm
const WORDS = ['minimal', 'clean', 'modern', 'playful', 'expressive', 'bold', 'yours.', 'timeless', 'quiet'];
const START_IDX = 2; // modern

// Điểm nhịp: ~0.6s một nhịp = 18 frame
const BEAT_LEN = 18;
const FIRST_BEAT = 30;
const N_BEATS = 4;
const JUMP = 6; // cửa sổ nhảy: đầu nhịp 6f, 12f còn lại hoàn toàn tĩnh

// Dàn trang: “Make it” + viên nang cả khối căn giữa ngang theo độ rộng viên nang trung vị; độ rộng viên nang đi theo từ được chọn (nội suy cùng đồng hồ)
const PILL_H = 156;
const PAD_L = 64; // lề trái trong viên nang
const PAD_R = 76; // lề phải hơi lớn hơn (căn giữa thị giác: bên phải từ chữ thường có khoảng trống của thân chữ)
const LEAD_W = 470; // độ rộng chỗ giữ của “Make it”
const GAP = 34;
const MID_PILL = 560;
const LEFT = (1920 - (LEAD_W + GAP + MID_PILL)) / 2; // 428
const PILL_X = LEFT + LEAD_W + GAP; // 932
const WORD_X = PILL_X + PAD_L; // điểm bắt đầu căn trái trong viên nang
const MARGIN = 128; // lề an toàn của thông tin góc

// Hộp dàn chữ của từ: cao cả dòng, căn trái, căn giữa dọc (lớp danh sách ngoài và thấu kính viên nang dùng chung, đảm bảo hai lớp trùng từng pixel)
const wordBox: React.CSSProperties = {
  position: 'absolute', top: 0, height: ROW_H, display: 'flex', alignItems: 'center',
  fontSize: FS, lineHeight: 1, letterSpacing: '-0.035em', whiteSpace: 'nowrap', transformOrigin: '0% 50%',
};

// Font giao diện (ngăn xếp font hệ thống, ui-rounded không có hiệu lực trong Chrome, font tròn dùng Arial Rounded; thiếu font thì lùi về không chân)
const ROUNDED = `"Arial Rounded MT Bold", "SF Pro Rounded", ${FONT.sans}`;
const GEOMETRIC = `Futura, "Avenir Next", ${FONT.sans}`;

// ink = bề rộng chữ đo thực của từ được chọn (đo trên frame render 1080p, 132px), độ rộng viên nang = ink + lề trái phải
type Theme = { name: string; pill: string; bg: string; ink: string; inkW: number; font: React.CSSProperties };
// Trạng thái bắt đầu + bốn nhịp; nền kề nhau cùng độ sáng khác sắc độ (đều ≈ nền tối L6–9), màu viên nang và màu nền là cặp sáng tối đã phối sẵn
const THEMES: Theme[] = [
  { name: 'Bone', pill: '#ece6da', bg: '#15120f', ink: '#17130f', inkW: 425, font: { fontFamily: FONT.sans, fontWeight: 700 } },
  { name: 'Tangerine', pill: '#ff8a3d', bg: '#1d0e17', ink: '#260e03', inkW: 384, font: { fontFamily: ROUNDED, fontWeight: 700, letterSpacing: '-0.03em' } },
  { name: 'Iris', pill: '#9d8aff', bg: '#0f0d25', ink: '#120b36', inkW: 540, font: { fontFamily: SERIF, fontWeight: 600, fontStyle: 'italic', letterSpacing: '-0.02em' } },
  { name: 'Mint', pill: '#38d690', bg: '#06181a', ink: '#03150d', inkW: 376, font: { fontFamily: GEOMETRIC, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.01em' } },
  { name: 'Sun', pill: '#ffd43b', bg: '#0f1834', ink: '#1a1404', inkW: 352, font: { fontFamily: FONT.sans, fontWeight: 800 } },
];

// Nhảy trong nhịp: ease-out dốc (số mũ 3.2), hoàn thành trong 6 frame
const snap = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3.2);

const hex = (a: string) => [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
const mixRgb = (a: string, b: string, t: number) => {
  const pa = hex(a);
  const pb = hex(b);
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
};
const css = (c: number[], a = 1) => (a >= 1 ? `rgb(${c.join(',')})` : `rgba(${c.join(',')},${a.toFixed(3)})`);
const lighten = (c: number[], k: number) => c.map((v) => Math.round(v + (255 - v) * k));
const darken = (c: number[], k: number) => c.map((v) => Math.round(v * (1 - k)));

// Một đồng hồ: số nhịp đã kích hoạt + tiến độ trong nhịp (nhảy chỉ chiếm JUMP frame đầu nhịp) — cả ba kênh đều lấy giá trị từ đây
const clock = (frame: number) => {
  const raw = (frame - FIRST_BEAT) / BEAT_LEN;
  const beat = Math.min(N_BEATS, Math.max(0, Math.floor(raw) + 1));
  const beatStart = FIRST_BEAT + (beat - 1) * BEAT_LEN;
  const tInBeat = beat === 0 ? 1 : snap((frame - beatStart) / JUMP);
  const step = beat === 0 ? 0 : beat - 1 + tInBeat; // lượng bước liên tục
  return { beat, tInBeat, step, sinceBeat: beat === 0 ? 99 : frame - beatStart };
};

export const BeatStepListThemeCycle: React.FC = () => {
  const frame = useCurrentFrame();
  const { beat, tInBeat, step, sinceBeat } = clock(frame);

  // Ba kênh — 1) danh sách nhích lên một dòng
  const listY = -step * ROW_H;
  const vy = velocity((f) => -clock(f).step * ROW_H, frame); // px/frame, cấp cho motion blur

  // 2) viên nang / 3) màu nền: cùng một tInBeat cross-mix theo từng kênh
  const prev = THEMES[Math.max(0, beat - 1)];
  const now = THEMES[beat];
  const mixT = beat === 0 ? 1 : tInBeat;
  const pill = mixRgb(prev.pill, now.pill, mixT);
  const bg = mixRgb(prev.bg, now.bg, mixT);
  const bgColor = css(bg);
  const pillW = mix(prev.inkW, now.inkW, mixT) + PAD_L + PAD_R;

  // Viên nang squash khi vào vị trí: dọc 1.14→0.96→1, ngang ngược pha 0.97→1.01→1 (cảm giác bảo toàn thể tích), theo 6f đầu nhịp chạy xong
  const sy = beat === 0 ? 1 : interpolate(tInBeat, [0, 0.6, 1], [1.14, 0.96, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sx = beat === 0 ? 1 : interpolate(tInBeat, [0, 0.6, 1], [0.97, 1.01, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // Khoảnh khắc đón từ viên nang sáng lên + quầng sáng tăng một chút, 8f thu về theo hàm mũ
  const hit = beat === 0 ? 0 : Math.exp(-sinceBeat / 3.2);

  // Vào (0–16f): viên nang mở rộng theo chiều ngang, chữ từ mờ thành rõ
  const open = ramp(frame, 2, 16, EASE.snappy);
  const listIn = ramp(frame, 4, 18, EASE.out);

  // Đẩy cảnh cực chậm suốt đoạn (1.0→1.03, smooth đầu cuối không đột biến tốc độ)
  const cam = mix(1, 1.03, ramp(frame, 0, BEAT_STEP_LIST_THEME_CYCLE_DURATION, EASE.smooth));

  const listPos = START_IDX + step; // số hàng liên tục ứng với tâm khung nhìn

  // Dư âm nhịp cuối: khẩu hiệu nổi lên từng từ
  const LAST = FIRST_BEAT + (N_BEATS - 1) * BEAT_LEN;

  return (
    <AbsoluteFill style={{ background: bgColor, overflow: 'hidden', fontFamily: FONT.sans }}>
      {/* Nền: ánh sáng chính trắng lạnh góc trên trái + quầng sáng lớn cùng tông với viên nang (đổi màu theo cùng đồng hồ) */}
      <AbsoluteFill style={{
        background:
          `radial-gradient(ellipse 60% 70% at 62% ${(CY / 1080) * 100}%, ${css(pill, 0.2 + 0.06 * hit)} 0%, ${css(pill, 0.06)} 45%, ${css(pill, 0)} 75%),` +
          `radial-gradient(ellipse 55% 55% at 18% 0%, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 70%)`,
      }} />

      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${PILL_X}px ${CY}px` }}>
        {/* Danh sách từ (lớp ngoài viên nang): không chân thống nhất trắng tối, suy giảm theo khoảng cách hàng; nhảy ở đầu nhịp kèm motion blur dọc, frame tĩnh không gắn filter */}
        <SpeedBlur vx={0} vy={vy} amount={0.16} max={9}>
          <div style={{
            position: 'absolute', left: 0, right: 0, top: CY - ROW_H / 2 - START_IDX * ROW_H,
            transform: `translateY(${(listY + (1 - listIn) * 40).toFixed(2)}px)`,
          }}>
            {WORDS.map((w, i) => {
              const d = Math.abs(i - listPos); // cách tâm khung nhìn mấy hàng (giá trị liên tục)
              const op = Math.max(0, 0.42 - 0.15 * Math.max(0, d - 1)) * listIn;
              const sc = 1 - Math.min(0.14, 0.05 * Math.max(0, d - 0.5));
              const blur = Math.max(0, d - 1.2) * 3.5 + (1 - listIn) * 10;
              return (
                <div key={w} style={{ height: ROW_H, position: 'relative' }}>
                  <span style={{
                    ...wordBox, left: WORD_X, fontFamily: FONT.sans, fontWeight: 700,
                    color: `rgba(255,255,255,${op.toFixed(3)})`,
                    transform: `scale(${sc.toFixed(4)})`,
                    filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
                  }}>{w}</span>
                </div>
              );
            })}
          </div>
        </SpeedBlur>

        {/* Viên nang cố định ở giữa = thấu kính: danh sách cuộn bên dưới, trong viên nang là bản sao cắt của cùng danh sách (chữ tối + font giao diện của từ đó),
            khoảnh khắc từ vượt qua mép viên nang mới đổi màu chữ / font — về thị giác “viên nang nhảy xuống dòng sau để đón từ mới” */}
        <div style={{
          position: 'absolute', left: PILL_X, top: CY - PILL_H / 2, width: pillW, height: PILL_H,
          transformOrigin: '0% 50%', transform: `scale(${(sx * mix(0.55, 1, open)).toFixed(4)}, ${sy.toFixed(4)})`,
          opacity: Math.min(1, open * 2.5), borderRadius: PILL_H / 2, overflow: 'hidden',
          background: `linear-gradient(180deg, ${css(lighten(pill, 0.16 + 0.07 * hit))} 0%, ${css(lighten(pill, 0.03 * hit))} 50%, ${css(darken(pill, 0.1))} 100%)`,
          boxShadow: [
            'inset 0 2px 0 rgba(255,255,255,0.5)',
            'inset 0 -3px 8px rgba(0,0,0,0.12)',
            '0 3px 6px rgba(0,0,0,0.35)',
            `0 30px 90px -20px ${css(pill, 0.5 + 0.25 * hit)}`,
            `0 0 ${(40 + 60 * hit).toFixed(1)}px ${css(pill, 0.18 + 0.2 * hit)}`,
          ].join(', '),
        }}>
          <SpeedBlur vx={0} vy={vy} amount={0.16} max={9}>
            <div style={{
              position: 'absolute', left: 0, right: 0, top: PILL_H / 2 - ROW_H / 2 - START_IDX * ROW_H,
              transform: `translateY(${listY.toFixed(2)}px)`,
            }}>
              {WORDS.map((w, i) => {
                const k = i - START_IDX;
                const th = k >= 0 && k < THEMES.length ? THEMES[k] : null;
                return (
                  <div key={w} style={{ height: ROW_H, position: 'relative' }}>
                    <span style={{
                      ...wordBox, left: PAD_L, fontFamily: FONT.sans, fontWeight: 700, ...(th ? th.font : null),
                      color: th ? th.ink : THEMES[0].ink, opacity: Math.min(1, open * 2),
                    }}>{w}</span>
                  </div>
                );
              })}
            </div>
          </SpeedBlur>
          {/* Ánh sáng đỉnh viên nang: một vệt sáng mềm sát mép trên, đè lên chữ để chữ “nằm trong viên nang” */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: PILL_H * 0.45, background: 'linear-gradient(rgba(255,255,255,0.18), rgba(255,255,255,0))', pointerEvents: 'none' }} />
        </div>

        {/* “Make it”: mỏ neo đứng yên, nét mảnh + căn phải sát viên nang */}
        <div style={{
          position: 'absolute', left: LEFT, width: LEAD_W, top: CY - FS * 0.62, textAlign: 'right',
          fontSize: FS, fontWeight: 300, letterSpacing: '-0.035em', lineHeight: 1.2, color: 'rgba(255,255,255,0.94)',
          whiteSpace: 'nowrap',
        }}>
          <TextReveal text="Make it" by="word" variant="blur" start={2} each={16} gap={4} />
        </div>
      </AbsoluteFill>

      {/* Làm mờ mép trên dưới khung nhìn: màu đồng bộ thời gian thực với bgColor, đổi nền không lộ lỗi */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: `linear-gradient(${bgColor} 34%, ${css(bg, 0)})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: `linear-gradient(${css(bg, 0)}, ${bgColor} 62%)` }} />

      {/* Thanh trên: brand + đếm giao diện (treo vào cùng số nguyên beat, đầu nhịp 6f cuộn dọc một ô) */}
      <div style={{ position: 'absolute', left: MARGIN, top: 96, opacity: ramp(frame, 0, 12, EASE.out) }}>
        <BrandWordmark size={30} markScale={1.6} gap={14} tone="dark" />
      </div>
      <div style={{
        position: 'absolute', right: MARGIN, top: 98, display: 'flex', alignItems: 'baseline', gap: 18,
        opacity: ramp(frame, 0, 12, EASE.out), fontVariantNumeric: 'tabular-nums',
      }}>
        <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.5)' }}>THEME</span>
        <span style={{ display: 'inline-block', height: 38, overflow: 'hidden', fontFamily: FONT.mono, fontSize: 32, fontWeight: 500, color: '#fff' }}>
          <span style={{ display: 'block', transform: `translateY(${(-(beat - 1 + (beat === 0 ? 1 : tInBeat)) * 38).toFixed(2)}px)` }}>
            {THEMES.map((_, k) => <span key={k} style={{ display: 'block', height: 38, lineHeight: '38px' }}>{String(k + 1).padStart(2, '0')}</span>)}
          </span>
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 32, color: 'rgba(255,255,255,0.4)' }}>/ 05</span>
      </div>

      {/* Dưới trái: năm chip màu, giao diện hiện tại phóng to + khoanh vòng (đổi trạng thái theo số nguyên beat, đầu nhịp 6f nảy vào vị trí) */}
      <div style={{ position: 'absolute', left: MARGIN, top: 900, display: 'flex', alignItems: 'center', gap: 22 }}>
        {THEMES.map((t, k) => {
          const cur = k === beat;
          const pop = cur ? (beat === 0 ? 1 : interpolate(tInBeat, [0, 0.6, 1], [0.7, 1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })) : 1;
          const appear = ramp(frame, 6 + k * 2, 12, EASE.overshoot);
          return (
            <div key={t.name} style={{
              width: 46, height: 46, borderRadius: 23, background: t.pill,
              transform: `scale(${((cur ? 1 : 0.62) * pop * appear).toFixed(4)})`, opacity: cur ? 1 : k < beat ? 0.55 : 0.32,
              boxShadow: cur ? `0 0 0 5px ${bgColor}, 0 0 0 7px rgba(255,255,255,0.85), 0 0 30px ${alpha(t.pill, 0.6)}` : 'none',
            }} />
          );
        })}
        <span style={{
          marginLeft: 18, fontSize: 32, fontWeight: 600, color: 'rgba(255,255,255,0.88)', letterSpacing: '-0.01em',
          opacity: ramp(frame, 8, 12, EASE.out),
        }}>{now.name}</span>
      </div>

      {/* Dư âm nhịp cuối: khẩu hiệu nổi lên từng từ, căn phải theo mép phải viên nang */}
      <div style={{
        position: 'absolute', right: MARGIN, top: 896, fontSize: 40, fontWeight: 500,
        color: 'rgba(255,255,255,0.72)', letterSpacing: '-0.015em', whiteSpace: 'nowrap',
      }}>
        <TextReveal text={PITCH.en.taglines[5]} by="word" variant="rise" start={LAST + 6} each={16} gap={3} />
      </div>

      <Vignette strength={0.5} inner={0.42} color="#020306" />
      <Grain opacity={0.09} blend="soft-light" />
    </AbsoluteFill>
  );
};
