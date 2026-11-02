// spotlight-hero-card — đèn rọi quét qua trang khoá vào một tấm thẻ → đẩy vào xiên bên → thẻ bật lên lơ lửng →
// chùm sáng viền hai vòng → áp lại vị trí cũ. Mở đầu sản phẩm kiểu một nhân vật chính duy nhất, dựng đối tượng cốt lõi thành nhân vật chính của cả video.
//
// Thiết kế lại lần 2 (nhà hát than chì · đèn rọi dây tóc vonfram):
// - look = graphite. Ảnh chụp trang thật (Q1, kết cấu không đổi) được đặt vào một nhà hát đã tắt đèn: cả trang trước hết ép xuống ~14% độ sáng,
//   chỉ có trong vầng sáng của đèn rọi mới là màu thật của trang; đèn là trắng ấm dây tóc vonfram, kèm một cột sáng thể tích đổ từ phía trên khung hình (trong cột có bụi lơ lửng).
//   Bật đèn là một cái “tách”: 2f sáng lên → 1f chớp lại → ổn định, như đẩy cầu dao đèn sân khấu.
// - Vầng sáng lang thang qua 3 trạm trung gian (người vận hành đang tìm người) → khoá tâm thẻ: vầng sáng thu lại + xung khoá + ngoài vầng sáng ép tối thêm một bậc.
// - Camera: toàn trang nhìn thẳng → 18f đẩy vào góc máy bên trái cận cảnh xiên (rotY 34° chủ đạo + rotX 8°), sau khi đẩy vào khoá chết hoàn toàn (R1 tĩnh thật).
// - Thẻ: rise (overshoot) → lơ lửng sin bob → reseat (hạ xuống nén nhẹ + một vòng ánh sáng đáp màu sâm panh). Khi lơ lửng bóng của thẻ đổ lên trang
//   lệch hướng nguồn sáng, to dần và mờ dần theo độ cao (hướng ánh sáng chính thống nhất: ánh sáng đến từ phía trên lệch phải).
// - Chùm sáng viền đổi sang vàng sâm panh + lõi trắng (accent2 của graphite), chỉ dành cho nhân vật chính hai vòng (Q4): lap1 nhanh và sáng, lap2 chậm và yếu.
// - Chú thích 3D (C3: cùng không gian 3D, cùng một camera): chữ đậm trắng “Your product, / in motion.” trên trang tối (slogan của brand mẫu),
//   sau từ khoá mọc ra thanh marker sâm panh (chữ thành màu mực); khi thẻ reseat chú thích cũng “hạ” về mặt phẳng trang cùng lúc (translateZ 92→4),
//   không rời cảnh sớm nữa — kết là một tấm poster hoàn chỉnh: thẻ trong đèn rọi + một câu trên trang.
//
// Bảng thời gian (30fps, tổng 172f):
//   0–6     nền tối: trang ~14% độ sáng; f2–6 bật đèn (sáng-chớp lại-ổn định)
//   6–34    vầng sáng lang thang qua 3 trạm (smooth in-out, giữa các trạm dừng 2–3f)
//   34–44   khoá: vầng sáng thu về thẻ + xung 6%, ngoài vầng sáng ép tối 0.80→0.90
//   40–58   camera đẩy vào cận cảnh xiên bên (18f), kết cấu thẻ độ nét cao 40–46 cross-fade
//   56–66   thẻ bật lên (10f overshoot); 66–124 lơ lửng bob (chu kỳ 40f)
//   68–82   chùm sáng lap1 (nhanh, sáng); 88–108 lap2 (chậm, yếu)
//   70–84   chú thích vào (nổi lên + giải mờ), 84–96 thanh marker mọc ra
//   124–142 reseat (18f); chú thích đồng bộ hạ về trang; 142 chạm đất: một vòng ánh sáng đáp + nén nhẹ
//   142–172 hold: camera khoá chết, chỉ còn bụi trong cột sáng và vầng sáng thở cực chậm
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { PageCam2D, CamKey2D } from '../../_fixtures/PageCam2D';
import { EASE, FONT, Grain, ramp } from '../../_fixtures/Polish';
import { Dust, LOOKS, alpha } from '../../_fixtures/Look';
import layout from '../../_textures/live-layout.json';

export const SPOTLIGHT_HERO_CARD_DURATION = 172;

const L = LOOKS.graphite;
const GOLD = L.accent2; // vàng sâm panh: chùm sáng / thanh marker / ánh sáng đáp
const BEAM_CORE = 'rgba(255,250,238,0.98)';
const LAMP = '255,238,212'; // trắng ấm dây tóc vonfram
const PATCH = 'oklch(97.5% 0.008 82)';

const PAGE_H = layout.projects.pageH;
const MAIN = 3;
const CARD = layout.projects.cards[MAIN];
const MCX = CARD.x + CARD.w / 2; // ≈ 960
const MCY = CARD.y + CARD.h / 2; // 772
const RADIUS = 16;

// — Nhịp —
const LOCK = 34;
const PUSH0 = 40;
const PUSH1 = 58;
const RISE0 = 56;
const RISE1 = 66;
const RESEAT0 = 124;
const LAND = 142;

const CAM_KEYS: CamKey2D[] = [
  { frame: 0, cx: 960, cy: 600, zoom: 0.8, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: PUSH0, cx: 960, cy: 600, zoom: 0.8, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: PUSH1, cx: MCX - 105, cy: MCY - 10, zoom: 2.6, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 },
  { frame: SPOTLIGHT_HERO_CARD_DURATION, cx: MCX - 105, cy: MCY - 10, zoom: 2.6, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 },
];
const PUSH_EASE = Easing.bezier(0.35, 0, 0.2, 1);
const POP_EASE = Easing.bezier(0.2, 1.25, 0.3, 1);
const RESEAT_EASE = Easing.bezier(0.4, 0, 0.3, 1.05);

const clampOpt = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Phiên bản hàm thuần của camera trang (cùng một bộ nội suy và toán toạ độ 3D với PageCam2D), để lớp chú thích dùng lại cùng một camera
const camAt = (frame: number) => {
  let a = CAM_KEYS[0];
  let b = CAM_KEYS[CAM_KEYS.length - 1];
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    if (frame >= CAM_KEYS[i].frame && frame <= CAM_KEYS[i + 1].frame) { a = CAM_KEYS[i]; b = CAM_KEYS[i + 1]; break; }
  }
  const t = a.frame === b.frame ? 1 : interpolate(frame, [a.frame, b.frame], [0, 1], { ...clampOpt, easing: PUSH_EASE });
  const m = (x?: number, y?: number) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * t;
  return { cx: m(a.cx, b.cx), cy: m(a.cy, b.cy), zoom: m(a.zoom, b.zoom), rotX: m(a.rotX, b.rotX), rotY: m(a.rotY, b.rotY), rotZ: m(a.rotZ, b.rotZ), persp: m(a.persp, b.persp) };
};
const NoteCam: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) => {
  const c = camAt(frame);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, perspective: `${c.persp * c.zoom}px`, perspectiveOrigin: '960px 540px' }}>
        <div style={{
          position: 'absolute', width: 1920, height: PAGE_H, zoom: c.zoom, transformOrigin: `${c.cx}px ${c.cy}px`, transformStyle: 'preserve-3d',
          transform: `translate(${960 / c.zoom - c.cx}px, ${540 / c.zoom - c.cy}px) rotateY(${c.rotY}deg) rotateX(${c.rotX}deg) rotateZ(${c.rotZ}deg)`,
        }}>
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SpotlightHeroCard: React.FC = () => {
  const frame = useCurrentFrame();

  // --- Bật đèn: sáng → chớp lại → ổn định (đẩy cầu dao đèn sân khấu) ---
  const lamp = interpolate(frame, [1, 3, 4, 6], [0, 1, 0.62, 1], clampOpt);

  // --- Vầng sáng lang thang (không gian màn hình %): 3 trạm trung gian, giữa các trạm dừng ngắn → khoá tâm thẻ → dịch vào giữa khung theo đà đẩy vào ---
  const ST = [4, 10, 13, 19, 22, 28, LOCK, PUSH1];
  const spotX = interpolate(frame, ST, [24, 24, 72, 72, 38, 38, 50, 60], { ...clampOpt, easing: EASE.smooth });
  const spotY = interpolate(frame, ST, [30, 30, 40, 40, 62, 62, 64, 55], { ...clampOpt, easing: EASE.smooth });
  const poolBase = interpolate(frame, [22, LOCK, PUSH1], [400, 300, 470], { ...clampOpt, easing: EASE.swift });
  const pulse = interpolate(frame, [LOCK, LOCK + 4, LOCK + 10], [0, 0.06, 0], clampOpt);
  const breathe = 1 + 0.015 * Math.sin((frame - LAND) / 14) * ramp(frame, LAND, 20, EASE.out);
  const poolRx = poolBase * (1 + pulse) * breathe;
  const poolRy = poolBase * interpolate(frame, [PUSH0, PUSH1], [0.8, 0.92], clampOpt) * (1 + pulse) * breathe;
  const dark = interpolate(frame, [0, LOCK, PUSH1], [0.9, 0.92, 0.94], clampOpt); // ép tối ngoài vầng sáng
  // Sau khoá: vầng sáng tròn trong không gian màn hình → “ánh sáng hình thẻ” trong không gian trang (cùng một camera, lỗ mềm hình thẻ). Thẻ cao hơn lớp nền tối này theo z,
  // nên mặt thẻ sáng từ mép tới mép, tương phản màu gốc; suy giảm chỉ xảy ra ngoài thẻ. Trong lúc đẩy vào hai bộ đèn cross-fade.
  const cardLight = ramp(frame, LOCK + 4, PUSH1 - LOCK - 4, EASE.smooth);
  const holdBreath = 1 + 0.012 * Math.sin((frame - LAND) / 14) * ramp(frame, LAND, 20, EASE.out);

  // --- Thẻ: rise → hover → reseat ---
  const rise = interpolate(frame, [RISE0, RISE1], [0, 1], { ...clampOpt, easing: POP_EASE });
  const reseat = interpolate(frame, [RESEAT0, LAND], [0, 1], { ...clampOpt, easing: RESEAT_EASE });
  const lift = rise * (1 - reseat);
  const bob = Math.sin(((frame - RISE1) / 40) * Math.PI * 2) * 4 * lift;
  const z = 110 * lift + bob;
  const landed = frame >= LAND;
  const press = interpolate(frame, [LAND - 4, LAND - 1, LAND], [1, 0.997, 1], clampOpt);
  // Bóng đổ: ánh sáng đến từ phía trên lệch phải → bóng rơi về phía dưới trái, to dần và mờ dần theo độ cao
  const shadow = `${-10 * lift}px ${10 * lift}px ${12 + 12 * lift}px rgba(10,8,6,${0.35 * lift}), ${-36 * lift}px ${48 * lift}px ${90 * lift}px rgba(10,8,6,${0.42 * lift})`;

  const slotVis = Math.min(1, rise * 2) * (1 - reseat);
  const landPulse = interpolate(frame, [LAND - 4, LAND, LAND + 14], [0, 1, 0], clampOpt);
  const slotEdge = Math.min(1, 0.45 * (1 - reseat)) + landPulse * 0.5;

  // --- Chùm sáng viền hai vòng ---
  const beam1Prog = interpolate(frame, [68, 82], [0, 1], { ...clampOpt, easing: EASE.linear });
  const beam1On = frame >= 67 && frame <= 83;
  const beam2Prog = interpolate(frame, [88, 108], [0, 1], { ...clampOpt, easing: EASE.swift });
  const beam2On = frame >= 87 && frame <= 109;
  const beamTrail = interpolate(frame, [108, 122], [0.4, 0], clampOpt);
  const bw = CARD.w + 6;
  const bh = CARD.h + 6;

  const hiresIn = interpolate(frame, [PUSH0, PUSH0 + 6], [0, 1], clampOpt);
  const rimOn = 0.5 * Math.min(1, lift + ramp(frame, PUSH0, 16, EASE.linear));

  // --- Chú thích ---
  const noteIn = ramp(frame, 70, 14, EASE.out);
  const noteSettle = interpolate(frame, [RESEAT0 - 4, LAND], [0, 1], { ...clampOpt, easing: RESEAT_EASE });
  const noteZ = 4 + (88 + Math.sin(((frame - 70) / 44) * Math.PI * 2) * 3) * (1 - noteSettle);
  const hl = ramp(frame, 84, 12, EASE.swift);

  // --- Cột sáng thể tích: nguồn sáng ở phía trên lệch phải khung hình, rọi xuống vầng sáng ---
  const px = (spotX / 100) * 1920;
  const py = (spotY / 100) * 1080;
  const sx = px + 420;
  const sy = -720;
  const coneW = poolRx * 0.6;
  const cone = `${sx - 26}px ${sy}px, ${sx + 26}px ${sy}px, ${px + coneW}px ${py}px, ${px - coneW}px ${py}px`;

  return (
    <AbsoluteFill style={{ backgroundColor: L.bg[2] }}>
      <PageCam2D src="textures/live/projects-full.png" pageH={PAGE_H} keys={CAM_KEYS} ease={PUSH_EASE} bg={L.bg[1]}>
        {/* Một đường sáng viền ở đầu gần (mép dưới) của mặt phẳng nghiêng */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(255,240,220,0.8)', filter: 'blur(6px)', opacity: rimOn, pointerEvents: 'none' }} />

        {/* Nền tối trong không gian trang: ép tối cả trang, chỉ khoét tại vị trí thẻ một lỗ mềm hình thẻ (lỗ chặt σ22 + một vòng tràn sáng rộng 15% σ60); translateZ(1) lót dưới thẻ */}
        {cardLight > 0.001 ? (
          <svg width={1920} height={PAGE_H} style={{ position: 'absolute', left: 0, top: 0, transform: 'translateZ(1px)', opacity: cardLight, pointerEvents: 'none' }}>
            <defs>
              <filter id="shc-tight" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
              <filter id="shc-wide" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="60" /></filter>
              <mask id="shc-hole" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={PAGE_H}>
                <rect x={0} y={0} width={1920} height={PAGE_H} fill="white" />
                <rect x={CARD.x - 60} y={CARD.y - 50} width={CARD.w + 120} height={CARD.h + 100} rx={70} fill="#262626" filter="url(#shc-wide)" />
                <rect x={CARD.x - 14} y={CARD.y - 14} width={CARD.w + 28} height={CARD.h + 28} rx={RADIUS + 14} fill="black" filter="url(#shc-tight)" />
              </mask>
            </defs>
            <rect x={0} y={0} width={1920} height={PAGE_H} fill="rgb(14,12,10)" fillOpacity={Math.min(0.97, 0.94 * holdBreath)} mask="url(#shc-hole)" />
          </svg>
        ) : null}

        <div style={{ transformStyle: 'preserve-3d' }}>
          {/* Mảnh vá tại chỗ sau khi thẻ cất cánh + viền thở màu sâm panh */}
          {slotVis > 0.02 || landPulse > 0.02 ? (
            <div style={{
              position: 'absolute', left: CARD.x - 2, top: CARD.y - 2, width: CARD.w + 4, height: CARD.h + 4, transform: 'translateZ(1.5px)',
              background: slotVis > 0.02 ? PATCH : 'transparent', borderRadius: RADIUS,
              boxShadow: `inset 0 0 26px rgba(150,110,40,${(0.14 * slotEdge).toFixed(3)})`, opacity: Math.max(slotVis, landPulse),
            }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: RADIUS, border: `1.5px solid ${GOLD}`, opacity: slotEdge, boxShadow: landPulse > 0.02 ? `0 0 ${(24 * landPulse).toFixed(1)}px ${alpha(GOLD, 0.8)}` : undefined }} />
            </div>
          ) : null}

          {/* Thẻ lơ lửng */}
          <div style={{
            position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h,
            transform: `translateZ(${(z + 2).toFixed(2)}px) scale(${press})`, transformOrigin: 'center center', transformStyle: 'preserve-3d',
          }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: RADIUS, overflow: 'hidden', boxShadow: landed ? 'none' : shadow }}>
              <Img src={staticFile(`textures/live/${CARD.file}`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
              <Img src={staticFile('textures/live/card4-hires.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', opacity: hiresIn }} />
              {/* Khi lơ lửng mặt thẻ đón sáng: ánh sáng ấm góc trên phải → tối dần xuống dưới trái */}
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(200deg, rgba(${LAMP},0.35), rgba(${LAMP},0) 45%, rgba(20,16,10,0.08) 100%)`, opacity: lift, pointerEvents: 'none' }} />
            </div>
            <div style={{ position: 'absolute', inset: 0, borderRadius: RADIUS, // viền sáng: một vòng viền sợi tóc trắng ấm + tràn ngoài cực nhạt, để đường viền thẻ đọc rõ trên trang tối (sáng lên sau khi khoá)
              boxShadow: `inset 0 0 0 1px rgba(255,255,255,${(0.7 * lift).toFixed(3)}), 0 0 0 1.5px rgba(255,236,205,${(0.7 * cardLight).toFixed(3)}), 0 0 44px rgba(255,214,160,${(0.18 * cardLight).toFixed(3)})`, pointerEvents: 'none' }} />

            {/* Chùm sáng viền: SVG hình chữ nhật bo góc, đoạn cung chạy pathLength=1 */}
            {(beam1On || beam2On) && lift > 0.4 ? (
              <svg width={bw} height={bh} viewBox={`0 0 ${bw} ${bh}`} style={{
                position: 'absolute', left: -3, top: -3, overflow: 'visible', pointerEvents: 'none', opacity: beam1On ? 1 : 0.62,
                filter: `drop-shadow(0 0 6px ${alpha(GOLD, 0.9)}) drop-shadow(0 0 18px rgba(255,236,200,0.55))`,
              }}>
                <rect x={2} y={2} width={bw - 4} height={bh - 4} rx={RADIUS} fill="none" stroke={GOLD} strokeWidth={beam1On ? 5 : 3.5} strokeLinecap="round"
                  pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-(beam1On ? beam1Prog : beam2Prog)} />
                <rect x={2} y={2} width={bw - 4} height={bh - 4} rx={RADIUS} fill="none" stroke={BEAM_CORE} strokeWidth={beam1On ? 2.5 : 1.75} strokeLinecap="round"
                  pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-(beam1On ? beam1Prog : beam2Prog)} />
              </svg>
            ) : null}
            {beamTrail > 0.01 ? (
              <div style={{ position: 'absolute', inset: -3, borderRadius: RADIUS + 3, border: `1.5px solid ${GOLD}`, opacity: beamTrail, pointerEvents: 'none' }} />
            ) : null}
          </div>
        </div>

      </PageCam2D>

      {/* — Ánh sáng (không gian màn hình) —
          ① Tắt đèn: ngoài vầng sáng multiply ép xuống ~14% (đen ấm chứ không đen thuần, giữ sắc độ);
          ② Vầng sáng: trắng ấm vonfram soft-light nâng tông giữa + screen nâng sáng rất nhẹ;
          ③ Cột sáng thể tích + bụi trong cột (screen). */}
      <AbsoluteFill style={{
        // Suy giảm gần Gauss: tâm hoàn toàn trong suốt → mép ép xuống ~10% độ sáng; nhiều stop để mép vầng sáng mềm chứ không phải một vòng cạnh cứng
        background: `radial-gradient(${(poolRx * 1.35).toFixed(1)}px ${(poolRy * 1.35).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(14,12,10,0) 0%, rgba(14,12,10,0) 26%, rgba(14,12,10,${(dark * 0.25).toFixed(3)}) 44%, rgba(14,12,10,${(dark * 0.62).toFixed(3)}) 62%, rgba(14,12,10,${(dark * 0.9).toFixed(3)}) 80%, rgba(14,12,10,${dark.toFixed(3)}) 100%)`,
        mixBlendMode: 'multiply', pointerEvents: 'none', opacity: lamp * (1 - cardLight),
      }} />
      {/* Trước khi bật đèn: ép tối cả trang (lúc đẩy cầu dao lớp này bàn giao với lớp trên) */}
      <AbsoluteFill style={{ background: 'rgba(14,12,10,1)', mixBlendMode: 'multiply', opacity: 0.84 * (1 - lamp), pointerEvents: 'none' }} />
      {/* Tia vonfram ấm trong vầng sáng (soft-light, cường độ thấp — thẻ trắng không bị cháy) */}
      <AbsoluteFill style={{
        background: `radial-gradient(${(poolRx * 1.2).toFixed(1)}px ${(poolRy * 1.2).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(${LAMP},0.24) 0%, rgba(${LAMP},0.12) 50%, rgba(${LAMP},0) 80%)`,
        mixBlendMode: 'soft-light', pointerEvents: 'none', opacity: lamp * (1 - cardLight), // sau khi khoá thì lui: trên thẻ không chồng quầng sáng nào, chữ giữ tương phản gốc
      }} />
      {/* Cột sáng thể tích: hình thang + gradient dọc + blur bán kính lớn; sau khi đẩy vào cột sáng nhạt đi (camera gần nguồn sáng hơn, thân cột ra khỏi khung) */}
      <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none', opacity: lamp * (1 - 0.45 * ramp(frame, PUSH0, 18, EASE.smooth)) }}>
        {/* Blur đặt ở lớp ngoài, cắt đặt ở lớp trong: mép thân cột mềm */}
        <div style={{ position: 'absolute', inset: 0, filter: 'blur(28px)' }}>
          <div style={{
            position: 'absolute', inset: 0, clipPath: `polygon(${cone})`,
            background: `linear-gradient(${(Math.atan2(py - sy, px - sx) * 180 / Math.PI - 90).toFixed(1)}deg, rgba(${LAMP},0.34) 0%, rgba(${LAMP},0.16) 60%, rgba(${LAMP},0.06) 100%)`,
          }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${cone})` }}>
          <Dust look={L} count={36} seed={4} drift={0.3} opacity={0.6} color="#fff1dc" />
        </div>
      </AbsoluteFill>
      {/* Lớp chú thích: cùng một camera với trang (camAt tái hiện toán toạ độ của PageCam2D), nhưng vẽ trên lớp ánh sáng —
          nó là chữ “tự phát sáng”, không bị multiply tắt đèn ép tối; lớp nền tối lo ép chữ của thẻ lân cận phía sau xuống */}
      <NoteCam frame={frame}>
          {/* Chú thích 3D: bên trái thẻ, cùng không gian 3D, cùng một camera; reseat thì cùng hạ về trang */}
          {frame >= 70 ? (
            <div style={{ transformStyle: 'preserve-3d', pointerEvents: 'none' }}>
              {/* Bóng mềm của chú thích đổ lên trang (thu lại biến mất khi hạ về trang) */}
              <div style={{
                position: 'absolute', left: 520, top: 760, width: 240, height: 70, transform: 'translateZ(2px)',
                background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.55), transparent 70%)', filter: 'blur(12px)',
                opacity: 0.5 * noteIn * (1 - noteSettle),
              }} />
              {/* Lớp nền tối: chú thích đè lên chữ thẻ lân cận, không có lớp nền thì đánh nhau với chữ phía sau (Q11); cùng mặt phẳng 3D, cùng một camera */}
              <div style={{
                position: 'absolute', left: 400, top: 600, width: 380, height: 240, // mép phải dừng trước mép trái thẻ (x=781), không đè mặt thẻ
                transform: `translateZ(${(noteZ - 1).toFixed(2)}px) translateY(${((1 - noteIn) * 26).toFixed(2)}px)`,
                background: 'radial-gradient(ellipse 50% 50% at 52% 50%, rgba(16,14,12,0.97) 0%, rgba(16,14,12,0.9) 60%, rgba(16,14,12,0) 100%)',
                filter: 'blur(6px)', opacity: noteIn,
              }} />
              <div style={{
                position: 'absolute', left: 528, top: 662, width: 'max-content', whiteSpace: 'nowrap',
                transform: `translateZ(${noteZ.toFixed(2)}px) translateY(${((1 - noteIn) * 26).toFixed(2)}px)`,
                opacity: noteIn, filter: noteIn < 1 ? `blur(${((1 - noteIn) * 4).toFixed(2)}px)` : undefined,
                fontFamily: FONT.sans, letterSpacing: '-0.035em', lineHeight: 1.1,
              }}>
                <div style={{ fontSize: 34, fontWeight: 760, color: '#f6f3ec', textShadow: '0 2px 18px rgba(0,0,0,0.6)' }}>Your product,</div>
                <div style={{ position: 'relative', display: 'inline-block', marginTop: 2 }}>
                  <div style={{ position: 'absolute', left: -6, top: '8%', bottom: '2%', width: `calc(${hl.toFixed(4)} * (100% + 12px))`, background: GOLD, borderRadius: 4 }} />
                  <div style={{ position: 'relative', fontSize: 34, fontWeight: 760, color: hl > 0.55 ? '#14110c' : '#f6f3ec' }}>in motion.</div>
                </div>
              </div>
            </div>
          ) : null}
      </NoteCam>
      <Grain opacity={0.07} blend="soft-light" />
    </AbsoluteFill>
  );
};
