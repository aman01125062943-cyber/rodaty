#!/usr/bin/env python3
"""استيراد كليبات الصوت المولّدة وربطها بالتطبيق.

الاستخدام:
    python3 scripts/ingest_audio.py --map /downloads/audio-map.tsv --src /downloads/gen-audio

- بيقرا الخريطة (المفتاح \t مسار \t اسم الملف) أو (المفتاح \t مسار).
- لكل صف: يقيس المدة والسكوت وأعلى مستوى، يحوّل mp3 (مونو ٩٦ كيلو) في assets/sounds/،
  ويضيف المفتاح لـindex.json من غير ما يلمس المفاتيح القديمة.
- بيكتب تقرير CSV في /downloads/audio-report.csv مع علامة لكل ملف مشكوك فيه.
"""
import argparse, csv, json, os, subprocess, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOUNDS = os.path.join(REPO, 'assets', 'sounds')
INDEX = os.path.join(SOUNDS, 'index.json')

SHORT = 0.35      # ثانية: أقصر من كده غالبًا كليب مقطوع
LONG = 7.0        # ثانية: أطول من كده مش جملة قصيرة
SILENT = 0.60     # نسبة سكوت أكتر من كده = الملف فاضي أو مقطوع


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', path])
    try:
        return float(r.stdout.strip())
    except Exception:
        return 0.0


def silence_ratio(path, dur):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'silencedetect=n=-38dB:d=0.15', '-f', 'null', '-'])
    total = 0.0
    for line in r.stderr.splitlines():
        if 'silence_duration:' in line:
            try:
                total += float(line.split('silence_duration:')[1].strip())
            except Exception:
                pass
    return (total / dur) if dur else 1.0


def peak_db(path):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'])
    for line in r.stderr.splitlines():
        if 'max_volume:' in line:
            try:
                return float(line.split('max_volume:')[1].replace('dB', '').strip())
            except Exception:
                pass
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--map', required=True)
    ap.add_argument('--src', required=True)
    ap.add_argument('--report', default='/downloads/audio-report.csv')
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()

    rows = []
    with open(a.map, encoding='utf-8') as f:
        for line in f:
            line = line.rstrip('\n')
            if not line.strip():
                continue
            parts = line.split('\t')
            key = parts[0].strip()
            src = parts[1].strip() if len(parts) > 1 else ''
            name = parts[2].strip() if len(parts) > 2 else os.path.basename(src)
            rows.append((key, src, name))

    index = []
    if os.path.exists(INDEX):
        index = json.load(open(INDEX, encoding='utf-8'))
    have = set(index)

    out, added, flags = [], 0, 0
    for key, src, name in rows:
        cand = os.path.join(a.src, name)
        if not os.path.exists(cand) and src and os.path.exists(src):
            cand = src
        if not os.path.exists(cand):
            out.append({'key': key, 'file': name, 'status': 'missing', 'dur': '', 'silence': '', 'peak': ''})
            flags += 1
            continue
        dur = probe(cand)
        sil = silence_ratio(cand, dur) if dur else 1.0
        peak = peak_db(cand)
        status = []
        if dur < SHORT:
            status.append('short')
        if dur > LONG:
            status.append('long')
        if sil > SILENT:
            status.append('silent')
        if peak is not None and peak > -0.2:
            status.append('clipped')
        dst = os.path.join(SOUNDS, key + '.mp3')
        if not a.dry:
            r = run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', cand,
                     '-ac', '1', '-ar', '44100', '-b:a', '96k', dst])
            if r.returncode != 0:
                status.append('convert_failed')
        if not status:
            added += 1
        else:
            flags += 1
        if key not in have:
            index.append(key)
            have.add(key)
        out.append({'key': key, 'file': name, 'status': ','.join(status) or 'ok',
                    'dur': round(dur, 2), 'silence': round(sil, 2), 'peak': peak})

    if not a.dry:
        index = sorted(set(index))
        json.dump(index, open(INDEX, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    with open(a.report, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['key', 'file', 'status', 'dur', 'silence', 'peak'])
        w.writeheader()
        w.writerows(out)

    print(json.dumps({'rows': len(rows), 'ok': added, 'flagged': flags,
                      'index_size': len(index), 'report': a.report}, ensure_ascii=False))


if __name__ == '__main__':
    main()
