"""Rebuilds the website demos' narration: assets/demo/learn.m4a, assets/demo/lab.m4a and assets/demo/timings.js.

The narration lines are in lines.tsv (clip id, tab, text). Each clip in audio/ was recorded with AssemblyAI TTS
(model assemblyai-tts-1-1, voice aai-darla, the app's own voice) and timed word by word by transcribing it with
AssemblyAI; those word timings are in words.json. This script needs neither: it joins the clips with the pauses
below into one track per demo (one file, so the visitor's single tap starts all of it) and writes the timings.

    python3 demo-source/build.py        # macOS (uses afconvert for .m4a; pip install lameenc for .mp3)

Each track is written twice, as .mp3 (plays in every browser, including ones built without AAC such as
VS Code's and some Linux builds) and as .m4a (AAC), and the page offers both.

To change a line: record a new clip for it, update its entry in words.json (its words' start and end in ms), run this.
"""
import hashlib, json, os, subprocess, tempfile, wave
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'demo')
RATE = 24000
# Per demo: silence before the first word (ms), then each clip and the pause after it (ms).
PLANS = {
    'learn': (80, [('height-0', 900)] + [(f'height-{i}', 650) for i in range(1, 9)] + [('height-9', 400)]),
    'lab': (80, [('lab-0', 700), ('lab-1', 600), ('lab-2', 600), ('lab-3', 600), ('lab-4', 600),
                  ('lab-5', 900), ('lab-6', 900), ('lab-7', 900), ('lab-8', 400)]),
}
words = json.load(open(os.path.join(HERE, 'words.json')))
tmp = tempfile.mkdtemp()
tracks = {}
for name, (lead, plan) in PLANS.items():
    frames = bytearray(b'\0\0' * int(RATE * lead / 1000))
    lines = {}
    for clip, pause in plan:
        w = os.path.join(tmp, clip + '.wav')
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{RATE}', '-c', '1', os.path.join(HERE, 'audio', clip + '.mp3'), w], check=True)
        with wave.open(w) as f:
            data = f.readframes(f.getnframes())
        start = len(frames) // 2 * 1000 / RATE
        frames += data
        end = len(frames) // 2 * 1000 / RATE
        lines[clip] = {'start': round(start), 'end': round(end), 'text': words[clip]['text'],
                       'words': [[x, round(start + s), round(start + e)] for x, s, e in words[clip]['words']]}
        frames += b'\0\0' * int(RATE * pause / 1000)
    joined = os.path.join(tmp, name + '.wav')
    with wave.open(joined, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes(bytes(frames))
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', '-q', '127', joined, os.path.join(OUT, name + '.m4a')], check=True)
    import lameenc
    enc = lameenc.Encoder(); enc.set_bit_rate(64); enc.set_in_sample_rate(RATE); enc.set_channels(1); enc.set_quality(2)
    open(os.path.join(OUT, name + '.mp3'), 'wb').write(enc.encode(bytes(frames)) + enc.flush())
    # A content hash in each address, so a browser never pairs a cached old recording with new timings.
    tag = lambda ext: hashlib.sha1(open(os.path.join(OUT, name + ext), 'rb').read()).hexdigest()[:8]
    tracks[name] = {'src': [f'assets/demo/{name}.mp3?v={tag(".mp3")}', f'assets/demo/{name}.m4a?v={tag(".m4a")}'], 'duration': round(len(frames) / 2 * 1000 / RATE), 'lines': lines}
    print(name, tracks[name]['duration'], 'ms')
open(os.path.join(OUT, 'timings.js'), 'w').write(
    "// The recorded narration of each demo as one track (assets/demo/<name>.mp3 and .m4a), with every line's start and end\n"
    "// and every word's start and end, in ms from the start of the track. Built by demo-source/build.py.\n"
    'window.ZAWVEE_TRACKS = ' + json.dumps(tracks, separators=(',', ':')) + '\n')
