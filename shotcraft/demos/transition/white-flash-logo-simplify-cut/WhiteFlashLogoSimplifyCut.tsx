// white-flash-logo-simplify-cut — White Flash Simplify: chuyển cảnh hạ chuẩn bằng loé trắng
// Wordmark nhiều màu chất liệu kim loại lỏng đứng yên với ánh sáng chảy, sau khi dồn lực thì từ tâm chữ nổ ra một nhát loé trắng quá sáng, khi độ phơi sáng hạ xuống thì cùng vị trí đã là wordmark bản phẳng —
// một lần loé trắng hoàn thành việc hạ chuẩn "màn trình diễn hoa lệ → hình ảnh chính thức".
//
// Thiết kế lại vòng hai (cực quang · kim loại lỏng → trang giấy chốt hình):
// - look = aurora (đoạn trình diễn nền tối); sau loé trắng hạ xuống mặt giấy dựng phim của brand mẫu (màu brand được thu về: giấy / mực / hổ phách).
//   Wordmark là wordmark của brand "brand mẫu" (toàn chữ thường, font wordmark độ đậm 700, 15 ký tự nên cỡ chữ ép xuống FS),
//   hai phiên bản cùng cỡ chữ cùng vị trí — người xem đọc ra "cùng một wordmark được tinh lọc", không phải đổi sang một tấm ảnh khác.
// - Chất cảm của đoạn kim loại lỏng là "chất liệu thật" chứ không phải một dải gradient: ① màu nền ngũ sắc chảy (tím → hồng → đào → xanh băng, background-size 300% chảy chậm)
//   ② sáng tối theo chiều dọc (trên sáng dưới tối, đọc ra có khối) ③ dải phản quang đường chân trời mạ crôm vắt ngang eo chữ ④ một highlight xiên quét qua (Q4: chỉ cho nhân vật chính một lần,
//   cắt vào hình chữ) ⑤ bloom ánh sáng mềm dưới chữ + phản chiếu mặt đất (lật, mờ dần). Phía sau một vệt dư huy cực quang + bụi trôi.
// - Loé trắng không phải cả khung đều đều hiện dần, mà là "ánh sáng nổ ra từ trong chữ": đoạn dồn lực wordmark sáng lên, một vệt lens flare anamorphic ngang kéo ra từ tâm chữ,
//   sau đó quầng sáng hướng tâm màu trắng từ tâm chữ trong 6f phủ kín toàn khung (ease-in bậc hai, càng lúc càng nhanh).
// - Đoạn chốt hình dùng "độ phơi sáng hạ xuống" thay cho fade-in: lớp trắng trong 22f quint-out lui đi, như mắt thích nghi với ánh sáng chói — wordmark bản phẳng bên dưới đã ở sẵn vị trí,
//   chỉ kèm một lần thu về lấy nét 1.03→1; sau đó phía trên wordmark biểu tượng brand mẫu được vẽ ra (khung ngắm mở ra trước, hổ phách cắt xiên trượt vào sau),
//   một đường ngắn màu hổ phách được vẽ, câu ngắn của brand nhô lên từng từ, hoàn thành khung khoá (bản thân biểu tượng không dùng chất cảm lỏng — quy chuẩn brand cấm gradient/phát sáng).
//
// Bảng thời gian (30fps, tổng 120f):
//   0–34    trình diễn: wordmark lỏng có mặt (khung 0 đã có), ngũ sắc chảy chậm, highlight quét qua một lần ở 6–34f, cả khung đẩy chậm 1→1.035
//   34–46   dồn lực: wordmark brightness 1→1.7, bloom tăng cường, lens flare ngang kéo ra (ease-in)
//   44–50   loé trắng: quầng trắng hướng tâm từ tâm chữ phủ kín (ease-in bậc hai), 50–54 trắng thuần hold (chỗ để thở)
//   54–76   độ phơi sáng hạ xuống: lớp trắng 1→0 (quint-out); wordmark bản phẳng 1.03→1 lấy nét
//   72–96   khoá: đường ngắn hổ phách vẽ ở 72–86, biểu tượng vẽ ở 74–96, câu ngắn của brand nhô lên từng từ từ 78f
//   96–120  hold: đẩy tới cực chậm 1→1.01 đứng khung
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, Grain, Vignette, mix, ramp } from '../../_fixtures/Polish';
import { Dust, LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, PITCH, BrandMark } from '../../_fixtures/Brand';

export const WHITE_FLASH_LOGO_SIMPLIFY_CUT_DURATION = 120;

const L = LOOKS.aurora;
const WORD = BRAND.name; // wordmark toàn chữ thường
const FS = 190; // wordmark 15 ký tự ép cỡ chữ theo bề rộng khung (wordmark giữ chỗ gốc 4 chữ cái là 300)
const CY = 500; // tâm y của wordmark
const FLASH0 = 44;
const WHITE = 50; // trắng hoàn toàn, khung đổi cảnh
const RECOVER = 54;

// Ba màu của bản phẳng: mặt giấy / mực / màu nhấn (đổi brand chỉ sửa ba màu này) — brand mẫu: giấy dựng phim / mực phim trường / hổ phách
const PAPER: [string, string] = ['#f7f5f0', '#ebe7de'];
const FLAT_INK: string = BRAND.ink;
const FLAT_ACCENT: string = BRAND.amber;
const MARK = 124; // kích thước biểu tượng brand mẫu phía trên wordmark ở đoạn khoá

const wordStyle: React.CSSProperties = {
  fontFamily: BRAND.font, fontSize: FS, fontWeight: 700, letterSpacing: '0.03em', lineHeight: 1, whiteSpace: 'nowrap',
};

// Văn bản wordmark: ở chữ "ft" sau f không thêm khoảng cách chữ, để hai nét ngang chồng lên nhau — với khoảng cách chữ +0.03em hai nét ngang vừa khít chạm nhau,
// khi cỡ chữ lớn đường nối sẽ lộ ra một đường sáng khử răng cưa
const wordText = (
  <>{WORD.slice(0, WORD.lastIndexOf('f'))}<span style={{ letterSpacing: 0 }}>f</span>{WORD.slice(WORD.lastIndexOf('f') + 1)}</>
);

const IRIS = 'linear-gradient(100deg, #7c6bff 0%, #b18cff 16%, #f472b6 32%, #ffc6a8 46%, #8fdcff 62%, #7c6bff 78%, #c58cff 90%, #7c6bff 100%)';

const centered = (y: number): React.CSSProperties => ({
  position: 'absolute', left: 0, right: 0, top: y - FS * 0.5, height: FS, display: 'flex', justifyContent: 'center', alignItems: 'center',
});

// Wordmark lỏng (nhiều lớp nền chồng trên một span và tất cả clip vào hình chữ)
const LiquidWord: React.FC<{ frame: number; bright: number }> = ({ frame, bright }) => {
  const flow = (frame * 1.1) % 300;
  const sheen = ramp(frame, 6, 28, EASE.swift); // highlight xiên quét qua một lần
  const sx = mix(-30, 130, sheen);
  const layers = [
    // highlight xiên (chỉ xuất hiện ở 6–34f)
    sheen > 0 && sheen < 1
      ? `linear-gradient(105deg, rgba(255,255,255,0) ${sx - 10}%, rgba(255,255,255,0.85) ${sx}%, rgba(255,255,255,0) ${sx + 10}%)`
      : 'linear-gradient(0deg, transparent, transparent)',
    // Đường chân trời mạ crôm: một dải sáng ở eo chữ + một dải tối bên dưới
    'linear-gradient(180deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.34) 49%, rgba(255,255,255,0.1) 52%, rgba(40,10,70,0.28) 56%, rgba(40,10,70,0) 68%)',
    // Khối theo chiều dọc: trên sáng dưới tối
    'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 38%, rgba(20,5,40,0) 60%, rgba(20,5,40,0.45) 100%)',
    IRIS,
  ];
  return (
    <span style={{
      ...wordStyle,
      backgroundImage: layers.join(', '),
      backgroundSize: '100% 100%, 100% 100%, 100% 100%, 300% 100%',
      backgroundPosition: `0 0, 0 0, 0 0, ${flow}% 0`,
      WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
      filter: bright > 1.001 ? `brightness(${bright.toFixed(3)}) saturate(${(1 / Math.sqrt(bright)).toFixed(3)})` : undefined,
      paddingBottom: 20,
    }}>{wordText}</span>
  );
};

export const WhiteFlashLogoSimplifyCut: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Đoạn trình diễn ──
  const push = 1 + 0.035 * ramp(frame, 0, FLASH0, EASE.smooth);
  const charge = ramp(frame, 34, 12, EASE.exit); // dồn lực 0→1 (càng lúc càng nhanh)
  const bright = 1 + 0.7 * charge;
  const flare = ramp(frame, 34, 14, EASE.exit);

  // ── Loé trắng ──
  const burst = ramp(frame, FLASH0, WHITE - FLASH0, (t) => t * t); // bán kính quầng trắng hướng tâm (ease-in bậc hai: 3 khung cuối mắt thường thấy rõ nó nuốt wordmark)
  const whiteHold = frame >= WHITE && frame < RECOVER ? 1 : 0;
  const recover = 1 - ramp(frame, RECOVER, 22, EASE.out); // độ phơi sáng hạ xuống 1→0
  const whiteA = frame < WHITE ? burst : frame < RECOVER ? 1 : recover;

  // ── Đoạn chốt hình ──
  const focus = ramp(frame, RECOVER - 2, 26, EASE.snappy);
  const flatScale = mix(1.03, 1, focus) * (1 + 0.01 * ramp(frame, 96, 24, EASE.smooth));
  const rule = ramp(frame, 72, 14, EASE.snappy);
  const mark = ramp(frame, 74, 14, EASE.snappy); // khung ngắm biểu tượng mở ra
  const cut = ramp(frame, 84, 12, EASE.snappy); // hổ phách cắt xiên trượt vào

  const dark = frame < WHITE;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: dark ? L.bg[1] : PAPER[0] }}>
      {dark ? (
        <>
          <Stage look={L} keyLight={{ x: 0.5, y: 0.2 }} fill={{ x: 0.82, y: 0.85 }} breathe={0.6}>
            <Dust look={L} count={36} seed={4} drift={0.2} opacity={0.5} />
            {/* Dư huy cực quang sau chữ */}
            <div style={{
              position: 'absolute', left: 360, right: 360, top: CY - 260, height: 520,
              background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha('#a78bfa', 0.28 + 0.25 * charge)} 0%, ${alpha('#f472b6', 0.08)} 45%, rgba(0,0,0,0) 72%)`,
            }} />
          </Stage>

          <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: `50% ${CY}px` }}>
            {/* bloom: bản sao mờ cùng màu */}
            <div style={{ ...centered(CY), opacity: 0.42 + 0.4 * charge, filter: 'blur(38px)' }}>
              <span style={{ ...wordStyle, backgroundImage: IRIS, backgroundSize: '300% 100%', backgroundPosition: `${(frame * 1.1) % 300}% 0`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{wordText}</span>
            </div>
            {/* Phản chiếu mặt đất: lật + mờ dần */}
            <div style={{
              ...centered(CY + FS * 0.86), transform: 'scaleY(-1)', opacity: 0.22,
              WebkitMaskImage: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,0.4) 30%, transparent 62%)',
              maskImage: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,0.4) 30%, transparent 62%)',
            }}>
              <LiquidWord frame={frame} bright={bright} />
            </div>
            {/* Wordmark chính */}
            <div style={centered(CY)}>
              <LiquidWord frame={frame} bright={bright} />
            </div>
            {/* Lens flare ngang: kéo ra từ tâm chữ */}
            {flare > 0 && (
              <>
                {/* Flare: quầng sáng rộng mà mềm + lõi sáng mảnh (hai đầu lõi mờ dần, không thêm bóng đổ viền — nếu không đường sáng sẽ có một vòng viền tối) */}
                <div style={{
                  position: 'absolute', left: 960 - 1100 * flare, width: 2200 * flare, top: CY - 24, height: 48,
                  background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha('#e9e2ff', 0.55 * flare)} 0%, rgba(233,226,255,0) 100%)`,
                }} />
                <div style={{
                  position: 'absolute', left: 960 - 1000 * flare, width: 2000 * flare, top: CY - 2, height: 4,
                  background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${(0.95 * flare).toFixed(3)}) 50%, rgba(255,255,255,0) 100%)`,
                }} />
                <div style={{
                  position: 'absolute', left: 960 - 900 * flare, width: 1800 * flare, top: CY - 90, height: 180,
                  background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha('#d8ccff', 0.45 * flare)} 0%, rgba(216,204,255,0) 70%)`,
                }} />
              </>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Mặt giấy: trắng lạnh pha chút tím + ánh sáng mềm phía trên + vignette nhẹ + hạt */}
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${PAPER[0]} 0%, ${PAPER[1]} 100%)` }} />
          <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 40%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)' }} />
          <Vignette strength={0.1} inner={0.5} color="#2a2620" />
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${flatScale.toFixed(5)})`, transformOrigin: `50% ${CY}px` }}>
            <div style={centered(CY)}>
              <span style={{ ...wordStyle, color: FLAT_INK, paddingBottom: 20 }}>{wordText}</span>
            </div>
            {/* Khoá: biểu tượng brand mẫu (khung ngắm mở ra → hổ phách cắt xiên trượt vào) + đường ngắn hổ phách + câu ngắn của brand */}
            <div style={{ position: 'absolute', left: 960 - MARK / 2, top: CY - FS * 0.5 - 44 - MARK }}>
              <BrandMark size={MARK} tone="light" frameProgress={mark} cutProgress={cut} />
            </div>
            <div style={{
              position: 'absolute', left: 960 - 48, top: CY + FS * 0.5 + 62, width: 96, height: 5, borderRadius: 3,
              background: FLAT_ACCENT, transform: `scaleX(${rule.toFixed(4)})`,
            }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: CY + FS * 0.5 + 106, textAlign: 'center', color: '#716d64', ...type(46, 480) }}>
              <TextReveal text={PITCH.en.motto} by="word" variant="rise" start={78} each={18} gap={4} />
            </div>
          </div>
          <Grain opacity={0.04} />
        </>
      )}

      {/* Loé trắng: trước hết là quầng trắng hướng tâm mở ra từ tâm chữ, kín khung thì cả lớp trắng, rồi lui đi theo độ phơi sáng hạ xuống */}
      {whiteA > 0.001 && (
        frame < WHITE ? (
          <AbsoluteFill style={{
            background: `radial-gradient(circle ${(80 + burst * 1500).toFixed(1)}px at 50% ${CY}px, rgba(255,255,255,1) 0%, rgba(255,255,255,${(0.6 + 0.4 * burst).toFixed(3)}) 55%, rgba(255,255,255,0) 100%)`,
            opacity: Math.min(1, burst * 1.4),
          }} />
        ) : (
          <AbsoluteFill style={{ background: '#ffffff', opacity: whiteHold ? 1 : whiteA }} />
        )
      )}
    </AbsoluteFill>
  );
};
