// sheen-sweep-retry — Quét sáng một điểm (thử lại chuẩn cao): một dải sáng xiên quét chậm một lần trên thẻ chính nền mực đậm, bị bo góc cắt lại, một lễ đăng quang lặng lẽ.
//
// Thiết kế lại lần hai (bục trưng bày cát ấm · ra mắt thẻ hội viên đen titan):
// - look = sand (be · đất nung). Nhân vật chính đổi từ "thẻ PRO nhỏ trên nền xám" thành một thẻ kim loại đen titan 900×567 (thẻ đạo diễn brand mẫu),
//   mặt thẻ là titan xước (vân sợi ngang) + biểu tượng "brand mẫu" đơn sắc khắc laser và wordmark brand mẫu / chủ thẻ / biểu tượng không tiếp xúc + chip vàng champagne,
//   kèm viền kim loại dày xếp từ 8 lớp. Thẻ đặt nghiêng 3D bên phải (rotateY hướng về cột chữ bên trái, rotateX ngửa nhẹ), cột trái là tiêu đề kiểu biên tập
//   "Cinematic, / by default.".
// - Quét sáng có động cơ vật lý: cùng khoảng thời gian thẻ chậm rãi "xoay về phía nguồn sáng" (rotateY 21°→14°), dải sáng lướt qua mặt thẻ — không phải hiệu ứng dán lên,
//   mà là phản xạ do góc xoay mang lại. Bốn ràng buộc vẫn như cũ: một điểm (chỉ quét thẻ chính), cắt bo góc, chỉ quét một lần, trước và sau khi quét không có lớp hiệu ứng sáng.
// - Dải sáng ba lớp: quầng mềm rộng (0.14) + lõi sáng hẹp (0.5) screen chồng lên đen titan; chỗ dải sáng đi qua, vân xước và chữ khắc được "chiếu ra"
//   (bản sáng cố định trên mặt thẻ, được lộ ra bằng cùng một mặt nạ 115° di chuyển theo dải sáng), đường mảnh mép trên thẻ đồng bộ sáng lên một cái.
// - Không gian: Stage ánh sáng chính trên trái + mặt đất màu cát; dưới thẻ hai lớp bóng đổ mềm (bóng tiếp xúc + bóng xa) siết lại theo độ cao lúc vào, không nằm trong lớp 3D.
//
// Bảng thời gian (30fps, tổng 150f):
//   0–36    thẻ vào: nổi lên từ vị trí thấp hơn 120px + xoay đến 21° (lò xo damping 24, cảm giác sang trọng chậm, nặng, không bật lại); bóng đổ siết lại trễ 4f
//   6–44    cột trái: khoảng chữ eyebrow thu lại → tiêu đề hai dòng nổi lên từ dưới đường kẻ (cách nhau 7f) → nội dung chính hiện dần nổi lên
//   44–58   hold: thẻ đứng yên, khán giả nhìn rõ mặt thẻ trước
//   58–90   động tác chính: thẻ xoay về nguồn sáng (smooth in-out, đến 96f) + dải sáng quét qua một lần (32f, swift)
//   92–108  dư chấn: viên thuốc CTA nâng lên
//   108–150 hold: thẻ trôi rất chậm (rotateY xoay thêm 1°, ease-out thu lại), đoạn cuối là poster sạch
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, springAt, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const SHEEN_SWEEP_RETRY_DURATION = 150;

const L = LOOKS.sand;

const W = 900;
const H = 567; // tỷ lệ thẻ ISO 1.586
const R = 38;
const CX = 1262; // tâm thẻ
const CY = 520;

const SWEEP_START = 58;
const SWEEP_END = 90;
const TURN_END = 96;

const ENGRAVE = '#57534d'; // khắc: xám ấm sáng hơn nền đen titan hai nấc (lúc đứng yên cũng đọc ra wordmark)
const LIT = '#efe6d8'; // phản quang chữ khắc dưới dải sáng: trắng ấm

// Titan xước: vân sợi ngang (hai nhóm chu kỳ khác nhau chồng ra cảm giác không đều)
const BRUSH =
  'repeating-linear-gradient(180deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 3px),' +
  'repeating-linear-gradient(180deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 1px, transparent 1px, transparent 7px)';

// Biểu tượng khắc: khắc laser theo quy chuẩn dùng bản đơn sắc (khung ngắm và vát xiên cùng màu), bản thân biểu tượng không thêm phát sáng / bóng đổ
const Mark: React.FC<{ color: string; size?: number }> = ({ color, size = 66 }) => (
  <BrandMark size={size} frameColor={color} cutColor={color} />
);

const Contactless: React.FC<{ color: string }> = ({ color }) => (
  <svg width={46} height={46} viewBox="0 0 24 24" style={{ display: 'block' }}>
    {[4.5, 8, 11.5].map((r, i) => (
      <path key={i} d={`M${6 + i * 3.2} ${12 - r * 0.7}a${r} ${r} 0 0 1 0 ${r * 1.4}`} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    ))}
  </svg>
);

// Nội dung mặt thẻ (lớp khắc): tone = màu chữ; lit = bản sáng dưới dải sáng (chỉ đổi màu và bóng)
const Face: React.FC<{ tone: string; lit?: boolean }> = ({ tone, lit }) => {
  // Cảm giác khắc: mép dưới sáng 1px, mép trên tối 1px (rãnh khắc vào); bản sáng đổi thành phát sáng
  const etch = lit ? `0 0 14px ${alpha(LIT, 0.5)}` : '0 1px 0 rgba(255,255,255,0.10), 0 -1px 0 rgba(0,0,0,0.6)';
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '52px 60px 50px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', color: tone }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Mark color={tone} />
        <div style={{ ...type(42, 620), fontFamily: BRAND.font, letterSpacing: '0.01em', textShadow: etch }}>{BRAND.name}</div>
        <div style={{ marginLeft: 'auto', filter: lit ? `drop-shadow(0 0 8px ${alpha(LIT, 0.5)})` : undefined }}>
          <Contactless color={tone} />
        </div>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        <div>
          <div style={{ ...type(22, 600, { caps: true }), letterSpacing: '0.3em', opacity: 0.8, textShadow: etch }}>Director</div>
          <div style={{ ...type(36, 500, { mono: true }), letterSpacing: '0.16em', marginTop: 12, textShadow: etch }}>A. MORENO</div>
        </div>
        <div style={{ marginLeft: 'auto', ...type(30, 700, { caps: true }), letterSpacing: '0.34em', textShadow: etch }}>Studio</div>
      </div>
    </div>
  );
};

// Chip vàng champagne: kim loại xước + đường chia điểm tiếp xúc
const Chip: React.FC = () => (
  <div
    style={{
      position: 'absolute', left: 60, top: 212, width: 116, height: 88, borderRadius: 16, overflow: 'hidden',
      background: 'linear-gradient(135deg, #e9d3a6 0%, #b8955c 42%, #8c6a39 70%, #d9bd86 100%)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1px 0 rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.5)',
    }}
  >
    <svg width={116} height={88} viewBox="0 0 116 88" style={{ position: 'absolute', inset: 0 }}>
      <g stroke="rgba(70,48,18,0.55)" strokeWidth={1.4} fill="none">
        <path d="M0 30H38M0 58H38M78 30H116M78 58H116M38 0V88M78 0V88" />
        <rect x={38} y={22} width={40} height={44} rx={9} />
      </g>
    </svg>
  </div>
);

export const SheenSweepRetry: React.FC = () => {
  const frame = useCurrentFrame();

  // —— Thẻ vào: lò xo chậm, không bật lại ——
  const enter = springAt(frame, 0, { damping: 24, stiffness: 70, mass: 1.1 });
  const shadowIn = springAt(frame, 4, { damping: 24, stiffness: 70, mass: 1.1 }); // bóng đổ trễ 4f
  // —— Xoay về nguồn sáng: cùng đoạn với quét sáng ——
  const turn = ramp(frame, SWEEP_START - 4, TURN_END - SWEEP_START + 4, EASE.smooth);
  const drift = ramp(frame, TURN_END, 150 - TURN_END, EASE.out);
  const rotY = mix(36, 21, enter) - 7 * turn - 1.5 * drift;
  const rotX = mix(16, 9, enter) - 1.5 * turn;
  const lift = mix(120, 0, enter) - 6 * drift;
  const scale = mix(0.94, 1, enter);
  const appear = ramp(frame, 0, 8, EASE.out);

  // —— Quét sáng: chỉ một lần, gắn có điều kiện ——
  const sweepOn = frame >= SWEEP_START && frame <= SWEEP_END;
  const p = ramp(frame, SWEEP_START, SWEEP_END - SWEEP_START, EASE.swift);
  // Tâm dải sáng đi từ ngoài trái thẻ 0.45W tới ngoài phải thẻ 0.45W; mặt nạ/dải sáng rộng 2W, tâm ở 50% của nó
  const bandC = mix(-0.45 * W, 1.45 * W, p);
  const bandX = bandC - W;
  const bandMask = `linear-gradient(115deg, transparent 38%, #000 50%, transparent 62%)`;
  const topX = bandC + ((H / 2) * Math.cos((65 * Math.PI) / 180)) / Math.sin((115 * Math.PI) / 180);

  const cta = ramp(frame, 92, 16, EASE.snappy);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: FONT.sans }}>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.08 }} fill={{ x: 0.9, y: 0.95 }} horizon={0.86} intensity={1}>
        {/* Mặt đất bục: 1/4 dưới mặt bàn hơi ép tối + một mép bàn mềm ở xa */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 820, bottom: 0, background: `linear-gradient(180deg, ${alpha(L.shadow, 0)} 0%, ${alpha(L.shadow, 0.08)} 100%)` }} />
      </Stage>

      {/* Bóng đổ dưới thẻ: bóng tiếp xúc (nhỏ mà đặc) + bóng xa (lớn mà mờ), siết lại theo độ cao lúc vào */}
      <div
        style={{
          position: 'absolute', left: CX - W * 0.42 + 40, top: CY + H * 0.44 + mix(60, 0, shadowIn), width: W * 0.84, height: 70,
          borderRadius: '50%', background: alpha(L.shadow, mix(0.08, 0.34, shadowIn)), filter: 'blur(26px)', opacity: appear,
        }}
      />
      <div
        style={{
          position: 'absolute', left: CX - W * 0.5 + 90, top: CY + H * 0.3, width: W, height: 220,
          borderRadius: '50%', background: alpha(L.shadow, mix(0.05, 0.2, shadowIn)), filter: 'blur(70px)', opacity: appear,
        }}
      />

      {/* Thẻ chính: đặt nghiêng 3D */}
      <div style={{ position: 'absolute', inset: 0, perspective: 2400, perspectiveOrigin: `${CX}px ${CY - 120}px` }}>
        <div
          style={{
            position: 'absolute', left: CX - W / 2, top: CY - H / 2, width: W, height: H, opacity: appear,
            transformStyle: 'preserve-3d',
            transform: `translateY(${lift.toFixed(2)}px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
          }}
        >
          {/* Viền kim loại dày: 8 lớp xếp ra độ dày khoảng 6px, càng về sau càng tối */}
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute', inset: 0, borderRadius: R,
                transform: `translateZ(${(-(i + 1) * 0.8).toFixed(1)}px)`,
                background: i < 2 ? '#8d877e' : mix(0, 1, i / 7) > 0.5 ? '#2a2826' : '#5c5852',
              }}
            />
          ))}
          {/* Mặt trước */}
          <div
            style={{
              position: 'absolute', inset: 0, borderRadius: R, overflow: 'hidden', // cắt bo góc: mọi ánh sáng đều bị mép thẻ cắt lại
              background: 'linear-gradient(140deg, #2d2b29 0%, #1b1a19 42%, #121110 72%, #1d1c1a 100%)',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 1.5px 0 rgba(255,255,255,0.16)',
            }}
          >
            <div style={{ position: 'absolute', inset: 0, backgroundImage: BRUSH, opacity: 0.6 }} />
            {/* Nhận sáng tĩnh: hướng ánh sáng chính trên trái */}
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 90% at 12% 0%, rgba(255,240,220,0.09) 0%, rgba(255,240,220,0) 62%)' }} />
            <Chip />
            <Face tone={ENGRAVE} />

            {sweepOn && (
              <>
                {/* Dưới dải sáng: vân xước được chiếu sáng (cố định trên mặt thẻ, mặt nạ đi theo dải sáng) */}
                <div
                  style={{
                    position: 'absolute', inset: 0, backgroundImage: BRUSH.replace(/0\.05\)/g, '0.22)'), mixBlendMode: 'screen',
                    WebkitMaskImage: bandMask, maskImage: bandMask, WebkitMaskSize: `${2 * W}px 100%`, maskSize: `${2 * W}px 100%`,
                    WebkitMaskPosition: `${bandX.toFixed(1)}px 0`, maskPosition: `${bandX.toFixed(1)}px 0`,
                    WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
                  }}
                />
                {/* Dưới dải sáng: phản quang chữ khắc */}
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    WebkitMaskImage: bandMask, maskImage: bandMask, WebkitMaskSize: `${2 * W}px 100%`, maskSize: `${2 * W}px 100%`,
                    WebkitMaskPosition: `${bandX.toFixed(1)}px 0`, maskPosition: `${bandX.toFixed(1)}px 0`,
                    WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
                  }}
                >
                  <Face tone={LIT} lit />
                </div>
                {/* Quầng mềm rộng + lõi sáng hẹp: screen chồng lên đen titan */}
                <div
                  style={{
                    position: 'absolute', top: 0, left: bandX, width: 2 * W, height: H, mixBlendMode: 'screen', pointerEvents: 'none',
                    background:
                      'linear-gradient(115deg, transparent 36%, rgba(255,244,228,0.06) 43%, rgba(255,244,228,0.14) 47.5%, rgba(255,248,238,0.5) 50%, rgba(255,244,228,0.14) 52.5%, rgba(255,244,228,0.06) 57%, transparent 64%)',
                  }}
                />
                {/* Ánh sáng đường mảnh mép trên */}
                <div
                  style={{
                    position: 'absolute', left: 0, top: 0, right: 0, height: 2,
                    background: `linear-gradient(90deg, transparent ${(topX - 170).toFixed(1)}px, rgba(255,250,240,0.85) ${topX.toFixed(1)}px, transparent ${(topX + 170).toFixed(1)}px)`,
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Cột trái: tiêu đề kiểu biên tập */}
      <div style={{ position: 'absolute', left: 150, top: 256, width: 640 }}>
        <div
          style={{
            ...type(24, 700, { caps: true }), color: L.accent, opacity: ramp(frame, 6, 18, EASE.out),
            letterSpacing: `${mix(0.5, 0.28, ramp(frame, 6, 26, EASE.snappy)).toFixed(3)}em`, display: 'flex', alignItems: 'center', gap: 16,
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 5, background: L.accent, display: 'inline-block' }} />
          {BRAND.name}
        </div>
        <div style={{ marginTop: 34 }}>
          <TextReveal
            text={'Cinematic,\nby default.'}
            by="line"
            variant="rise"
            start={12}
            each={24}
            gap={7}
            style={{ ...type(118, 760), letterSpacing: '-0.045em', lineHeight: 1.06, color: L.ink }}
          />
        </div>
        <div
          style={{
            marginTop: 40, ...type(34, 450), lineHeight: 1.38, color: L.ink2,
            opacity: ramp(frame, 30, 18, EASE.out), transform: `translateY(${mix(14, 0, ramp(frame, 30, 22, EASE.snappy)).toFixed(1)}px)`,
          }}
        >
          Shot recipe cards for your agent.
          <br />
          From screenshot to showreel.
        </div>
        <div
          style={{
            marginTop: 48, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '18px 30px', borderRadius: 999,
            background: L.ink, color: L.surface, ...type(30, 600),
            boxShadow: `0 10px 26px -10px ${alpha(L.shadow, 0.5)}`,
            opacity: cta, transform: `translateY(${mix(22, 0, cta).toFixed(1)}px)`,
          }}
        >
          Make your first film
          <span style={{ color: '#f0a07c' }}>→</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
