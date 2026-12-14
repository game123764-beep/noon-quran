#!/usr/bin/env python3
"""يولّد توقيتات الآيات وملفات mp3 لكل آية لتلاوة محمد علي الملا (Way2Quran).

الاستعمال:
  python mulla_align.py quran-simple.txt 1 113 114   # تجربة على ثلاث سور
  python mulla_align.py quran-simple.txt             # المصحف كاملاً (توقيتات فقط)
  python mulla_align.py quran-simple.txt --split     # مع قص ملفات mp3 لكل آية (اختياري)

المخرجات في مجلد mulla_out: timings.json (انسخه إلى الموقع باسم mulla_timings.json) و review.csv
وعند --split تُنشأ أيضاً ayahs/SSSAAA.mp3
النص: Tanzil (https://tanzil.net) برخصة CC BY 3.0
"""
import csv, json, re, subprocess, sys, urllib.request
from pathlib import Path
import numpy as np

URL = "https://media.way2quran.com/muhammad-ali-al-mulla/hafs-an-asim/{}.mp3"
MODEL = "jonatasgrosman/wav2vec2-large-xlsr-53-arabic"
RATE, HOP = 16000, 320          # إطار النموذج = 320 عينة = 0.02 ث
OUT = Path("mulla_out")

def read_text(path):
    quran = {}
    for line in open(path, encoding="utf-8-sig"):
        p = line.strip().split("|")
        if len(p) == 3 and p[0].isdigit():
            quran.setdefault(int(p[0]), []).append(p[2])
    assert sum(map(len, quran.values())) == 6236, "ملف النص ناقص"
    return quran

def normalize(text):
    text = text.replace("\u0670", "").replace("\u0640", "")
    text = re.sub(r"[\u064B-\u065F\u06D6-\u06ED]", "", text)
    return " ".join(text.split())

def download(surah):
    path = OUT / "surahs" / f"{surah}.mp3"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(URL.format(surah), headers={"User-Agent": "Mozilla/5.0"})
        tmp = path.with_suffix(".part")
        with urllib.request.urlopen(req) as r, open(tmp, "wb") as f:
            while block := r.read(1 << 20):
                f.write(block)
        tmp.rename(path)
    return path

def load_audio(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le",
                          "-ac", "1", "-ar", str(RATE), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def load_model():
    import torch
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
    device = "cuda" if torch.cuda.is_available() else "cpu"
    proc = Wav2Vec2Processor.from_pretrained(MODEL)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL).to(device).eval()
    vocab = proc.tokenizer.get_vocab()

    def emissions(audio):
        step, pad, parts = 1000 * HOP, 100 * HOP, []      # 20 ث + 2 ث سياق
        for s in range(0, len(audio), step):
            a = max(0, s - pad)
            chunk = audio[a:s + step + pad]
            if len(chunk) < RATE:
                chunk = np.pad(chunk, (0, RATE - len(chunk)))
            x = proc(chunk.copy(), sampling_rate=RATE, return_tensors="pt").input_values
            with torch.inference_mode():
                logp = model(x.to(device)).logits.log_softmax(-1)[0].cpu().numpy()
            first = (s - a) // HOP
            keep = -(-min(step, len(audio) - s) // HOP)
            parts.append(logp[first:first + keep])
        return np.concatenate(parts)

    return emissions, vocab, proc.tokenizer.pad_token_id

def align(lpz, vocab, blank, ayahs, surah, duration):
    """يعيد (بدايات الآيات + مدة الملف، درجة الثقة لكل آية)."""
    from ctc_segmentation import (CtcSegmentationParameters, ctc_segmentation,
                                  determine_utterance_segments, prepare_token_list)
    texts = [normalize(a) for a in ayahs]
    extra = 0
    if surah not in (1, 9):          # البسملة مدمجة مع الآية الأولى في النص
        words = texts[0].split()
        texts = [" ".join(words[:4]), " ".join(words[4:])] + texts[1:]
        extra = 1
    inv = {i: c for c, i in vocab.items()}
    config = CtcSegmentationParameters(char_list=[inv[i] for i in range(len(inv))])
    config.index_duration = HOP / RATE
    config.blank = blank
    tokens = [np.array([vocab[c] for c in t.replace(" ", "|") if c in vocab]) for t in texts]
    matrix, begins = prepare_token_list(config, tokens)
    timings, probs, _ = ctc_segmentation(config, lpz, matrix)
    segs = determine_utterance_segments(config, begins, probs, timings, texts)
    if extra:                        # البسملة تبقى ضمن ملف الآية الأولى
        segs = [(segs[0][0], segs[1][1], min(segs[0][2], segs[1][2]))] + segs[2:]
    starts = [0.0] + [round(float(s[0]), 2) for s in segs[1:]]
    return starts + [round(duration, 2)], [float(s[2]) for s in segs]

def split(src, surah, times):
    folder = OUT / "ayahs"
    folder.mkdir(parents=True, exist_ok=True)
    for n, (a, b) in enumerate(zip(times, times[1:]), 1):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.2f}", "-i", str(src),
                        "-t", f"{b - a:.2f}", "-ac", "1", "-b:a", "64k",
                        str(folder / f"{surah:03d}{n:03d}.mp3")], check=True)

def main():
    quran = read_text(sys.argv[1])
    args = [x for x in sys.argv[2:] if not x.startswith("--")]
    wanted = [int(x) for x in args] or list(range(1, 115))
    do_split = "--split" in sys.argv   # ملفات الآيات المنفصلة اختيارية: التطبيق يكتفي بالتوقيتات
    OUT.mkdir(exist_ok=True)
    tpath, spath = OUT / "timings.json", OUT / "scores.json"
    timings = json.loads(tpath.read_text()) if tpath.exists() else {}
    scores = json.loads(spath.read_text()) if spath.exists() else {}
    emissions, vocab, blank = load_model()

    for s in wanted:
        if str(s) in timings:
            continue
        try:
            src = download(s)
            audio = load_audio(src)
            times, sc = align(emissions(audio), vocab, blank, quran[s], s, len(audio) / RATE)
            assert len(times) == len(quran[s]) + 1
            assert all(b > a for a, b in zip(times, times[1:])), "توقيتات غير متصاعدة"
            if do_split:
                split(src, s, times)
        except Exception as e:
            print(f"سورة {s}: فشلت ({e})")
            continue
        timings[str(s)], scores[str(s)] = times, sc
        tpath.write_text(json.dumps(timings, separators=(",", ":")))
        spath.write_text(json.dumps(scores))
        print(f"سورة {s}: تمت ({len(sc)} آية)")

    with open(OUT / "review.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["file", "score"])
        for s, sc in scores.items():
            w.writerows([f"{int(s):03d}{n:03d}.mp3", round(v, 2)]
                        for n, v in enumerate(sc, 1) if v < -2)
    done = sum(len(v) - 1 for v in timings.values())
    (OUT / "mulla_timings.json").write_text(json.dumps(timings, separators=(",", ":")))
    print(f"المجموع: {done} من 6236 آية")

if __name__ == "__main__":
    main()
