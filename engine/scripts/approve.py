"""Ghi nhận người dùng đã DUYỆT bản xem thử (trước khi xuất bản cuối).

  va approve <ten> --nguoi "<tên người duyệt>" [--ban v3] [--gop-y "…"]

Lưu vào project.json > duyet và Sheet Hệ thống Dựng video (Bản duyệt, Người duyệt, Ngày duyệt, Trạng thái = Đã duyệt, dòng Recap Duyệt).
Chỉ chạy khi người dùng đã nói rõ là duyệt — không tự suy ra.
"""
import argparse

from common import Project, info, now


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--nguoi", required=True)
    ap.add_argument("--ban")
    ap.add_argument("--gop-y", default="")
    a = ap.parse_args()
    p = Project(a.project)
    meta = p.meta
    ban = a.ban or (f"v{meta['ban_xem_thu']}" if meta.get("ban_xem_thu") else "")
    meta["duyet"] = {"ban": ban, "nguoi": a.nguoi, "ngay": now(), "gop_y": a.gop_y}
    p.write_json("project.json", meta)
    import tracker
    tracker.step(p, "Duyệt", f"Duyệt bản {ban or '(chưa đánh số)'}", phien_ban=ban, gop_y=a.gop_y, quyet_dinh="Duyệt",
                 trang_thai="Đã duyệt", viec={"Bản duyệt": ban, "Người duyệt": a.nguoi, "Ngày duyệt": now()[:10]})
    info(f"Đã ghi nhận {a.nguoi} duyệt bản {ban or '—'} của {p.name}.")


if __name__ == "__main__":
    main()
