// crash-zoom đẩy nhanh (bản nảy lại, thiết kế lại lần hai) — toàn cảnh trang projects thật đập một nhịp xuống cận cảnh card4.
// Thủ pháp không đổi: hold toàn cảnh → kéo lùi chuẩn bị → đẩy nhanh 6f ease-in mạnh (đỉnh tốc độ rơi đúng frame đến nơi) → một lần vượt quá thấy được rồi nảy lại và dừng.
//
// Quyết định thiết kế
// - look: ember (đen ấm + cam). Ảnh chụp bản thân là trang màu giấy trắng ấm, đặt vào sân khấu đen ấm giống như một màn hình được đèn rọi chiếu sáng:
//   toàn cảnh là "sản phẩm đặt trên sân khấu" — cửa sổ trình duyệt hơi ngả ra sau (rotateX 11°), phía sau một vòng đèn nền cam phác viền,
//   mặt đất dưới chân phản chiếu; đẩy nhanh đồng thời kéo thẳng góc ngả, đến nơi là cận cảnh nhìn chính diện (Q6: thẻ cần đọc thì nhìn chính diện).
// - Báo trước mục tiêu: trước nhịp đẩy nhanh, bốn nhãn góc cam từ khung lớn siết lại khoá card4 ("nhìn cái này" được điểm danh ngay trong toàn cảnh),
//   nhãn góc treo trong toạ độ trang, sau khi đẩy nhanh tự nhiên thành khung ngắm của thẻ cận cảnh — từ toàn cảnh đến cận cảnh là cùng một đường nhìn.
// - Dừng: trang xung quanh ép thành đen ấm (đèn rọi), thẻ mục tiêu nổi lên + ánh viền cam; frame đến nơi có một cú loé phơi sáng ấm (suy giảm 8f).
//   Sau đó camera làm một lần "đi theo" — dịch mượt sang trái để thẻ vào vị trí vàng bên trái, cột phải vào một nhóm số liệu cỡ lớn (văn án đi kèm, dữ liệu hư cấu).
// - Texture ảnh chụp được giữ (Q1: trang sẵn có của sản phẩm); card4 dùng texture độ nét cao 4x phủ lên đúng vị trí, cận cảnh không nhoè chữ (Q2).
//
// Bảng thời gian (30fps, 132f)
//   0–34   hold toàn cảnh: cửa sổ đã có trong khung, ngả ra sau 13°→11°, zoom 0.70→0.72 đẩy gần rất chậm (smooth, máy sống nhưng không lắc)
//   14–30  khoá: bốn nhãn góc từ mở rộng 150px siết về cách ngoài thẻ 14px (snappy 16f), hiện rõ 4f
//   34–40  chuẩn bị: zoom lùi ~4%, góc ngả ra sau sâu thêm 1.5°, nhãn góc đồng bộ mở rộng một hơi thở (tích lực)
//   40–46  đẩy nhanh 6f: ease-in mạnh trong không gian log 0.69→2.48, góc ngả ra sau về 0 cùng đường cong, vị trí màn hình của thẻ mục tiêu thu đơn điệu về tâm khung hình
//          — chỉ đoạn này thêm motion blur lấy mẫu theo thời gian (màn trập ≈200°, khoảng cách subframe ≤6px, trần 44, mỗi lớp bù thêm blur nhẹ theo khoảng cách để xoá vang vọng)
//   46–58  nảy lại: cosin tắt dần 2.48→2.34, một lần nảy thấy được, hơi lún xuống rồi khô lại; từ frame đến nơi có loé phơi sáng ấm suy giảm 8f
//   47–64  điểm danh: xung quanh tối xuống 86% (đen ấm), thẻ nổi lên + ánh viền (đường out 16f)
//   56–78  đi theo: camera dịch mượt sang trái 320px (swift 22f), thẻ rơi vào vị trí vàng bên trái
//   68–108 số liệu cột phải: tiêu đề nhỏ → số lớn từng ký tự nhô lên từ dưới vạch → đường kẻ mảnh → hai dòng chú thích (lệch nhịp 3–4f);
//          điểm bắt đầu tối đi của cột phải chạy theo mép phải của thẻ, không đè lên nhân vật chính
//   108–131 hold 24f: đẩy gần rất chậm 1→1.015 + ánh sáng thở, frame cuối là một poster hoàn chỉnh
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import layout from '../../_textures/live-layout.json';
import { Dust, LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { EASE, FONT, Vignette, mix, ramp, softShadow } from '../../_fixtures/Polish';

export const CRASHZOOM_DUR = 132;

const L = LOOKS.ember;
const CARD = layout.projects.cards[3];
const TARGET = { cx: CARD.x + CARD.w / 2, cy: CARD.y + CARD.h / 2 }; // ≈ (960, 772) toạ độ trang
const CARD_R = 8.5; // bo góc thẻ trong ảnh chụp (px trang)

// Khung nhìn cửa sổ trình duyệt trong toạ độ trang (trang rộng 1920, vùng nội dung 408–1512): hai bên mỗi bên chừa một đoạn mép trang,
// mép dưới lấy đến 1060 — khi cận cảnh mép dưới cửa sổ phải nằm ngoài khung (ở 2.34x rơi vào khoảng y≈1220 của màn hình)
const WIN = { x: 220, y: 0, w: 1480, h: 1060 };
const CHROME = 54; // chiều cao thanh tiêu đề cửa sổ (px trang)
const WIN_R = 18;
const WIN_C = { x: WIN.x + WIN.w / 2, y: (WIN.y - CHROME + WIN.y + WIN.h) / 2 }; // tâm hình học của cửa sổ

const PUSH = 40; // điểm bắt đầu đẩy nhanh
const HIT = 46; // frame đến nơi (đẩy nhanh 6f)
const PEAK = 2.48; // đỉnh đạt được khi đẩy nhanh (cao hơn khi dừng 6%, cận trên của "biên độ nảy lại 3–6%" trong bảng tham số thẻ)
const REST = 2.34; // hệ số phóng khi dừng sau nảy lại (thẻ ≈ 836×730, chiếm 68% chiều cao khung)
const SHIFT = 56; // điểm bắt đầu dịch sang trái đi theo (nảy lại đã khô lại ở ~56f)
const CARD_X_END = 640; // x màn hình của tâm thẻ sau khi đi theo

// Camera: zoom (px trang → px màn hình), vị trí màn hình sx/sy của tâm thẻ mục tiêu, góc ngả ra sau tilt.
// Nội suy bằng "vị trí màn hình của thẻ mục tiêu" chứ không phải tâm camera: khi đẩy nhanh mục tiêu thu đơn điệu về tâm khung hình, không bị văng ra rồi quay lại.
const camAt = (f: number) => {
  const settle = ramp(f, 0, 34, EASE.smooth);
  const wind = ramp(f, 34, 6, EASE.smooth);
  const z0 = mix(0.7, 0.72, settle) * mix(1, 0.96, wind);
  const tilt0 = mix(13, 11, settle) + 1.5 * wind;
  // vị trí màn hình của thẻ mục tiêu khi toàn cảnh (tâm hình học cửa sổ → màn hình (960,540))
  const wideSx = 960 + (TARGET.cx - WIN_C.x) * z0;
  const wideSy = 540 + (TARGET.cy - WIN_C.y) * z0;
  let zoom = z0;
  let k = 0; // 0 = bố cục toàn cảnh, 1 = mục tiêu ở giữa
  if (f >= PUSH && f < HIT) {
    const p = ramp(f, PUSH, HIT - PUSH, EASE.exit);
    zoom = Math.exp(mix(Math.log(z0), Math.log(PEAK), p)); // không gian log: về cảm nhận thì tốc độ tiến tăng đều
    k = p;
  } else if (f >= HIT) {
    const t = f - HIT;
    zoom = REST + (PEAK - REST) * Math.exp(-t / 2.2) * Math.cos((Math.PI * t) / 5.2);
    zoom *= 1 + 0.015 * ramp(f, 96, 35, EASE.smooth); // đoạn cuối đẩy gần rất chậm, khung hình sống
    k = 1;
  }
  const tilt = f >= PUSH ? tilt0 * (1 - ramp(f, PUSH, HIT - PUSH, EASE.exit)) : tilt0;
  const shift = ramp(f, SHIFT, 22, EASE.swift);
  const sx = mix(wideSx, mix(960, CARD_X_END, shift), k);
  const sy = mix(wideSy, 540, k);
  return { zoom, sx, sy, tilt };
};

// Cả thế giới ở một tư thế camera (cửa sổ + trang + nhãn góc), dùng lại cho các subframe của motion blur
const World: React.FC<{ f: number; lift: number; lock: number; breath: number }> = ({ f, lift, lock, breath }) => {
  const { zoom, sx, sy, tilt } = camAt(f);
  const tx = sx - TARGET.cx * zoom;
  const ty = sy - TARGET.cy * zoom;
  // nhãn góc: lượng mở rộng do tiến độ khoá và hơi thở chuẩn bị quyết định; độ dày nét tính ngược theo zoom, trên màn hình không đổi 3px
  const pad = mix(150, 14, lock) + 8 * breath;
  const sw = 3 / zoom;
  const arm = 34 / Math.max(1, zoom * 0.7);
  const bx = CARD.x - pad, by = CARD.y - pad, bw = CARD.w + pad * 2, bh = CARD.h + pad * 2;
  const tilted = tilt > 0.01;
  return (
    <AbsoluteFill style={tilted ? { perspective: 2600, perspectiveOrigin: '50% 40%' } : undefined}>
      <AbsoluteFill style={tilted ? { transform: `rotateX(${tilt.toFixed(3)}deg)`, transformOrigin: '50% 60%' } : undefined}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1200, transformOrigin: '0 0', transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${zoom.toFixed(5)})` }}>
          {/* cửa sổ: thanh tiêu đề + viewport, bóng đôi hai lớp tối có sắc độ + mép trên đón sáng */}
          <div
            style={{
              position: 'absolute', left: WIN.x, top: WIN.y - CHROME, width: WIN.w, height: WIN.h + CHROME, borderRadius: WIN_R, overflow: 'hidden',
              background: '#f9f6f1',
              boxShadow: `0 0 0 1px ${alpha('#ffd9bf', 0.22)}, 0 40px 90px -10px rgba(5,1,0,0.75), 0 12px 30px rgba(5,1,0,0.5)`,
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: CHROME, background: 'linear-gradient(180deg, #f1ebe2, #e9e2d7)', borderBottom: '1px solid rgba(60,40,20,0.12)' }}>
              {['#ef6a5b', '#f2be4f', '#5fc35a'].map((c, i) => (
                <div key={c} style={{ position: 'absolute', left: 24 + i * 24, top: 20, width: 14, height: 14, borderRadius: 7, background: c, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)' }} />
              ))}
              <div style={{ position: 'absolute', left: WIN.w / 2 - 210, top: 12, width: 420, height: 30, borderRadius: 9, background: 'rgba(255,255,255,0.7)', boxShadow: 'inset 0 0 0 1px rgba(60,40,20,0.1)', fontFamily: FONT.sans, fontSize: 15, color: '#8a7a68', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.01em' }}>
                localhost:3000/projects
              </div>
            </div>
            <div style={{ position: 'absolute', left: 0, top: CHROME, width: WIN.w, height: WIN.h, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: -WIN.x, top: -WIN.y, width: 1920, height: layout.projects.pageH }}>
                <Img src={staticFile('textures/live/projects-full.png')} style={{ position: 'absolute', width: 1920 }} />
                {/* điểm danh: quanh thẻ một vòng bóng đổ spread cực lớn làm mặt nạ, xung quanh ép thành đen ấm; thẻ mục tiêu sinh bóng nổi lên */}
                {lift > 0.001 && (
                  <div
                    style={{
                      position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: CARD_R,
                      boxShadow: `0 0 0 4000px rgba(14,6,2,${(0.86 * lift).toFixed(3)}), ${softShadow(14 * lift, { color: '#050100', strength: 2.4 })}`,
                    }}
                  />
                )}
                {/* thẻ mục tiêu độ nét cao phủ lên đúng vị trí, sau khi phóng to chữ vẫn sắc (Q2) */}
                <Img src={staticFile('textures/live/card4-hires.png')} style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: CARD_R }} />
                {/* ánh viền: hiệu ứng sáng duy nhất của nhân vật chính, chạy sát bo góc (Q4) */}
                {lift > 0.001 && (
                  <div
                    style={{
                      position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: CARD_R, pointerEvents: 'none',
                      boxShadow: `0 0 0 ${(1.2 / zoom).toFixed(3)}px ${alpha(L.accent, 0.85 * lift)}, 0 0 ${(26 / zoom).toFixed(2)}px ${alpha(L.accent, 0.45 * lift)}`,
                    }}
                  />
                )}
                {/* nhãn góc khoá (toạ độ trang): trong toàn cảnh siết lại điểm danh, trong cận cảnh thành khung ngắm */}
                {lock > 0.001 && (
                  <svg
                    width={bw + 40} height={bh + 40} viewBox={`${bx - 20} ${by - 20} ${bw + 40} ${bh + 40}`}
                    style={{ position: 'absolute', left: bx - 20, top: by - 20, overflow: 'visible', opacity: Math.min(1, lock * 4) * (1 - 0.35 * lift) }}
                  >
                    <g fill="none" stroke={L.accent} strokeWidth={sw} strokeLinecap="square">
                      <path d={`M${bx} ${by + arm} V${by} H${bx + arm}`} />
                      <path d={`M${bx + bw - arm} ${by} H${bx + bw} V${by + arm}`} />
                      <path d={`M${bx + bw} ${by + bh - arm} V${by + bh} H${bx + bw - arm}`} />
                      <path d={`M${bx + arm} ${by + bh} H${bx} V${by + bh - arm}`} />
                    </g>
                  </svg>
                )}
              </div>
            </div>
            {/* mép trên đón sáng: mép trên cửa sổ một đường highlight bên trong màu ấm */}
            <div style={{ position: 'absolute', inset: 0, borderRadius: WIN_R, boxShadow: `inset 0 1px 0 ${alpha('#fff4e8', 0.9)}`, pointerEvents: 'none' }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Chồng đều trọng số trong cửa sổ màn trập: lớp thứ i có độ đục 1/(i+1), hợp thành over từng lớp thì đúng bằng trung bình cộng.
// Số subframe thích ứng theo dịch chuyển của frame này: số pixel mép khung hình đi qua trong cửa sổ màn trập / 6px, trần 44.
const SHUTTER = 0.55; // frame (≈ màn trập 200°)
const samplesAt = (f: number) => {
  const a = camAt(f), b = camAt(f - SHUTTER);
  const edge = Math.abs(a.zoom - b.zoom) * 1100 + Math.hypot(a.sx - b.sx, a.sy - b.sy) + Math.abs(a.tilt - b.tilt) * 30;
  return Math.max(1, Math.min(44, Math.ceil(edge / 6)));
};
// Khoảng cách subframe (px màn hình) → mỗi lớp bù thêm một chút blur đẳng hướng, xoá vang vọng rời rạc thành vệt kéo liên tục (chữ nhỏ của trang chỉ cao ~14px,
// khoảng cách vang vọng 6px thì mắt thường vẫn đếm được số lớp)
const smearAt = (f: number, n: number) => {
  const a = camAt(f), b = camAt(f - SHUTTER);
  const edge = Math.abs(a.zoom - b.zoom) * 1100 + Math.hypot(a.sx - b.sx, a.sy - b.sy);
  // chỉ bù ở frame tốc độ cao thật sự: dịch chuyển <60px không bù (nếu không đoạn chậm sẽ mờ cả khối), ≥260px bù đủ
  const fast = Math.min(1, Math.max(0, (edge - 60) / 200));
  return Math.min(4, (edge / Math.max(1, n)) * 0.6 * fast);
};

export const CrashZoomReal: React.FC = () => {
  const frame = useCurrentFrame();
  const lock = ramp(frame, 14, 16, EASE.snappy);
  const breath = ramp(frame, 34, 6, EASE.smooth) * (1 - ramp(frame, PUSH, 4, EASE.exit));
  const lift = ramp(frame, HIT + 1, 16, EASE.out);
  const flash = frame >= HIT ? Math.exp(-(frame - HIT) / 3) : 0;
  // đoạn đẩy nhanh khung hình thu mép: vignette đậm dần theo tiến trình, sau khi dừng thì lui lại
  const vig = 0.1 + 0.3 * ramp(frame, PUSH, HIT - PUSH, EASE.exit) - 0.36 * ramp(frame, HIT, 18, EASE.out);
  // sân khấu sau khi đẩy nhanh gần như bị cửa sổ phủ kín; khi toàn cảnh thì nó chịu trách nhiệm cho "sản phẩm trên sân khấu"
  const wideFade = 1 - ramp(frame, PUSH, HIT - PUSH, EASE.exit);
  const n = frame >= PUSH && frame <= HIT + 1 ? samplesAt(frame) : 1;
  const smear = n > 1 ? smearAt(frame, n) : 0;
  const callout = frame >= 58;
  const scrim = ramp(frame, 58, 14, EASE.out);
  // điểm bắt đầu tối đi của cột phải chạy theo mép phải của thẻ (mép phải thẻ + 70px), mãi mãi không đè lên nhân vật chính
  const cam = camAt(frame);
  const scrimX = cam.sx + (CARD.w / 2) * cam.zoom + 70;
  return (
    <Stage look={L} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.5, y: 1.05 }} horizon={0.86} intensity={0.9} breathe={0.5} vignette={mix(0.1, 0.5, wideFade)}>
      {/* đèn nền: sau cửa sổ một vòng quầng cam, phác viền; elip phản chiếu mặt đất */}
      <div style={{ position: 'absolute', inset: 0, opacity: wideFade, background: `radial-gradient(ellipse 38% 44% at 50% 46%, ${alpha(L.accent, 0.34)}, ${alpha(L.accent, 0)} 70%)` }} />
      <div style={{ position: 'absolute', left: 360, right: 360, top: 900, height: 160, opacity: wideFade, borderRadius: '50%', background: `radial-gradient(closest-side, ${alpha('#ff9a5c', 0.28)}, ${alpha('#ff9a5c', 0)})`, filter: 'blur(8px)' }} />
      <div style={{ position: 'absolute', inset: 0, opacity: wideFade }}>
        <Dust look={L} count={34} seed={7} drift={0.3} opacity={0.55} color="#ffb27a" />
      </div>

      {n > 1 ? (
        Array.from({ length: n }, (_, i) => (
          <AbsoluteFill key={i} style={{ opacity: 1 / (i + 1), filter: smear > 0.3 ? `blur(${smear.toFixed(2)}px)` : undefined }}>
            <World f={frame - (SHUTTER * i) / (n - 1)} lift={lift} lock={lock} breath={breath} />
          </AbsoluteFill>
        ))
      ) : (
        <World f={frame} lift={lift} lock={lock} breath={breath} />
      )}

      {/* loé phơi sáng ấm ở frame đến nơi: lấy thẻ mục tiêu làm tâm, suy giảm mũ 8f */}
      {flash > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', background: `radial-gradient(ellipse 55% 60% at 50% 50%, ${alpha(L.accent2, 0.32 * flash)}, ${alpha(L.accent, 0.12 * flash)} 55%, ${alpha(L.accent, 0)} 80%)` }} />
      )}

      {/* số liệu cột phải: vị trí do việc dịch sang trái nhường ra. Bên phải thêm một lớp đen ấm ép tối để đảm bảo đọc được */}
      {callout && (
        <>
          <div style={{ position: 'absolute', inset: 0, opacity: scrim, background: `linear-gradient(90deg, ${alpha('#0e0603', 0)} ${scrimX.toFixed(1)}px, ${alpha('#0e0603', 0.96)} ${(scrimX + 90).toFixed(1)}px, ${alpha('#0e0603', 0.97)} 100%)` }} />
          <div style={{ position: 'absolute', left: 1212, top: 300, width: 620, color: L.ink }}>
            <div style={{ ...type(28, 650, { caps: true }), letterSpacing: '0.2em', color: L.accent, display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, 68, 10, EASE.out), transform: `translateY(${(14 * (1 - ramp(frame, 68, 14, EASE.snappy))).toFixed(2)}px)` }}>
              <span style={{ width: 12, height: 12, borderRadius: 6, background: L.accent, boxShadow: `0 0 14px ${alpha(L.accent, 0.8)}` }} />
              In focus · Efficient Models
            </div>
            {/* clipPath chỉ cắt phần bên dưới mép dưới khung hàng: khi nhô lên từng ký tự từ dưới vạch, glyph chưa nhô lên sẽ không lộ đầu ra từ padding trong của mặt nạ */}
            <div style={{ ...type(232, 700), letterSpacing: '-0.055em', marginTop: 26, marginLeft: -10, clipPath: 'inset(-40px -60px 0 -60px)' }}>
              <TextReveal text="−41%" by="char" variant="rise" start={71} each={18} gap={2.2} ease={EASE.snappy} />
            </div>
            <div style={{ height: 2, width: 520, marginTop: 30, background: alpha(L.ink, 0.16), transform: `scaleX(${ramp(frame, 76, 22, EASE.snappy).toFixed(4)})`, transformOrigin: '0 50%' }} />
            <div style={{ ...type(52, 600), marginTop: 30 }}>
              <TextReveal text="inference cost" by="word" variant="blur" start={79} each={16} gap={4} ease={EASE.out} />
            </div>
            <div style={{ ...type(40, 400), color: L.ink2, marginTop: 14 }}>
              <TextReveal text="at equal accuracy, routed per query" by="word" variant="blur" start={83} each={15} gap={2} ease={EASE.out} />
            </div>
          </div>
        </>
      )}
      <Vignette strength={Math.max(0, vig)} inner={0.42} color={L.shadow} cy={0.5} />
    </Stage>
  );
};
