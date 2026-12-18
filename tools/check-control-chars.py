#!/usr/bin/env python3
"""يفشل لو أي ملف .js/.css/.html فيه حرف تحكّم مخفي.
السبب: مرة اتكتب \b في تعبير عادي كحرف backspace حقيقي (0x08)، فالفلتر ما مسكش حاجة
وكل درس فيه خطوة نص بس فضل واقف. الأداة دي بتقفل الباب ده.
المسموح: 0x09 (tab) و0x0A (LF) و0x0C (form feed) و0x0D (CR).
"""
import os, sys

BAD = set(range(0x00, 0x09)) | set(range(0x0E, 0x20))
SKIP_DIRS = {'.git', 'node_modules', 'assets'}
EXT = ('.js', '.css', '.html')

def scan(root='.'):
    bad = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in filenames:
            if not fn.endswith(EXT):
                continue
            path = os.path.join(dirpath, fn)
            try:
                with open(path, 'rb') as f:
                    data = f.read()
            except OSError:
                continue
            for i, byte in enumerate(data):
                if byte in BAD:
                    line = data.count(b'\n', 0, i) + 1
                    bad.append((path, line, byte))
    return bad

def main():
    bad = scan(sys.argv[1] if len(sys.argv) > 1 else '.')
    if not bad:
        print('check-control-chars: نظيف — مفيش حرف تحكّم مخفي في أي js/css/html')
        return 0
    print('check-control-chars: فيه حروف تحكّم مخفية — التصريح مرفوض:')
    for path, line, byte in bad[:40]:
        print('  %s:%d  byte 0x%02X' % (path, line, byte))
    if len(bad) > 40:
        print('  ... و%d كمان' % (len(bad) - 40))
    return 1

if __name__ == '__main__':
    sys.exit(main())
