// lead-word-zoom-assemble — từ đầu tiên tiến lại vào chỗ rồi ghép câu
// Từ đầu tiên chiếm giữa khung hình với cỡ chữ 2.3 lần, trong lúc hold tiếp tục tiến về phía người xem 6%, sau đó một đường cong đồng thời
// hoàn thành "co về cỡ chữ cuối" và "cả dòng trượt trái về bố cục cuối cùng", các từ sau từ bên phải đẩy vào từ ngoài ô của mình 0.5em;
// trong cùng cửa sổ thời gian cả dòng dịch lên thì dòng phụ nổi lên, dừng một nhịp rồi cả cảnh crash-zoom tiến lại mất nét giao cho cảnh quay kế tiếp.
//
// Điểm sống còn của cảm giác tay là điểm tựa: transform-origin theo chiều ngang ghim ở **tâm từ đầu tiên**, theo chiều dọc ghim ở **đường cơ sở** —
// hai điểm này là neo duy nhất cả quá trình không được di chuyển, lúc mount đo thực một lần (đường cơ sở đọc bằng
// offsetTop của inline-block kích thước 0), nếu không trong lúc phóng thu chữ sẽ rung đường cơ sở từng frame.
// Tham số hiệu chuẩn theo 1920×1080.
// Lớp chất cảm (bản sửa): mesh bốn màu thu thành nền tương phản thấp "đèn chính chàm + một vệt dư sáng ấm" + hạt + vignette;
// từ đầu tiên vào cảnh kèm mất nét 8px→0 (cùng 6f với fade-in); đoạn co về theo tốc độ scale cho mất nét tức thời (≤3.5px, ổn định thì về 0),
// phóng thu lớn không còn "co cứng"; cả dòng dịch lên được đẩy sớm lên f32–46, dòng thương hiệu đứng yên 26f rồi mới crash; màu nhấn thống nhất là chàm của lô.
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { Grain, Vignette } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  getRemotionEnvironment,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const LEAD_WORD_ZOOM_ASSEMBLE_DURATION = 84; // 2.8s @30fps

// ---- Hằng số biên đạo ----
const TEXT = `Introducing ${BRAND.short}`;
const HIGHLIGHT_WORD: string = BRAND.short; // Từ khớp chính xác đổi màu nhấn: từ thương hiệu vào chỗ là tự có highlight
const FONT_SIZE = 96;
const INITIAL_SCALE = 2.3; // Bội số phóng của từ đầu tiên lúc khởi đầu
const INTRO_DURATION = 6; // f: từ đầu tiên fade-in
const HOLD_DURATION = 12; // f: từ đầu tiên dừng ở đỉnh (tiến lại diễn ra ở đoạn này)
const PUSH_SCALE = 1.06; // Bội số tiếp tục tiến lại trong lúc hold
const RECEDE_DURATION = 12; // f: co về cỡ chữ cuối
const ASSEMBLE_DURATION = 24; // f: cả dòng trượt trái vào chỗ
const WORD_DELAY = 6; // f: từ thứ hai bắt đầu đẩy vào sau điểm bắt đầu co về
const WORD_STAGGER = 4; // f: lệch pha giữa các từ sau
const WORD_DURATION = 12; // f: hành trình đẩy vào của từ đơn
const WORD_PUSH = 0.5; // em: vị trí bắt đầu của từ sau cách bên phải ô của chính nó bao xa
const WORD_FADE = 2; // f: từ sau fade-in (cố ý cực ngắn — là bị đẩy vào, không phải fade vào)
const LETTER_SPACING = '-0.03em';

// ---- Lớp cảnh ----
const LIFT: [number, number] = [32, 46]; // f: cả dòng dịch lên + dòng phụ xuất hiện cùng frame (chồng đuôi trượt trái 4f, đọc thành một hơi)
const LIFT_DISTANCE = -56; // px
const SUBLINE = 'One shot card, one motion recipe — copy, paste, render.';
const CRASH_FRAMES = 12; // f: số frame kết thúc mà crash-zoom cuối đoạn chiếm
const CRASH_SCALE = 0.2;
const CRASH_BLUR = 9;

const INK = '#1d1d1f';
const INK_DIM = '#6e6f76';
const ACCENT = '#5b63d3';
// Font stack Display của system đứng trước (-apple-system trong Chrome headless thường không phân giải được, sẽ rơi xuống PingFang)
const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", "Be Vietnam Pro", Inter, Arial, sans-serif';
const MESH_BG =
  'radial-gradient(56% 50% at 26% 24%, rgba(91,99,211,0.16) 0%, rgba(91,99,211,0) 72%),' +
  'radial-gradient(50% 46% at 80% 82%, rgba(255,180,120,0.10) 0%, rgba(255,180,120,0) 72%),' +
  'radial-gradient(70% 60% at 50% 46%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 70%),' +
  'linear-gradient(180deg, #f6f6f8 0%, #efeff2 100%)';

/** Từ đầu tiên trôi về phía người xem: nhanh trước rồi dừng, treo ở đỉnh */
const PUSH_EASE = Easing.bezier(0.25, 1, 0.5, 1);
/** Co về và trượt trái dùng chung một đường cong — hai động tác phải đọc thành một chuyển động, không được mỗi cái đi một đường */
const ZOOM_EASE = Easing.bezier(0.5, 0, 0.05, 1);
/** Từ sau đẩy vào ô: xuất phát nhanh, hạ cánh dài và mềm */
const WORD_EASE = Easing.bezier(0.22, 0.8, 0.36, 1);

// Scale cả dòng: hold tiến lại + co về hai đoạn cộng lại (giữa hai đoạn không có điểm gãy vận tốc)
const lineScale = (f: number) =>
  interpolate(f, [0, HOLD_DURATION], [INITIAL_SCALE, INITIAL_SCALE * PUSH_SCALE], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: PUSH_EASE,
  }) +
  interpolate(f, [HOLD_DURATION, HOLD_DURATION + RECEDE_DURATION], [0, 1 - INITIAL_SCALE * PUSH_SCALE], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ZOOM_EASE,
  });

const TextReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();

  // Bề rộng cả dòng, tỉ lệ tâm từ đầu tiên, vị trí đường cơ sở: chỉ đo một lần lúc mount, trước khi đo xong thì treo render
  const lineRef = useRef<HTMLSpanElement>(null);
  const leadRef = useRef<HTMLSpanElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const [handle] = useState(() => delayRender('lead-word-zoom-assemble: measure line'));
  const [metrics, setMetrics] = useState<{
    lineWidth: number;
    leadRatio: number;
    baseline: number;
  } | null>(null);

  useEffect(() => {
    const line = lineRef.current;
    const lead = leadRef.current;
    if (!line || !lead) {
      continueRender(handle);
      return;
    }
    setMetrics({
      lineWidth: line.offsetWidth,
      leadRatio: (lead.offsetLeft + lead.offsetWidth / 2) / line.offsetWidth,
      baseline: baselineRef.current?.offsetTop ?? line.offsetHeight * 0.8,
    });
  }, [handle]);

  useEffect(() => {
    if (metrics) continueRender(handle);
  }, [metrics, handle]);

  const words = TEXT.split(' ').filter(Boolean);
  const ready = metrics !== null;
  const leadRatio = metrics?.leadRatio ?? 0.14;
  const lineWidth = metrics?.lineWidth ?? width * 0.5;
  const baseline = metrics?.baseline ?? FONT_SIZE * 0.88;

  const zoomStart = HOLD_DURATION;
  // Từ đầu tiên đi từ "chính giữa khung hình" tới "vị trí của chính nó trong dòng", dịch chuyển chính là độ lệch tâm này
  const slideDistance = lineWidth * (0.5 - leadRatio);
  // Mất nét lúc từ đầu tiên vào cảnh: đồng bộ với fade-in 6f 8px→0 (đơn vị trước scale, phóng theo 2.3×)
  const introBlur = interpolate(frame, [0, INTRO_DURATION], [8 / INITIAL_SCALE, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <span
        ref={lineRef}
        style={{
          position: 'relative',
          display: 'inline-block',
          fontSize: FONT_SIZE,
          fontWeight: 600,
          color: INK,
          letterSpacing: LETTER_SPACING,
          lineHeight: 1.1,
          whiteSpace: 'nowrap',
          fontFamily: SANS,
          transformOrigin: `${leadRatio * 100}% ${baseline}px`,
          scale: lineScale(frame),
          // Mất nét tức thời đoạn co về: theo tốc độ scale (đỉnh khoảng 0.3/frame → ≈3px), ổn định thì bằng 0
          filter: (() => {
            const v = Math.abs(lineScale(frame + 0.5) - lineScale(frame - 0.5));
            const b = Math.min(3.5, v * 10) + introBlur;
            return b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined;
          })(),
          translate: `${interpolate(
            frame,
            [zoomStart, zoomStart + ASSEMBLE_DURATION],
            [slideDistance, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ZOOM_EASE },
          )}px`,
          opacity: ready ? 1 : 0,
          textRendering: 'geometricPrecision',
          ...(getRemotionEnvironment().isRendering ? null : { willChange: 'transform' as const }),
        }}
      >
        {words.map((word, i) => {
          const isLead = i === 0;
          const pushStart = zoomStart + WORD_DELAY + (i - 1) * WORD_STAGGER;
          const opacity = isLead
            ? interpolate(frame, [0, INTRO_DURATION], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            : interpolate(frame, [pushStart, pushStart + WORD_FADE], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
          return (
            <Fragment key={i}>
              <span
                ref={isLead ? leadRef : undefined}
                style={{
                  display: 'inline-block',
                  opacity,
                  color: word === HIGHLIGHT_WORD ? ACCENT : undefined,
                  translate: isLead
                    ? undefined
                    : `${interpolate(
                        frame,
                        [pushStart, pushStart + WORD_DURATION],
                        [WORD_PUSH * FONT_SIZE, 0],
                        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: WORD_EASE },
                      )}px`,
                }}
              >
                {word}
              </span>
              {/* Khoảng trắng giữa từ phải đặt bên ngoài inline-block — đi theo trong từ sẽ bị hộp dòng cắt, các từ sẽ dính vào nhau */}
              {i < words.length - 1 ? ' ' : null}
            </Fragment>
          );
        })}
        {/* Thước đường cơ sở: inline-block kích thước 0, offsetTop của nó chính là đường cơ sở */}
        <span ref={baselineRef} style={{ display: 'inline-block', width: 0, height: 0 }} />
      </span>
    </AbsoluteFill>
  );
};

export const LeadWordZoomAssemble: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const lift = interpolate(frame, LIFT, [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const crash = interpolate(
    frame,
    [durationInFrames - CRASH_FRAMES, durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) },
  );

  return (
    <AbsoluteFill style={{ background: MESH_BG, fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          transform: `scale(${1 + crash * CRASH_SCALE})`,
          filter: crash > 0.01 ? `blur(${crash * CRASH_BLUR}px)` : undefined,
          opacity: 1 - crash * 0.55,
        }}
      >
        <AbsoluteFill style={{ transform: `translateY(${lift * LIFT_DISTANCE}px)` }}>
          <TextReveal />
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            marginTop: 62,
            textAlign: 'center',
            fontSize: 34,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            color: INK_DIM,
            opacity: lift,
            transform: `translateY(${(1 - lift) * 16}px)`,
          }}
        >
          {SUBLINE}
        </div>
      </AbsoluteFill>
      <Vignette strength={0.12} inner={0.5} color="#2a2c36" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
