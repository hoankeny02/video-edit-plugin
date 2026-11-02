# Ghi nhận giấy phép BGM

`assets/audio/` chỉ giữ các BGM dự phòng. SFX được tải từ Freesound theo từng dự án, nguồn và giấy phép ghi vào
`public/audio/sfx/audio-manifest.json` và `FREESOUND-CREDITS.md` của dự án đó,
quy trình xem [sfx-sourcing.md](../../references/sfx-sourcing.md).
Bản ghi gốc của các SFX cũ trong mẫu xem [nguồn audio của mẫu](../../template/public/audio/ATTRIBUTION.md).

## bgm/ (BGM dự phòng, Mixkit Stock Music Free License: không cần ghi công, dùng thương mại được)

| Tên file | Tên bài gốc | Nghệ sĩ | Thể loại | BPM | URL |
|---|---|---|---|---|---|
| `bgm-tech-house.mp3` | (dùng từ lô đầu, không truy ngược được từng bài) | — | Tech House | ~124 | Mixkit, kiểm tra lại trước khi dùng thương mại |
| `cat-walk.mp3` | Cat Walk | Arulo | House | ~129 | https://assets.mixkit.co/music/371/371.mp3 |
| `g-eazy-nba-type.mp3` | G Eazy NBA type | Arulo | Hip Hop | ~86 | https://assets.mixkit.co/music/403/403.mp3 |
| `house-vibez.mp3` | House Vibez | Lily J | House | ~123 | https://assets.mixkit.co/music/745/745.mp3 |
| `tonight-hiphop.mp3` | Tonight | Michael Ramir C. | Hip Hop | ~103 | https://assets.mixkit.co/music/841/841.mp3 |

BPM đo thực tế bằng librosa (phương pháp khớp bình phương tối thiểu lưới beat, xem references/music-beat-sync.md).
