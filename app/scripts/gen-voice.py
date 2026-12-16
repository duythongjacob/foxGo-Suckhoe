"""
Tạo các câu đọc tiếng Việt cho bài Kegel (FH-013) → src/assets/voice/*.mp3. Chỉ chạy khi thêm / sửa câu; file mp3 được
commit nên chạy app, build không cần Python. Chạy hoàn toàn trên máy, không gửi chữ lên dịch vụ nào.

Vì sao tạo sẵn file thay vì dùng giọng của trình duyệt (speechSynthesis): nhiều máy Windows không có giọng tiếng Việt
(im lặng), và giọng "online" của trình duyệt gửi chữ lên máy chủ của hãng.

Chuẩn bị (một lần, trong môi trường ảo riêng): pip install piper-tts lameenc numpy ; tải
vi_VN-vais1000-medium.onnx và .onnx.json từ https://huggingface.co/rhasspy/piper-voices (vi/vi_VN/vais1000/medium).
Chạy trong app/: python -X utf8 scripts/gen-voice.py <đường dẫn .onnx>
Giấy phép giọng: dữ liệu VAIS-1000, CC BY 4.0 — ghi nguồn ở docs/features/kegel.md.
"""
import sys
from pathlib import Path

import lameenc
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "voice"

# Bộ đọc nói không rõ khi câu chỉ có 1–2 từ → đặt sau một câu dẫn rồi cắt bỏ phần dẫn (ở khoảng lặng dài nhất).
LEAD = "Nào bạn ơi, "
# mã câu (= ClipId trong src/lib/voice.ts) → (câu dẫn, chữ đọc, hệ số chậm: > 1 là chậm hơn)
CLIPS = {
    "siet": (LEAD, "siết lại.", 1.5),
    "siet-giu": ("Bây giờ, ", "siết và giữ.", 1.7),
    "tha-long": (LEAD, "thả lỏng.", 1.5),
    "hit-vao": (LEAD, "hít vào.", 1.5),
    "tho-ra": (LEAD, "thở ra.", 1.5),
    "xong": ("", "Tuyệt vời! Xong một hiệp. Nghỉ một đến hai phút nhé.", 1.25),
}
# câu ghép từ các câu trên, cách nhau một nhịp nghỉ
JOINED = {"hit-vao-tha-long": ("hit-vao", "tha-long")}
PAUSE_SEC = 0.35
HOP = 110  # 5 ms ở 22 050 Hz


def loudness(a: np.ndarray) -> np.ndarray:
    n = len(a) // HOP
    return np.sqrt((a[: n * HOP].reshape(n, HOP) ** 2).mean(1))


def trim(a: np.ndarray) -> np.ndarray:
    """Cắt khoảng lặng hai đầu — câu phải vang lên đúng lúc đổi pha."""
    r = loudness(a)
    loud = np.flatnonzero(r > 0.02 * r.max())
    return a[max(0, loud[0] * HOP - 2 * HOP) : loud[-1] * HOP + 14 * HOP]


def after_lead(a: np.ndarray) -> np.ndarray:
    """Phần sau khoảng lặng dài nhất = bỏ câu dẫn."""
    a = trim(a)
    quiet = loudness(a) < 0.03 * loudness(a).max()
    best_len, best_end, start = 0, 0, None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        elif not q and start is not None:
            if i - start > best_len:
                best_len, best_end = i - start, i
            start = None
    if best_len * HOP < 0.06 * 22050:
        raise SystemExit("Không thấy khoảng lặng sau câu dẫn — đổi câu dẫn hoặc hệ số chậm")
    return trim(a[max(0, best_end * HOP - HOP) :])


def finish(a: np.ndarray, sr: int) -> np.ndarray:
    """Cùng độ lớn cho mọi câu, tắt dần ở cuối để không lụp bụp."""
    a = a / np.abs(a).max() * 0.85
    fade = int(0.02 * sr)
    a[-fade:] *= np.linspace(1, 0, fade)
    return a


def save(cid: str, a: np.ndarray, sr: int) -> None:
    enc = lameenc.Encoder()
    enc.set_bit_rate(48)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    data = enc.encode((a * 32767).astype("<i2").tobytes()) + enc.flush()
    (OUT / f"{cid}.mp3").write_bytes(data)
    print(f"{cid:18} {len(a) / sr:.2f}s  {len(data) / 1024:.1f} KB")


def main() -> None:
    voice = PiperVoice.load(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    sr = voice.config.sample_rate
    done: dict[str, np.ndarray] = {}
    for cid, (lead, text, slow) in CLIPS.items():
        # noise = 0: mỗi lần chạy ra cùng một câu
        cfg = SynthesisConfig(length_scale=slow, noise_scale=0.0, noise_w_scale=0.0)
        a = np.concatenate([c.audio_float_array for c in voice.synthesize(lead + text, cfg)])
        done[cid] = finish(after_lead(a) if lead else trim(a), sr)
    gap = np.zeros(int(PAUSE_SEC * sr), dtype=np.float32)
    for cid, (first, second) in JOINED.items():
        done[cid] = np.concatenate([done[first], gap, done[second]])
    for cid, a in done.items():
        save(cid, a, sr)


main()
