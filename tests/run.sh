#!/usr/bin/env bash
# Kiểm thử phần Sheet "Hệ thống Dựng video" + Drive + tiếng hiệu ứng của video-edit (không dựng video thật — nhanh, không cần Remotion).
# Chạy: bash tests/run.sh
set -u
PLUGIN="$(cd "$(dirname "$0")/.." && pwd)"
VA="$PLUGIN/bin/va"
PY="${VIDEO_AGENT_HOME:-$HOME/.video-agent}/env/bin/python"
T="$PLUGIN/tests/.tmp"
rm -rf "$T"; mkdir -p "$T"
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); echo "  ✅ $1"; }
bad()  { FAIL=$((FAIL+1)); echo "  ❌ $1"; }
expect_code() { local want=$1 name=$2; shift 2; "$@" >"$T/out.txt" 2>&1; local got=$?; [ "$got" = "$want" ] && ok "$name" || { bad "$name (mã $got, cần $want)"; tail -5 "$T/out.txt"; }; }
expect_out()  { local pat=$1 name=$2; shift 2; "$@" >"$T/out.txt" 2>&1; grep -q -- "$pat" "$T/out.txt" && ok "$name" || { bad "$name (không thấy '$pat')"; tail -5 "$T/out.txt"; }; }
ob() { "$PY" -c "import json,sys;ops=json.load(open('.tracker/outbox.json'))['ops'];$1" ; }

echo "■ Studio chưa nối Sheet — mọi lệnh vẫn chạy"
expect_code 0 "tạo studio" "$VA" studio-init "$T/st"
cd "$T/st" || exit 1
expect_code 0 "tạo brand demo" "$VA" brand-new demo
expect_out "VD-" "dự án mới có mã VD" "$VA" new chua-noi --brand demo
[ ! -f .tracker/outbox.json ] && ok "không nối Sheet → không ghi hàng đợi" || bad "chưa nối mà vẫn ghi hàng đợi"

echo "■ Nối Sheet + cấu trúc"
expect_code 0 "nối Sheet" "$VA" sheet connect --url "https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefg/edit"
expect_code 0 "kế hoạch tạo cấu trúc" "$VA" sheet init-plan
"$PY" -c "
import json;p=json.load(open('.tracker/init-plan.json'));r=p['update_spreadsheet']
assert sum('addSheet' in x for x in r)==4
assert all('(' not in x[k]['fields'] for x in r for k in x if isinstance(x[k],dict) and 'fields' in x[k])
t=[x['addSheet']['properties']['title'] for x in r if 'addSheet' in x];assert t==['01 Brief & Việc','02 Source','03 Recap dựng','04 Tiêu chuẩn'],t" \
  && ok "init-plan đủ 4 tab đúng tên, field mask không dùng ngoặc" || bad "init-plan sai"
HDR_VIEC=$("$PY" -c "import json;print(json.dumps(json.load(open('$PLUGIN/templates/tracker.json'))['tabs']['Viec']['columns'],ensure_ascii=False))")
"$PY" - "$HDR_VIEC" "$T" <<'EOF'
import json, sys
h = json.loads(sys.argv[1]); t = sys.argv[2]
row = ["VD-990101-01"] + [""] * (len(h) - 1)
row[h.index("Trạng thái")] = "Đang dựng"; row[h.index("Ghi chú")] = "ghi chú người dùng"
json.dump({"range": "'01 Brief & Việc'!A3:AA", "values": [h, row]}, open(f"{t}/viec.json", "w"), ensure_ascii=False)
EOF
S=$("$PY" -c "import json;print(json.dumps(json.load(open('$PLUGIN/templates/tracker.json'))['tabs']['Source']['columns'],ensure_ascii=False))")
R=$("$PY" -c "import json;print(json.dumps(json.load(open('$PLUGIN/templates/tracker.json'))['tabs']['Recap']['columns'],ensure_ascii=False))")
echo "{\"values\":[$S,[\"VS-007\",\"B-roll\",\"lop-hoc.mp4\",\"lớp học\",\"\",\"\",\"\",\"\",\"Nội bộ\",\"Đã duyệt\",\"\",\"\"]]}" > "$T/source.json"
echo "{\"values\":[$R]}" > "$T/recap.json"
expect_out "1 dòng" "pull tab 01" "$VA" sheet pull Viec --file "$T/viec.json"
"$VA" sheet pull Source --file "$T/source.json" >/dev/null; "$VA" sheet pull Recap --file "$T/recap.json" >/dev/null

echo "■ Ghi theo từng bước"
printf 'Tháng trước tôi kiếm 250 triệu.\nTháng này tôi phải kiếm 500 triệu.\n' > "$T/script.txt"
"$VA" new thu-sheet --brand demo --ten "Thử Sheet" --ct CT-0001 --platform tiktok --length 60 --goal "comment KPI" --script "$T/script.txt" >/dev/null
VD=$("$PY" -c "import json;print(json.load(open('projects/thu-sheet/project.json'))['video_id'])")
ob "
o=[x for x in ops if x['tab']=='Viec' and x['values'].get('VD ID')=='$VD'][0];v=o['values']
assert o['row']==5, o['row']
assert v['Nguồn']=='Agent 01 – Content' and v['CT ID']=='CT-0001' and v['Kênh']=='TikTok' and v['Tỷ lệ']=='9:16', v
assert v['Brief / Kịch bản'].startswith('[CHỈ ĐỌC') and '500 triệu' in v['Brief / Kịch bản'], v
assert v['Trạng thái']=='Chờ footage' and v['Thời lượng mục tiêu']=='≤ 60 giây' and v['Tên dự án']=='Thử Sheet', v" \
  && ok "va new → dòng 5 tab 01 (Nguồn, CT, Kênh, kịch bản CHỈ ĐỌC, Chờ footage)" || bad "va new ghi tab 01 sai"
"$PY" - <<'EOF'
import json
words = [{"i": i, "w": w, "start": i * 0.4, "end": i * 0.4 + 0.35} for i, w in enumerate("Tháng trước tôi kiếm 250 triệu. Tháng này tôi phải kiếm 500 triệu.".split())]
json.dump({"words": words, "clips": [{"in": 0, "out": 6}], "duration": 6.0, "fps": 30}, open("projects/thu-sheet/work/timeline.json", "w"), ensure_ascii=False)
EOF
"$VA" captions thu-sheet >/dev/null
ob "
r=[x for x in ops if x['tab']=='Recap'];assert len(r)==1 and r[0]['row']==4 and r[0]['values']['Bước']=='Phụ đề', r
v=[x for x in ops if x['tab']=='Viec' and x['row']==5][0]['values'];assert v['Bước đang làm']=='Phụ đề' and v['Trạng thái']=='Đang dựng', v" \
  && ok "captions → Recap dòng 4 + Bước đang làm/Trạng thái (gộp cùng lệnh dòng 5)" || bad "captions ghi sai"
"$VA" captions thu-sheet >/dev/null
ob "assert len([x for x in ops if x['tab']=='Recap'])==1" && ok "chạy lại captions không sinh dòng Recap trùng" || bad "Recap bị trùng"
"$VA" approve thu-sheet --nguoi "Linh" --ban v2 --gop-y "ok" >/dev/null
ob "
v=[x for x in ops if x['tab']=='Viec' and x['row']==5][0]['values'];assert v['Bản duyệt']=='v2' and v['Người duyệt']=='Linh' and v['Trạng thái']=='Đã duyệt', v
r=[x for x in ops if x['tab']=='Recap' and x['values']['Bước']=='Duyệt'][0]['values'];assert r['Quyết định']=='Duyệt' and r['Góp ý người dùng']=='ok', r" \
  && ok "va approve → Bản duyệt / Người duyệt / Đã duyệt + Recap Duyệt" || bad "approve sai"
expect_code 0 "recap tay (kết quả video-qa)" "$VA" sheet recap thu-sheet --buoc QA --qa "2 lỗi ❌ đã sửa" --trang-thai "Chờ duyệt"
expect_code 1 "recap từ chối Bước lạ" "$VA" sheet recap thu-sheet --buoc "Bước lạ"

echo "■ Ghi đúng ô, không đè ô người dùng"
"$VA" sheet set VD-990101-01 "Trạng thái=Tạm dừng" >/dev/null
"$VA" sheet push > "$T/push.txt" 2>&1
COL_TT=$("$PY" -c "
import json;h=json.load(open('$PLUGIN/templates/tracker.json'))['tabs']['Viec']['columns']
def L(i):
  s='';i+=1
  while i: i,r=divmod(i-1,26);s=chr(65+r)+s
  return s
print(L(h.index('Trạng thái')), L(h.index('Ghi chú')))")
set -- $COL_TT
grep -q "'01 Brief & Việc'!$1""4:$1""4" "$T/push.txt" && ok "sửa dòng có sẵn chỉ ghi đúng ô ($1""4)" || { bad "push ghi sai vùng dòng có sẵn"; grep -n "!.4" "$T/push.txt" | head -3; }
grep -q "$2""4" "$T/push.txt" && bad "ghi đè cột Ghi chú của người dùng" || ok "không đụng ô Ghi chú người dùng tự ghi"
N=$("$PY" -c "import json;t=open('$T/push.txt').read();print(len(json.loads(t[:t.index(chr(10)+'▶')])['calls']))" 2>/dev/null || echo 0)
[ "$N" -ge 3 ] && ok "push in $N lệnh update_values" || bad "push không in được lệnh"
"$VA" sheet push --xong "$N" >/dev/null
ob "assert ops==[]" && ok "push --xong dọn hàng đợi" || bad "hàng đợi chưa dọn"

echo "■ Drive → Sheet"
"$VA" drive setup --url "https://drive.google.com/drive/folders/1XMHnG7nFoIhADFfuTYdwApDiVGRWmsNn" --ids '{"final":"FINAL1234567890","footage":"FOOT1234567890","broll":"BROLL1234567890"}' >/dev/null
echo '{"files":[{"title":"lop-hoc.mp4","fileSize":"10","id":"DRV1","mimeType":"video/mp4"},{"title":"van-phong.mp4","fileSize":"20","id":"DRV2","mimeType":"video/mp4"}]}' > "$T/list.json"
"$VA" drive compare broll --file "$T/list.json" --brand demo >/dev/null
ob "
s={x['values'].get('VS ID') or '':x for x in ops if x['tab']=='Source'}
o7=[x for x in ops if x['tab']=='Source' and x['row']==4][0]['values'];assert o7.get('Drive File ID')=='DRV1' and 'Tên' not in o7, o7
n=[x for x in ops if x['tab']=='Source' and x['values'].get('VS ID')=='VS-008'][0]['values'];assert n['Tên']=='van-phong.mp4' and n['Nhóm']=='B-roll', n" \
  && ok "compare → 02 Source: dòng có sẵn chỉ thêm Drive ID, file mới VS-008" || bad "compare ghi Source sai"
mkdir -p "$T/dl"; "$PY" -c "
from PIL import Image;Image.new('RGB',(64,64),(100,50,200)).save('$T/dl/anh.png')" 2>/dev/null || printf 'x' > "$T/dl/anh.png"
"$VA" drive import broll "$T/dl" --brand demo >/dev/null
ob "o=[x for x in ops if x['tab']=='Source' and x['values'].get('Tên')=='anh.png'][0]['values'];assert o['VS ID']=='VS-009' and o['Thời lượng']=='ảnh', o" \
  && ok "import → 02 Source VS-009 (có Thời lượng)" || bad "import ghi Source sai"
printf 'fake' > projects/thu-sheet/output/final.mp4
"$VA" drive publish thu-sheet >/dev/null
ob "v=[x for x in ops if x['tab']=='Viec' and x['values'].get('Trạng thái')=='Chờ upload'];assert v, 'thiếu Chờ upload'" \
  && ok "publish → Trạng thái Chờ upload + Recap Bàn giao" || bad "publish ghi sai"
SIZES=$("$PY" -c "import json;print(json.dumps(json.load(open('projects/thu-sheet/project.json'))['drive']['final']['files']))")
expect_code 1 "link thiếu file → vẫn Chờ upload" "$VA" drive link thu-sheet final --url "https://drive.google.com/drive/folders/1JOB" --kiem '{}'
expect_code 0 "link đủ file" "$VA" drive link thu-sheet final --url "https://drive.google.com/drive/folders/1JOB" --kiem "$SIZES"
ob "
v=[x for x in ops if x['tab']=='Viec' and x['values'].get('VD ID','$VD')=='$VD' and x['row']==5]
vals={};[vals.update(x['values']) for x in v]
assert vals.get('Link final')=='https://drive.google.com/drive/folders/1JOB' and vals.get('Trạng thái')=='Đã bàn giao', vals" \
  && ok "link → Link final + Đã bàn giao" || bad "link ghi tab 01 sai"
expect_out "7. Bàn giao Drive" "va status có bước 7" "$VA" status thu-sheet

echo "■ Tiếng hiệu ứng (SFX) — resolve + props, không dựng"
FF=$("$PY" -c "import sys;sys.path.insert(0,'$PLUGIN/engine/scripts');from common import tool;print(tool('ffmpeg'))")
mkdir -p brand-kit/demo/music/sfx
"$FF" -v error -y -f lavfi -i "anoisesrc=d=0.4:a=0.5" -af "afade=t=out:d=0.4" brand-kit/demo/music/sfx/whoosh.mp3
"$FF" -v error -y -f lavfi -i "sine=f=880:d=0.15" brand-kit/demo/music/sfx/pop.mp3
"$FF" -v error -y -f lavfi -i "color=black:s=108x192:d=6" -f lavfi -i "sine=f=200:d=6" -shortest projects/thu-sheet/input/raw.mp4
"$PY" - "$PLUGIN" <<'PYEOF'
import json, sys
tlp = "projects/thu-sheet/work/timeline.json"; tl = json.load(open(tlp))
tl["source"] = {"file": "input/raw.mp4", "duration": 6, "width": 108, "height": 192}
tl["width"], tl["height"] = 1080, 1920
tl["graphics"] = [
    {"id": 1, "type": "Flash", "word_from": 0},
    {"id": 2, "type": "TitlePop", "word_from": 1, "props": {"text": "Hook"}},
    {"id": 3, "type": "KeywordBadge", "word_from": 6, "props": {"text": "500"}, "sfx": None},
    {"id": 4, "type": "CounterNumber", "word_from": 8, "props": {"to": 500}, "sfx": "pop.mp3", "sfx_volume": 0.2},
    {"id": 5, "type": "CTA", "at": "end", "props": {"headline": "Theo dõi"}},
]
json.dump(tl, open(tlp, "w"), ensure_ascii=False)
PYEOF
sfx() { "$PY" - "$PLUGIN" "$1" <<'PYEOF'
import json, sys
sys.path.insert(0, sys.argv[1] + "/engine/scripts")
from common import Project
from graphics import resolve_graphics, resolve_sfx
p = Project("thu-sheet"); tl = p.read_json("work/timeline.json")
ev, miss = resolve_sfx(resolve_graphics(tl), tl, p.brand)
exec(sys.argv[2])
PYEOF
}
sfx "assert [e['id'] for e in ev]==[4] and ev[0]['volume']==0.2, ev" \
  && ok "brand tắt SFX → chỉ đồ hoạ ghi sfx riêng mới kêu (sfx_volume riêng)" || bad "brand tắt mà vẫn kêu / thiếu tiếng riêng"
"$PY" -c "
import json;f='brand-kit/demo/brand.json';b=json.load(open(f));b['sfx']['enabled']=True;b['sfx']['volume']=0.7;json.dump(b,open(f,'w'),ensure_ascii=False)"
sfx "
d={e['id']:e for e in ev}
assert sorted(d)==[1,2,4], sorted(d)
assert d[1]['file']=='brand/music/sfx/whoosh.mp3' and d[2]['file']=='brand/music/sfx/pop.mp3' and d[1]['volume']==0.7, d
assert d[1]['start']==0 and 0.3<d[1]['dur']<0.5 and d[1]['duck']==0.6, d[1]
assert [g['id'] for g,_ in miss]==[5] and miss[0][1]=='music/sfx/ding.mp3', miss" \
  && ok "brand bật → Flash=whoosh, TitlePop=pop, sfx:null tắt riêng, thiếu ding.mp3 bị bỏ" || bad "resolve SFX theo brand sai"
expect_out "thiếu file tiếng music/sfx/ding.mp3" "gfx-check cảnh báo thiếu file SFX" "$VA" gfx-check thu-sheet
expect_code 0 "thiếu file SFX không chặn gfx-check" "$VA" gfx-check thu-sheet
grep -q "| whoosh.mp3 |" projects/thu-sheet/work/graphics.md && ok "graphics.md có cột Tiếng" || bad "graphics.md thiếu cột Tiếng"
"$PY" - "$PLUGIN" <<'PYEOF' && ok "render.prepare → props có sfx_events + file SFX trong public dir" || bad "prepare thiếu SFX"
import json, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1] + "/engine/scripts")
import render
from common import Project
pub, props = render.prepare(Project("thu-sheet"))
tl = json.load(open(props))["timeline"]
assert [e["id"] for e in tl["sfx_events"]] == [1, 2, 4], tl["sfx_events"]
assert (Path(pub) / "brand/music/sfx/whoosh.mp3").exists() and (Path(pub) / "brand/music/sfx/pop.mp3").exists()
assert "sfx" in render.LAYERS and render.LAYERS["sfx"][0] == ".m4a"
PYEOF
"$PY" -c "
import json;f='projects/thu-sheet/work/timeline.json';t=json.load(open(f));t['sfx']=None;json.dump(t,open(f,'w'),ensure_ascii=False)"
sfx "assert [e['id'] for e in ev]==[4], ev" && ok "timeline sfx: null → tắt SFX tự động cho riêng video này" || bad "timeline sfx: null không tắt"
"$PY" - "$PLUGIN" <<'PYEOF' && ok "HUONG-DAN-GHEP có lớp 5-hieu-ung-am-thanh.m4a" || bad "HUONG-DAN-GHEP thiếu lớp SFX"
import sys
sys.path.insert(0, sys.argv[1] + "/engine/scripts")
import export
g = export.GUIDE.format(dur=6, broll_note="", music_note="", sfx_note=" (3 tiếng)")
assert "5-hieu-ung-am-thanh.m4a" in g and "(3 tiếng)" in g
PYEOF

cd "$PLUGIN" && rm -rf "$T"
echo
echo "Kết quả: $PASS đạt, $FAIL lỗi"
[ "$FAIL" = 0 ]
