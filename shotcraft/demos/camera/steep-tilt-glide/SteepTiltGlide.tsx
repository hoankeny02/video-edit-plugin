// steep-tilt-glide v5 (đợt 14 #2). Ý kiến người dùng (nguyên văn, bản dịch):
// "Góc không đúng, bạn xem góc của cảnh quay này trong phim gốc; và máy quay thì cố định, nhưng trang thì
// dịch chuyển theo hướng mặt ngang của không gian 3d của nó"
// — hai điểm đã thực hiện: ① góc được hiệu chuẩn đối chiếu với các frame dày của phim gốc (rotateY dốc, mép phải gần mép trái xa,
// mép trên hếch lên phải, điểm tụ phối cảnh ở giữa trái phía dưới); ② mô hình chuyển động đổi thành "vật động máy không động":
// perspective / perspectiveOrigin / rotateY / rotateZ suốt cả cảnh là hằng số không đổi,
// chỉ có trang tự trượt theo phương ngang của mặt phẳng 3D của nó (trục X cục bộ) bằng translateX.
// v4 giữ lại phần treo lơ lửng rồi hạ bám (FloatWrap bóng mềm cùng hình dạng).
//
// Cải tổ chất liệu (hằng số camera / đường cong trượt / nhịp hạ bám đều không đổi): font đổi sang bộ hệ thống + giãn chữ theo cỡ chữ;
// bóng mềm cùng hình dạng tăng độ mờ, hạ độ đục — đọc thành cái bóng chứ không phải một bản chữ chồng lên; bóng tốc độ từ hai lớp
// bản sao rời rạc đổi thành ba lớp vệt kéo dày hơn (f-1.6/-3.2/-4.8, trọng số giảm dần), đọc thành vệt kéo chứ không phải bóng đôi;
// các ô bo góc trống ở vùng chính được lấp bằng nội dung widget nhỏ kiềm chế; trang trắng ở đoạn phải thêm viền mảnh và bóng để phân lớp; sương độ sâu trường ảnh
// ở bên trái trong không gian màn hình + hạt, phía xa nặng hơn, phía gần sáng hơn, tăng chiều sâu của bức tường xiên 60°.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { FONT as PFONT, Grain } from '../../_fixtures/Polish';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

const FONT = PFONT.sans;
const INK = '#2a2a31';

const easeFall = Easing.bezier(0.5, 0.05, 0.6, 1); // hạ bám nhanh dần, cuối hạ cánh mềm

/* Lơ lửng + bóng mềm cùng hình dạng (mô hình FloatWrap của GrazeFaceTour) */
const FloatWrap: React.FC<{ h: number; children: React.ReactNode }> = ({ h, children }) => (
  <div style={{ position: 'relative' }}>
    {h > 2 && (
      <div style={{
        position: 'absolute', inset: 0,
        transform: `translate(${h * 0.24}px, ${h * 0.46}px) scale(${1 + h * 0.0012})`,
        // bóng phải đọc thành "bóng": càng cao càng mờ, càng nhạt, ép thành một khối xám lạnh không còn hình chữ (không còn là một bản chữ đọc được chồng lên)
        filter: `blur(${9 + h * 0.13}px) brightness(0.2) saturate(0)`,
        opacity: Math.min(0.26, 0.1 + h * 0.0011),
        pointerEvents: 'none',
      }}>{children}</div>
    )}
    <div style={{ transform: `translate(${-h * 0.34}px, ${-h * 0.8}px)` }}>{children}</div>
  </div>
);

/* land=thời điểm bám xong(0..1), trước đó hạ bám nhanh dần từ độ cao H */
const liftOf = (t: number, land: number, H = 230) => {
  const FALL = 0.32;
  const p = Math.min(1, Math.max(0, (t - (land - FALL)) / FALL));
  return (1 - easeFall(p)) * H;
};

/* Icon trong ô xám bo góc ở vùng chính: bảng ghi cảnh (ký hiệu chung của cảnh quay / storyboard, thay cho logo bên thứ ba của phim gốc) */
const ClapperGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {/* clapper: thanh mực + sọc xiên hổ phách */}
    <g transform="rotate(-12 10 34)">
      <rect x={10} y={20} width={80} height={16} rx={3} fill={BRAND.ink} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${18 + i * 19} 36 L ${28 + i * 19} 20 L ${36 + i * 19} 20 L ${26 + i * 19} 36 Z`} fill={BRAND.amber} />
      ))}
    </g>
    {/* thân bảng */}
    <rect x={10} y={40} width={80} height={46} rx={6} fill={BRAND.ink} />
    <rect x={20} y={54} width={34} height={6} rx={3} fill={BRAND.paper} opacity={0.85} />
    <rect x={20} y={68} width={52} height={6} rx={3} fill={BRAND.paper} opacity={0.5} />
  </svg>
);

/* Widget nhỏ ở vùng chính: ba ô trắng mỗi ô một loại (tiến độ / việc cần làm / xu hướng), toạ độ nội dung cùng trang (hệ rộng 6200) */
const MiniWidget: React.FC<{ kind: number }> = ({ kind }) => {
  const title = ['Render queue', 'Shot list', 'Renders'][kind];
  return (
    <div style={{ fontFamily: FONT, color: INK }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 22, height: 22, borderRadius: 7, background: ['#7b68ee', '#e33bc6', '#49b8f9'][kind] }} />
        <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.015em' }}>{title}</div>
      </div>
      {kind === 0 && (
        <>
          <div style={{ marginTop: 40, fontSize: 120, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>72%</div>
          <div style={{ marginTop: 34, height: 22, borderRadius: 11, background: '#ececf2' }}>
            <div style={{ width: '72%', height: '100%', borderRadius: 11, background: 'linear-gradient(90deg, #7b68ee, #9b8cff)' }} />
          </div>
        </>
      )}
      {kind === 1 && (
        <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 30 }}>
          {[['Storyboard', 'Mon'], ['Sound design', 'Wed'], ['Final render', 'Fri']].map(([n, d], j) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 40 }}>
              <div style={{ width: 30, height: 30, borderRadius: 9, border: '4px solid #c9c9d4', boxSizing: 'border-box', background: j === 0 ? '#e33bc6' : 'transparent', borderColor: j === 0 ? '#e33bc6' : '#c9c9d4' }} />
              <span style={{ color: j === 0 ? '#9a9aa6' : INK, textDecoration: j === 0 ? 'line-through' : 'none' }}>{n}</span>
              <span style={{ marginLeft: 'auto', color: '#9a9aa6', fontSize: 34 }}>{d}</span>
            </div>
          ))}
        </div>
      )}
      {kind === 2 && (
        <svg width={440} height={150} viewBox="0 0 440 150" style={{ marginTop: 34, display: 'block' }}>
          <path d="M0 120 C 50 110, 70 70, 120 78 S 200 120, 250 72 S 340 30, 440 18" fill="none" stroke="#49b8f9" strokeWidth={8} strokeLinecap="round" />
          <path d="M0 120 C 50 110, 70 70, 120 78 S 200 120, 250 72 S 340 30, 440 18 V 150 H 0 Z" fill="rgba(73,184,249,0.12)" />
        </svg>
      )}
    </div>
  );
};

/* Trang: rộng 6200 — đoạn trái = thanh trên + sidebar của brand mẫu (bố cục đối chiếu ba ảnh chụp của người dùng từ phim gốc),
   đoạn phải = ô icon, chữ W lớn, danh sách Launch film shots trượt vào ở nửa sau phim gốc */
const PW = 6200;
const PH = 2400;

const Panel: React.FC<{ shade: number; t?: number }> = ({ shade, t = 1 }) => (
  <div style={{
    width: PW, height: PH, background: '#f4f4f6', borderRadius: 64,
    position: 'relative', overflow: 'hidden',
    boxShadow: '0 0 220px rgba(220,210,255,0.35)',
    fontFamily: FONT,
  }}>
    {/* thanh tab trên cùng (xuyên suốt cả trang; chữ lơ lửng rồi hạ bám) */}
    <div style={{
      position: 'absolute', top: 0, left: 0, width: PW, height: 230,
      borderBottom: '4px solid #dcdce2', display: 'flex', alignItems: 'center', paddingLeft: 130,
    }}>
      <FloatWrap h={liftOf(t, 0.3)}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <svg width={58} height={58} viewBox="0 0 40 40" style={{ marginRight: 34 }}>
            {[[4, 4], [23, 4], [4, 23], [23, 23]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width={13} height={13} rx={3} fill="none" stroke="#4a4a52" strokeWidth={3.5} />
            ))}
          </svg>
          <div style={{ fontSize: 66, color: INK, fontWeight: 500, letterSpacing: '-0.01em' }}>Shot recipes</div>
        </div>
      </FloatWrap>
      <FloatWrap h={liftOf(t, 0.42, 280)}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* khối thương hiệu trước tiêu đề → biểu tượng brand mẫu; wordmark tiêu đề viết thường toàn bộ */}
          <BrandMark size={150} tone="light" style={{ marginLeft: 110, flexShrink: 0 }} />
          <div style={{ fontSize: 165, color: '#222228', fontWeight: 600, marginLeft: 70, letterSpacing: '-0.035em', whiteSpace: 'nowrap', fontFamily: BRAND.font }}>{BRAND.name}</div>
        </div>
      </FloatWrap>
      {/* tab nhạt kéo dài sang phải của thanh trên (bố cục đối chiếu thanh trên clickup04 của phim gốc) */}
      {[['Launch storyboard', 3050], ['Camera moves', 3900], ['Renders', 4650]].map(([tb, x]) => (
        <div key={tb as string} style={{ position: 'absolute', left: x as number, top: 88, fontSize: 58, color: '#8d8d96' }}>{tb}</div>
      ))}
    </div>
    {/* hàng logo workspace: biểu tượng brand mẫu + tên viết tắt */}
    <div style={{ position: 'absolute', left: 120, top: 560 }}>
      <FloatWrap h={liftOf(t, 0.54, 250)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <BrandMark size={104} tone="light" />
          <div style={{ fontSize: 92, fontWeight: 750, color: '#222228', letterSpacing: '-0.03em', fontFamily: BRAND.font }}>{BRAND.short}</div>
        </div>
      </FloatWrap>
    </div>
    {/* ô xám bo góc ở vùng chính: icon bảng ghi cảnh + chevron xổ xuống (f45–f60 của phim gốc) */}
    <div style={{ position: 'absolute', left: 1330, top: 440 }}>
      <FloatWrap h={liftOf(t, 0.62, 260)}>
        <div style={{
          width: 620, height: 350, background: '#ebebef', borderRadius: 56,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60,
        }}>
          <div style={{
            width: 210, height: 210, background: '#fdfdfe', borderRadius: 44,
            boxShadow: '0 6px 60px rgba(180,180,200,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ClapperGlyph size={130} />
          </div>
          <svg width={90} height={90} viewBox="0 0 40 40">
            <path d="M 10 15 L 20 26 L 30 15" fill="none" stroke="#6a6a74" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </FloatWrap>
    </div>
    {/* viên thuốc rộng Home (đường kẻ mảnh viền tím chạy ngang bảng) */}
    <div style={{ position: 'absolute', left: 110, top: 830, width: 2900 }}>
      <FloatWrap h={liftOf(t, 0.68, 260)}>
        <div style={{
          width: 2900, height: 168,
          borderRadius: 34, border: '3.5px solid rgba(118,108,238,0.75)',
          background: 'rgba(122,110,240,0.09)', display: 'flex', alignItems: 'center',
          gap: 40, paddingLeft: 56, boxSizing: 'border-box',
        }}>
          <svg width={66} height={66} viewBox="0 0 40 40">
            <path d="M 6 20 L 20 7 L 34 20 M 11 17 V 33 H 29 V 17" fill="none" stroke="#5a5ad2" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 70, color: '#5353cf', fontWeight: 550 }}>Home</div>
        </div>
      </FloatWrap>
    </div>
    {/* hàng Inbox */}
    <div style={{ position: 'absolute', left: 166, top: 1070 }}>
      <FloatWrap h={liftOf(t, 0.8, 240)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <svg width={64} height={64} viewBox="0 0 40 40">
            <path d="M 20 5 C 13 5 10 10 10 16 V 24 L 6 30 H 34 L 30 24 V 16 C 30 10 27 5 20 5 Z M 16 33 C 16 36 24 36 24 33"
              fill="none" stroke="#3a3a42" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 70, color: INK }}>Inbox</div>
        </div>
      </FloatWrap>
    </div>
    {/* thêm các hàng sidebar */}
    {['Docs', 'Dashboards'].map((tb, i) => (
      <div key={tb} style={{ position: 'absolute', left: 166, top: 1310 + i * 240 }}>
        <FloatWrap h={liftOf(t, 0.86 + i * 0.06, 230)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
            <div style={{ width: 58, height: 58, border: '6px solid #8f8f98', borderRadius: 14 }} />
            <div style={{ fontSize: 70, color: INK }}>{tb}</div>
          </div>
        </FloatWrap>
      </div>
    ))}
    {/* mũi tên trái của carousel vùng chính (dấu "<" ở cảnh trung của f60 phim gốc) */}
    <div style={{ position: 'absolute', left: 2440, top: 1060 }}>
      <svg width={120} height={120} viewBox="0 0 40 40">
        <path d="M 26 6 L 12 20 L 26 34" fill="none" stroke="#2c2c33" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
    {/* hình chữ W lớn (đoạn chữ lớn còn sót trượt vào từ phải trên ở nửa giữa phim gốc) */}
    <div style={{ position: 'absolute', left: 3050, top: 300, fontSize: 430, fontWeight: 700, color: '#232329', letterSpacing: '-0.04em' }}>W</div>
    {/* nhóm thẻ trắng bo góc ở vùng chính (ô trắng phải dưới): lấp bằng nội dung widget nhỏ kiềm chế, không còn là khối trống */}
    {[[2620, 620, 640, 380], [2740, 1360, 720, 420], [2620, 1900, 560, 330]].map(([x, y, w, h], i) => (
      <div key={i} style={{
        position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box',
        background: 'linear-gradient(180deg, #ffffff 0%, #f9f9fb 100%)', borderRadius: 56,
        border: '3px solid rgba(28,28,40,0.05)',
        boxShadow: 'inset 0 4px 0 rgba(255,255,255,0.9), 0 8px 24px rgba(150,150,175,0.16), 0 40px 90px -30px rgba(120,120,150,0.32)',
        padding: '52px 60px', overflow: 'hidden',
      }}>
        <MiniWidget kind={i} />
      </div>
    ))}
    {/* — đoạn phải: danh sách Launch film shots (trang trắng toàn khung ở nửa cuối phim gốc) — */}
    <div style={{
      position: 'absolute', left: 3560, top: 230, width: PW - 3560, height: PH - 230,
      background: 'linear-gradient(180deg, #fdfdfe 0%, #f9f9fb 100%)',
      // viền mảnh + bóng đổ bên trái: trang trắng chồng lên vùng chính, chứ không phải một đường phân ranh màu cứng nhắc
      boxShadow: '-3px 0 0 rgba(28,28,40,0.06), -40px 0 90px -20px rgba(110,110,140,0.22)',
    }}>
      <div style={{ position: 'absolute', left: 220, top: 200, fontSize: 150, fontWeight: 700, color: '#1f1f25', letterSpacing: '-0.035em', whiteSpace: 'nowrap' }}>Launch film shots</div>
      {/* List / Board tabs */}
      <div style={{ position: 'absolute', left: 240, top: 480, display: 'flex', gap: 110, alignItems: 'center' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 26, background: '#ececf1',
          borderRadius: 22, padding: '20px 40px',
        }}>
          <svg width={56} height={56} viewBox="0 0 40 40">
            {[9, 20, 31].map((y) => (
              <g key={y}>
                <rect x={5} y={y - 1.6} width={4} height={4} fill="#3a3a42" />
                <rect x={14} y={y - 1.4} width={20} height={3.4} rx={1.6} fill="#3a3a42" />
              </g>
            ))}
          </svg>
          <div style={{ fontSize: 62, fontWeight: 600, color: '#2c2c33' }}>List</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <svg width={56} height={56} viewBox="0 0 40 40">
            <rect x={5} y={7} width={12} height={26} rx={3} fill="none" stroke="#3a3a42" strokeWidth={3} />
            <rect x={23} y={7} width={12} height={18} rx={3} fill="none" stroke="#3a3a42" strokeWidth={3} />
          </svg>
          <div style={{ fontSize: 62, fontWeight: 500, color: '#2c2c33' }}>Board</div>
        </div>
        <div style={{ fontSize: 56, color: '#9a9aa4', marginLeft: -40 }}>11</div>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 620, width: 1500, height: 3, background: '#e4e4ea' }} />
      {/* IN PROGRESS chip */}
      <div style={{
        position: 'absolute', left: 240, top: 850, background: '#fce4f5', color: '#c93bb0',
        fontSize: 46, fontWeight: 650, letterSpacing: '0.06em', padding: '14px 30px', borderRadius: 14,
      }}>IN PROGRESS</div>
      <div style={{ position: 'absolute', left: 244, top: 1030, fontSize: 44, fontWeight: 600, color: '#8f8f98', letterSpacing: '0.08em' }}>SHOT NAME</div>
      {/* hàng tác vụ */}
      {[['Crash zoom opener', '#3a3a42'], ['Steep tilt glide', '#55555e'], ['Beat-synced cuts', '#83838d'], ['Logo sting', '#b3b3bc']].map(([name, col], i) => (
        <div key={name as string} style={{ position: 'absolute', left: 280, top: 1180 + i * 210, display: 'flex', alignItems: 'center', gap: 56 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: '#e33bc6' }} />
          <div style={{ fontSize: 64, fontWeight: 550, color: col as string, whiteSpace: 'nowrap' }}>{name}</div>
        </div>
      ))}
    </div>
    {/* độ sáng: lớp phủ đen trong bảng (sáng dần theo tiến độ) */}
    <div style={{ position: 'absolute', inset: 0, background: '#050409', opacity: shade }} />
    {/* bóng phụ ở mép trái (lúc đầu tối hơn, rút đi cùng độ sáng) */}
    <div style={{
      position: 'absolute', inset: 0,
      background: 'linear-gradient(90deg, rgba(5,4,9,0.9), rgba(5,4,9,0) 42%)',
      opacity: Math.min(1, shade * 1.6),
    }} />
  </div>
);

/* Camera cố định + trang trượt ngang theo mặt phẳng của chính nó.
 * Hằng số camera (hiệu chuẩn đối chiếu frame dày của phim gốc): perspective 1150, origin 24% 62%,
 * rotateY(-38°) (mép phải gần, mép trái xa, mép trên hếch lên phải) + rotateZ(-2°).
 * lx = dịch chuyển X cục bộ của trang (phương mặt ngang của chính trang), là đại lượng duy nhất chuyển động suốt cả cảnh */
// v7 (đợt 16): ý kiến người dùng "đổi thành 60 độ đi" — rotY -53 → -60 (giá trị chính xác)
const CAM = { persp: 1100, origin: '30% 58%', rotY: -60, rotZ: -2, left: '40%', top: '15%', scale: 0.62 };

const PanelLayer: React.FC<{ lx: number; shade: number; opacity: number; t: number }> = ({ lx, shade, opacity, t }) => (
  <AbsoluteFill style={{ opacity }}>
    <AbsoluteFill style={{ perspective: CAM.persp, perspectiveOrigin: CAM.origin }}>
      <div style={{
        position: 'absolute', left: CAM.left, top: CAM.top,
        transform: `rotateY(${CAM.rotY}deg) rotateZ(${CAM.rotZ}deg)`, transformOrigin: 'left top',
      }}>
        {/* trang tự trượt ngang trong mặt phẳng 3D của nó (trục X cục bộ) */}
        <div style={{ transform: `scale(${CAM.scale}) translateX(${lx}px)`, transformOrigin: 'left top' }}>
          <Panel shade={shade} t={t} />
        </div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const STEEP_TILT_GLIDE_DURATION = 120; // một cảnh 4s (đường cong trượt được hiệu chuẩn theo 0–120f)

export const SteepTiltGlide: React.FC = () => {
  const frame = useCurrentFrame();

  // trang trượt (vật động máy không động): X cục bộ từ +140 → -2680, khởi động mềm rồi gần như đều,
  // suốt cả cảnh không dừng chết (độ dốc đoạn cuối của bezier không về 0)
  const glide = Easing.bezier(0.3, 0.12, 0.72, 0.9);
  const lxAt = (f: number) => {
    const p = interpolate(f, [0, 120], [0, 1], { easing: glide, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return interpolate(p, [0, 1], [60, -4100]);
  };

  const lx = lxAt(frame);
  // lớp phủ đen của bảng: lúc đầu tối → khoảng 1.4s thì sáng hẳn (khớp nhịp phim gốc)
  const shade = interpolate(frame, [0, 18, 44], [0.7, 0.4, 0], { extrapolateRight: 'clamp' });
  // cường độ bóng đôi ∝ tốc độ trượt (vệt kéo = vị trí cục bộ ở thời điểm quá khứ, chiếu lại dưới cùng camera cố định)
  const speed = Math.abs(lxAt(frame - 1) - lxAt(frame + 1)) / 2;
  // ba lớp vệt kéo dày hơn (trọng số giảm dần), chồng thành vệt kéo liên tục thay vì bóng đôi rời rạc
  const g1 = Math.min(0.3, speed * 0.021);
  const g2 = Math.min(0.2, speed * 0.014);
  const g3 = Math.min(0.11, speed * 0.008);
  // tiến trình chữ lơ lửng rồi hạ bám (giữ từ v4)
  const drop = interpolate(frame, [4, 100], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // quầng tím hiện ra theo độ sáng
  const glow = interpolate(frame, [14, 70], [0.15, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: '#060409' }}>
      {/* quầng tím bên trái */}
      <AbsoluteFill style={{
        opacity: glow,
        background: 'radial-gradient(ellipse 40% 50% at 20% 66%, rgba(118,58,190,0.30), transparent 70%)',
      }} />
      {/* bóng đôi (vẽ trước, lót phía sau thân chính; vị trí = dịch chuyển cục bộ của trang ở thời điểm quá khứ) */}
      {g3 > 0.02 && <PanelLayer lx={lxAt(frame - 4.8)} shade={shade} opacity={g3} t={drop} />}
      {g2 > 0.02 && <PanelLayer lx={lxAt(frame - 3.2)} shade={shade} opacity={g2} t={drop} />}
      {g1 > 0.02 && <PanelLayer lx={lxAt(frame - 1.6)} shade={shade} opacity={g1} t={drop} />}
      {/* thân chính */}
      <PanelLayer lx={lx} shade={shade} opacity={1} t={drop} />
      {/* sương độ sâu trường ảnh (không gian màn hình): đầu xa của bức tường xiên (bên trái khung hình) chìm vào nền tối, đầu gần giữ sáng */}
      <AbsoluteFill style={{
        background: 'linear-gradient(100deg, rgba(6,4,10,0.62) 0%, rgba(6,4,10,0.28) 18%, rgba(6,4,10,0) 40%)',
        pointerEvents: 'none',
      }} />
      {/* vignette */}
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse 105% 95% at 55% 42%, transparent 60%, rgba(3,2,8,0.25) 85%, rgba(2,1,6,0.5) 100%)',
        pointerEvents: 'none',
      }} />
      <Grain opacity={0.07} blend="soft-light" />
    </AbsoluteFill>
  );
};
