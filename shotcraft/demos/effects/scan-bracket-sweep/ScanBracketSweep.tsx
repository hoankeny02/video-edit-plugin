// scan-bracket-sweep — Dải sáng quét trong ngoặc ngắm Scan Bracket (bản chốt của motion-lab chuyển sang Remotion gốc)
// Tài liệu bật vào giữa khung hình, bốn góc hạ xuống ngoặc ngắm hình chữ L (dịch vào trong 8px), rồi một dải sáng quét mang theo
// vệt gradient hướng về phía đến, quét qua lại 5 lượt trên tài liệu, hai đầu chậm giữa nhanh, bản thân tài liệu hoàn toàn đứng yên.
// Toạ độ thiết kế 480×270 (DesignStage raster="zoom": chữ nhỏ của tài liệu được raster theo kích thước video thành phẩm, không bị nhoè).
//
// Nâng chất cảm: thanh xám khung xương được đổi thành bảng chi tiết chất lượng xuất bản — danh sách storyboard của video promo brand mẫu (tiêu đề / thông tin meta / 4 cột 7 hàng / tổng);
// dải sáng từ "đường đen + vệt bùn xám" đổi thành ánh quét chàm — lõi sáng mảnh + quầng mềm + vệt màu multiply,
// độ dài vệt co giãn theo tốc độ quét (khi dừng cuối lượt thu về 0, đổi hướng không còn "bật" nhảy sang phía bên kia);
// hàng bảng mà dải sáng đi qua được chiếu sáng nhẹ (ánh sáng đang đọc, tài liệu không động); ngoặc đổi thành nét đầu tròn kèm một lần vượt đà nhẹ khi hạ vị trí;
// nền đổi thành nền sáng mềm + hạt nhiễu, tài liệu có hai lớp bóng siết lại theo lúc hạ vị trí.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';
import { Backdrop, EASE, FONT, Grain, softShadow } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

export const SCAN_BRACKET_SWEEP_DURATION = 150; // 5000ms @30fps

// — Màu: INK lo ngoặc và chữ thân, SCAN là màu sáng duy nhất (lõi dải sáng / quầng / vệt dùng chung, đổi skin chỉ sửa hai cái này) —
const INK = '#16171c'; // gần đen ngả lạnh (thay cho đen thuần)
const SCAN = '91,99,211'; // ánh quét chàm (thành phần rgb, tiện ghép alpha)
const INK2 = '#5d5f66';
const INK3 = '#9b9da3';
const HAIR = 'rgba(20,22,28,0.09)';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const inOutSin = (x: number) => 0.5 - Math.cos(Math.PI * clamp01(x)) / 2;

// Hình học tài liệu: tài liệu 300×178 căn giữa trong canvas cố định 440×240
const DW = 300;
const DH = 178;
const DX = (440 - DW) / 2;
const DY = (240 - DH) / 2;

// Cột bảng: dùng lại lưới 4 cột của khung xương gốc (đệm trái phải 14, khoảng cách cột 10)
const COLS = 4;
const COL_W = (DW - 28 - (COLS - 1) * 10) / COLS;
const colX = (c: number) => 14 + c * (COL_W + 10);
// Danh sách storyboard: cảnh / thẻ công thức / điểm vào / số frame (điểm vào = cộng dồn số frame các cảnh trước @30fps, tổng 828f = 27.6 s)
const HEAD = ['Shot', 'Recipe', 'Cue', 'Frames'];
const ROWS: [string, string, string, string][] = [
  ['Cold open', 'Text mask', '0:00', '96 f'],
  ['Hero reveal', 'Spotlight', '0:03', '120 f'],
  ['Feature tour', 'Graze tour', '0:07', '150 f'],
  ['Data beat', 'Riso hit', '0:12', '120 f'],
  ['Workbench', 'Crash zoom', '0:16', '90 f'],
  ['Gallery pass', 'Flyover', '0:19', '144 f'],
  ['Logo sting', 'Brand snap', '0:24', '108 f'],
];
const ROW_TOP = 58; // đỉnh hàng đầu (khớp khoảng hàng 13 của khung xương gốc)
const ROW_H = 13;

// Ngoặc ngắm bốn góc: mở rộng ra ngoài −7, cánh dài 34 (cả nét là 36), chữ L đầu tròn 1.6px
const CS = 36;
const CORNERS = [
  { left: -8, top: -8, d: 'M1 35V1h34', dx: 1, dy: 1 },
  { left: DW + 8 - CS, top: -8, d: 'M1 1h34v34', dx: -1, dy: 1 },
  { left: DW + 8 - CS, top: DH + 8 - CS, d: 'M35 1v34H1', dx: -1, dy: -1 },
  { left: -8, top: DH + 8 - CS, d: 'M35 35H1V1', dx: 1, dy: -1 },
];

const PASSES = 5;
const TAIL = 82; // độ dài vệt tối đa (lúc tốc độ đỉnh)

// Vị trí quét (y trong tài liệu, 0→DH) và hướng: hàm thuần của t, tiện tính tốc độ
const scanAt = (t: number) => {
  const sp = seg(t, 0.17, 0.95, E.linear);
  const raw = sp * PASSES;
  const pi = Math.min(PASSES - 1, Math.floor(raw));
  const local = clamp01((raw - pi) / 0.88); // 12% cuối mỗi lượt dừng hoàn toàn
  const dir = pi % 2 === 0 ? 1 : -1;
  const prog = inOutSin(local);
  return { y: dir > 0 ? prog * DH : DH - prog * DH, dir };
};

export const ScanBracketSweep: React.FC = () => {
  const t = useT();
  const dt = 1 / (SCAN_BRACKET_SWEEP_DURATION - 1); // t ứng với một frame

  // Tài liệu bật vào: scale 0.86→1 (snappy), độ trong suốt dp*3 đầy sớm — "có mặt" trước rồi mới "vững"
  const dp = seg(t, 0, 0.11, EASE.snappy);
  const elev = lerp(dp, 22, 6);

  // Quét: vị trí + tốc độ (độ dài vệt theo tốc độ, chỗ dừng cuối lượt thu về 0)
  const { y, dir } = scanAt(t);
  const speed = Math.abs(scanAt(t + dt / 2).y - scanAt(t - dt / 2).y); // px thiết kế/frame
  const PEAK = (DH * Math.PI) / 2 / (((0.78 * SCAN_BRACKET_SWEEP_DURATION) / PASSES) * 0.88);
  const sNorm = clamp01(speed / PEAK);
  const tail = TAIL * Math.pow(sNorm, 0.75);
  // Dải sáng hiện dần (0.16–0.20) tắt dần (0.93–0.99)
  const clipOp = seg(t, 0.16, 0.2) * (1 - seg(t, 0.93, 0.99));

  // Hàng sáng lên: lõi sáng càng gần tâm hàng càng sáng (hàm không gian thuần, bản thân tài liệu không động)
  const lit = (cy: number) => clipOp * Math.exp(-Math.pow((y - cy) / 7, 2));

  const cell = (txt: string, c: number, top: number, style: React.CSSProperties) => (
    <div
      style={{
        position: 'absolute',
        top,
        left: colX(c),
        width: COL_W,
        textAlign: c === 3 ? 'right' : 'left',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        ...style,
      }}
    >
      {txt}
    </div>
  );

  return (
    <AbsoluteFill>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.3 }} accent="#5b63d3" grain={0} vignette={0.16} />
      <DesignStage bg="transparent" raster="zoom">
        {/* Canvas cố định 440×240, căn giữa trong toạ độ thiết kế 480×270 */}
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 440, height: 240, margin: '-120px 0 0 -220px' }}>
          {/* holder: container định vị dùng chung cho tài liệu + dải sáng + ngoặc */}
          <div style={{ position: 'absolute', left: DX, top: DY, width: DW, height: DH }}>
            {/* Thẻ tài liệu: đường mảnh như sợi tóc + highlight trong ở trên + hai lớp bóng siết lại theo lúc hạ vị trí */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, #ffffff 0%, #fcfcfb 100%)',
                borderRadius: 10,
                boxShadow: `inset 0 0 0 0.3px ${HAIR}, inset 0 0.4px 0 rgba(255,255,255,0.9), ${softShadow(elev / 4, { strength: 1.1 })}`,
                overflow: 'hidden',
                transformOrigin: '50% 50%',
                transform: `scale(${lerp(dp, 0.86, 1)})`,
                opacity: clamp01(dp * 3),
                fontFamily: FONT.sans,
                color: INK,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {/* Đầu trang: biểu tượng tài liệu + tiêu đề + chip số trang */}
              <svg style={{ position: 'absolute', left: 14, top: 10.5 }} width={9} height={11} viewBox="0 0 9 11">
                <path d="M1 .5h4.6L8.5 3.4V10a.5.5 0 0 1-.5.5H1A.5.5 0 0 1 .5 10V1A.5.5 0 0 1 1 .5z" fill="#eef0fb" stroke={`rgb(${SCAN})`} strokeWidth={0.6} />
                <path d="M5.5.6v2.9h2.9" fill="none" stroke={`rgb(${SCAN})`} strokeWidth={0.6} />
              </svg>
              <div style={{ position: 'absolute', left: 27, top: 11, fontSize: 8.6, fontWeight: 650, letterSpacing: '-0.01em', lineHeight: 1 }}>
                Launch Film — Shot List
              </div>
              <div style={{ position: 'absolute', left: 27, top: 23, fontSize: 5.4, color: INK2, lineHeight: 1, letterSpacing: '-0.01em' }}>
                {BRAND.name} · Storyboard v3 · 1080p · 30 fps
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: 14,
                  top: 12,
                  padding: '2px 4.5px',
                  borderRadius: 4,
                  background: '#f3f3f1',
                  boxShadow: `inset 0 0 0 0.3px ${HAIR}`,
                  fontFamily: FONT.mono,
                  fontSize: 4.6,
                  color: INK2,
                  letterSpacing: '0.04em',
                  lineHeight: 1,
                }}
              >
                7 SHOTS · 0:28
              </div>
              <div style={{ position: 'absolute', left: 14, right: 14, top: 36, height: 0.3, background: HAIR }} />

              {/* Đầu bảng */}
              {HEAD.map((h, c) =>
                cell(h.toUpperCase(), c, 44, { fontSize: 4.5, fontWeight: 600, color: INK3, letterSpacing: '0.07em' }),
              )}
              <div style={{ position: 'absolute', left: 14, right: 14, top: 52.5, height: 0.3, background: HAIR }} />

              {/* Hàng chi tiết: lõi sáng đi qua thì cả hàng được chiếu sáng nhẹ */}
              {ROWS.map((row, r) => {
                const top = ROW_TOP + r * ROW_H;
                const L = lit(top + 3);
                return (
                  <React.Fragment key={r}>
                    <div
                      style={{
                        position: 'absolute',
                        left: 8,
                        right: 8,
                        top: top - 3.5,
                        height: ROW_H - 1,
                        borderRadius: 3,
                        background: `rgba(${SCAN},${(L * 0.09).toFixed(3)})`,
                      }}
                    />
                    {row.map((v, c) =>
                      cell(v, c, top, {
                        fontSize: 5.6,
                        letterSpacing: '-0.012em',
                        fontWeight: c === 0 || c === 3 ? 520 : 420,
                        color: c === 0 || c === 3 ? INK : INK2,
                      }),
                    )}
                  </React.Fragment>
                );
              })}

              {/* Tổng */}
              <div style={{ position: 'absolute', left: 14, right: 14, top: 151, height: 0.3, background: HAIR }} />
              {cell('Runtime', 0, 158, { fontSize: 5.6, fontWeight: 600 })}
              {cell('30 fps', 2, 158, { fontSize: 5.6, color: INK2 })}
              {cell('828 f · 27.6 s', 3, 157.2, { fontSize: 7, fontWeight: 680, letterSpacing: '-0.01em' })}
            </div>

            {/* Dải sáng quét (cắt trong cùng bo góc 10px của tài liệu): lõi sáng mảnh + quầng mềm + vệt màu hướng về phía đến */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 10,
                overflow: 'hidden',
                pointerEvents: 'none',
                opacity: clipOp,
              }}
            >
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 0, transform: `translateY(${y.toFixed(3)}px)` }}>
                {/* Vệt: multiply "nhuộm" bảng thành màu sáng; độ dài co giãn theo tốc độ, đi xuống thì vệt ở trên, đi lên thì vệt ở dưới */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: tail,
                    top: dir > 0 ? -tail : 0,
                    mixBlendMode: 'multiply',
                    background:
                      dir > 0
                        ? `linear-gradient(180deg, rgba(${SCAN},0) 0%, rgba(${SCAN},0.06) 55%, rgba(${SCAN},0.2) 100%)`
                        : `linear-gradient(0deg, rgba(${SCAN},0) 0%, rgba(${SCAN},0.06) 55%, rgba(${SCAN},0.2) 100%)`,
                  }}
                />
                {/* Quầng mềm: quầng hẹp đối xứng hai bên lõi sáng */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: -5,
                    height: 10,
                    background: `linear-gradient(180deg, rgba(${SCAN},0) 0%, rgba(${SCAN},0.22) 50%, rgba(${SCAN},0) 100%)`,
                  }}
                />
                {/* Lõi sáng: đường chàm 1.2px, chỗ giữa tăng sáng thành trắng nóng */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: -0.6,
                    height: 1.2,
                    background: `linear-gradient(90deg, rgba(${SCAN},0.55) 0%, rgb(${SCAN}) 18%, #8f95ff 50%, rgb(${SCAN}) 82%, rgba(${SCAN},0.55) 100%)`,
                    boxShadow: `0 0 2.5px rgba(${SCAN},0.75)`,
                  }}
                />
              </div>
            </div>

            {/* Ngoặc ngắm bốn góc: hạ vị trí so le, từ ngoài 8px vượt đà nhẹ một lần rồi thu vào */}
            {CORNERS.map((c, i) => {
              const t0 = 0.08 + i * 0.022;
              const a = seg(t, t0, t0 + 0.03); // độ trong suốt đến trước
              const p = EASE.overshoot(clamp01((t - t0) / 0.055)); // dịch chuyển kèm ~8% vượt đà
              const off = (1 - p) * 8;
              return (
                <svg
                  key={i}
                  width={CS}
                  height={CS}
                  viewBox={`0 0 ${CS} ${CS}`}
                  style={{
                    position: 'absolute',
                    left: c.left,
                    top: c.top,
                    overflow: 'visible',
                    opacity: a,
                    transform: `translate(${(-off * c.dx).toFixed(3)}px,${(-off * c.dy).toFixed(3)}px)`,
                  }}
                >
                  <path d={c.d} fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              );
            })}
          </div>
        </div>
      </DesignStage>
      <Grain opacity={0.045} />
    </AbsoluteFill>
  );
};
