import React from "react";
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame } from "remotion";
import type { ProjectData } from "../types";
import { CARDS } from "../cards/registry";
import { MANIFEST } from '../cards/projectCards';
import { themedProps, themedBackground } from '../theme';

/** Ánh xạ lại thời gian: khung cục bộ của clip → khung nguồn của thẻ (inOffset + f × speed).
 *  Mọi thẻ đều là hàm thuần của frame (tween đều clamp), nên đổi tốc độ / cắt đầu / đóng băng khi vượt thời lượng đều an toàn.
 *  Không đổi tốc độ và không cắt đầu thì đi thẳng, không bọc Freeze — thẻ chứa Audio/Video cần phát gốc (Freeze sẽ chặn mất tiếng). */
const TimeRemap: React.FC<{
  inOffset: number;
  speed: number;
  children: React.ReactNode;
}> = ({ inOffset, speed, children }) => {
  const frame = useCurrentFrame();
  if (speed === 1 && inOffset === 0) return <>{children}</>;
  return <Freeze frame={Math.max(0, inOffset + frame * speed)}>{children}</Freeze>;
};

export const MainComposition: React.FC<{ project: ProjectData }> = ({ project }) => {
  // Trong UI tracks[0] là track trên cùng → render sau cùng (phủ lên trên)
  const ordered = [...project.tracks].reverse();
  return (
    <AbsoluteFill style={{ background: themedBackground(project, MANIFEST) ?? "#0e0e10" }}>
      {ordered.map(
        (track) =>
          !track.hidden &&
          track.clips.map((clip) => {
            const card = CARDS[clip.cardId];
            if (!card) return null;
            const Comp = card.component;
            const duration = Math.max(1, Math.round(clip.duration));
            const props: Record<string, unknown> = themedProps(MANIFEST, card, project.themeId, clip.props, project.themeColors);
            // Component thành phẩm dùng `duration`/`dur` để tính mờ dần khi ra: chèn thời lượng nguồn của clip, khi kéo dài / cắt ngắn thì mờ dần dời theo
            if (card.durationProp)
              props[card.durationProp] = Math.max(1, Math.round(clip.inOffset + duration * clip.speed));
            // Thẻ âm thanh: cắt đầu / đổi tốc độ giao cho <Audio trimBefore playbackRate> trong thẻ,
            // không được bọc Freeze (sẽ chặn đứng phát gốc), cũng không cần bọc layer
            if (card.kind === "audio") {
              return (
                <Sequence key={clip.id} from={clip.start} durationInFrames={duration}>
                  <Comp {...props} inOffset={clip.inOffset} speed={clip.speed} />
                </Sequence>
              );
            }
            return (
              <Sequence key={clip.id} from={clip.start} durationInFrames={duration}>
                <AbsoluteFill
                  style={{
                    opacity: clip.opacity,
                    transform: `translate(${clip.x}px, ${clip.y}px) scale(${clip.scale})`,
                  }}
                >
                  {card.kind === "video" ? (
                    // Thẻ video: như thẻ âm thanh, đi qua kênh phát gốc, giữ lớp bọc layer
                    <Comp {...props} inOffset={clip.inOffset} speed={clip.speed} />
                  ) : (
                    <TimeRemap inOffset={clip.inOffset} speed={clip.speed}>
                      <Comp {...props} />
                    </TimeRemap>
                  )}
                </AbsoluteFill>
              </Sequence>
            );
          }),
      )}
    </AbsoluteFill>
  );
};
