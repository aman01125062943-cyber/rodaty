#!/usr/bin/env python3
"""Refresh the public channel's episode list. Review the diff before deploying."""
import json
import re
from pathlib import Path
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

CHANNEL = 'UC1ttJf-3zrjQTsKtXjKQWPA'
BASE = 'https://www.youtube.com'
RSS = f'{BASE}/feeds/videos.xml?channel_id={CHANNEL}'
TABS = f'{BASE}/channel/{CHANNEL}/videos'
OUT = Path(__file__).resolve().parents[1] / 'videos.json'
NS = {'a':'http://www.w3.org/2005/Atom','yt':'http://www.youtube.com/xml/schemas/2015','m':'http://search.yahoo.com/mrss/'}
ID = re.compile(r'[A-Za-z0-9_-]{11}')
TIME = re.compile(r'(?:\d{1,2}:)?\d{1,2}:[0-5]\d')

def get(url):
    with urlopen(Request(url, headers={'User-Agent':'Mozilla/5.0', 'Accept-Language':'en-US,en;q=0.9'}), timeout=15) as response:
        return response.read(12_000_000).decode('utf-8')

def nodes(obj, key):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == key:
                yield v
            yield from nodes(v, key)
    elif isinstance(obj, list):
        for v in obj:
            yield from nodes(v, key)

def durations(html):
    start = re.search(r'(?:var\s+)?ytInitialData\s*=\s*', html)
    if not start:
        raise ValueError('YouTube video tab metadata not found; existing list untouched.')
    data = json.JSONDecoder().raw_decode(html[start.end():])[0]
    times = {}
    for card in nodes(data, 'lockupViewModel'):
        key = card.get('contentId', '')
        for badge in nodes(card.get('contentImage', {}), 'thumbnailBadgeViewModel'):
            text = badge.get('text', '')
            if ID.fullmatch(key) and isinstance(text, str) and TIME.fullmatch(text):
                times[key] = text
    for card in nodes(data, 'videoRenderer'):
        key = card.get('videoId', '')
        text = card.get('lengthText', {}).get('simpleText', '')
        if ID.fullmatch(key) and TIME.fullmatch(text):
            times[key] = text
    return times

def main():
    feed = ET.fromstring(get(RSS))
    if feed.findtext('yt:channelId', namespaces=NS) not in {CHANNEL, CHANNEL[2:]}:
        raise ValueError('Unexpected channel; existing list untouched.')
    entries = feed.findall('a:entry', NS)
    if not entries:
        raise ValueError('Empty YouTube feed; existing list untouched.')
    times = durations(get(TABS))
    result, seen = [], set()
    for entry in entries:
        key = entry.findtext('yt:videoId', '', NS)
        title = entry.findtext('a:title', '', NS).split(' | عالم حمزة', 1)[0].strip()
        link = entry.find('a:link[@rel="alternate"]', NS)
        url = link.get('href', '') if link is not None else ''
        if not ID.fullmatch(key) or not title or key in seen or url != f'{BASE}/watch?v={key}':
            continue
        duration = times.get(key)
        if not duration:
            print(f'Skipped {key}: no verified duration on the channel Videos tab.')
            continue
        result.append({'id':key,'title':title,'duration':duration,'url':url})
        seen.add(key)
    if not result:
        raise ValueError('No verified episodes; existing list untouched.')
    temp = OUT.with_suffix('.json.tmp')
    temp.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    temp.replace(OUT)
    print(f'{len(result)} episodes. Review videos.json before publishing.')

if __name__ == '__main__':
    main()
