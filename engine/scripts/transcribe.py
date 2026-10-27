"""Bước 1a: chuyển giọng nói thành chữ, có mốc thời gian từng từ → work/transcript.json"""
import argparse
import os
import time
from pathlib import Path

from common import RUNTIME, Project, die, info, load_config, probe, run, tool

MLX_REPOS = {
    "large-v3": "mlx-community/whisper-large-v3-mlx",
    "large-v3-turbo": "mlx-community/whisper-large-v3-turbo",
    "medium": "mlx-community/whisper-medium-mlx",
    "small": "mlx-community/whisper-small-mlx",
}


def extract_audio(p):
    wav = p.work / "audio.wav"
    if not wav.exists() or wav.stat().st_mtime < p.raw.stat().st_mtime:
        info("Tách âm thanh (16kHz mono)…")
        run([tool("ffmpeg"), "-y", "-i", str(p.raw), "-vn", "-ac", "1", "-ar", "16000", str(wav)])
    return wav


def faster_model_dir(model):
    """Model faster-whisper nằm trong ~/.video-agent/models/faster-whisper-<model> (file thật, từ điển vocabulary.json).
    Chưa có thì tải 1 lần vào đó; --model cũng nhận thẳng đường dẫn tới một thư mục model."""
    from faster_whisper import download_model
    d = Path(model).expanduser() if Path(model).expanduser().is_dir() else RUNTIME / "models" / f"faster-whisper-{model}"
    if not (d / "model.bin").exists():
        info(f"Tải model {model} (~3GB) vào {d} — chỉ lần đầu…")
        download_model(model, output_dir=str(d))
    if not (d / "vocabulary.json").exists():
        die(f"Model ở {d} thiếu file từ điển vocabulary.json. Xoá thư mục đó rồi chạy lại để tải bản đúng.")
    return d


def with_faster(wav, model, lang):
    from faster_whisper import WhisperModel
    d = faster_model_dir(model)
    info(f"faster-whisper {model} (CPU) từ {d}. Chậm hơn thời lượng video một chút…")
    m = WhisperModel(str(d), device="cpu", compute_type="int8", cpu_threads=os.cpu_count(),
                     local_files_only=True)
    # Tự đọc WAV 16kHz (tránh lỗi phiên bản PyAV bên trong faster-whisper)
    import wave
    import numpy as np
    with wave.open(str(wav)) as f:
        audio = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language=lang, word_timestamps=True, beam_size=5,
                           condition_on_previous_text=False, vad_filter=False)
    out = []
    for s in segs:
        out.append({"start": s.start, "end": s.end, "text": s.text.strip(),
                    "words": [{"w": w.word.strip(), "start": w.start, "end": w.end,
                               "p": round(w.probability, 3)} for w in (s.words or [])]})
        print(f"  {s.start:6.1f}s  {s.text.strip()[:70]}", flush=True)
    return out


def with_mlx(wav, model, lang):
    import mlx_whisper
    repo = MLX_REPOS.get(model, model)
    info(f"mlx-whisper {repo} (chip Apple). Lần đầu sẽ tải model ~3GB…")
    r = mlx_whisper.transcribe(str(wav), path_or_hf_repo=repo, language=lang,
                               word_timestamps=True, condition_on_previous_text=False)
    return [{"start": s["start"], "end": s["end"], "text": s["text"].strip(),
             "words": [{"w": w["word"].strip(), "start": w["start"], "end": w["end"],
                        "p": round(w.get("probability", 1.0), 3)} for w in s.get("words", [])]}
            for s in r["segments"]]


def with_openai(wav, model, lang):
    if not os.environ.get("OPENAI_API_KEY"):
        die("Chưa có OPENAI_API_KEY. Đây là dịch vụ trả phí — hãy hỏi người dùng trước khi dùng.")
    try:
        from openai import OpenAI
    except ImportError:
        die("Thiếu thư viện openai. Cài: .env/bin/python -m pip install openai")
    info("OpenAI whisper-1 (trả phí theo phút)…")
    mp3 = wav.with_suffix(".mp3")  # API giới hạn 25MB → nén mp3
    run([tool("ffmpeg"), "-y", "-i", str(wav), "-b:a", "48k", str(mp3)])
    with open(mp3, "rb") as f:
        r = OpenAI().audio.transcriptions.create(
            model="whisper-1", file=f, language=lang, response_format="verbose_json",
            timestamp_granularities=["word", "segment"])
    words = [{"w": w.word, "start": w.start, "end": w.end, "p": 1.0} for w in r.words]
    segs = []
    for s in r.segments:
        segs.append({"start": s.start, "end": s.end, "text": s.text.strip(),
                     "words": [w for w in words if s.start <= w["start"] < s.end]})
    return segs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--backend", choices=["faster", "mlx", "openai"])
    ap.add_argument("--model")
    a = ap.parse_args()
    cfg = load_config()["transcribe"]
    backend = a.backend or cfg["backend"]
    model = a.model or cfg["model"]
    p = Project(a.project)
    wav = extract_audio(p)
    t0 = time.time()
    segs = {"faster": with_faster, "mlx": with_mlx, "openai": with_openai}[backend](
        wav, model, cfg["language"])
    # Đánh số từ toàn cục để các bước sau tham chiếu
    i = 0
    for s in segs:
        for w in s["words"]:
            w["i"] = i
            i += 1
    data = {"source": p.raw.name, "duration": probe(p.raw)["duration"], "backend": backend,
            "model": model, "language": cfg["language"], "segments": segs}
    out = p.write_json("work/transcript.json", data)
    info(f"Xong trong {time.time() - t0:.0f}s: {i} từ, {len(segs)} đoạn → {out.relative_to(p.dir)}")


if __name__ == "__main__":
    main()
