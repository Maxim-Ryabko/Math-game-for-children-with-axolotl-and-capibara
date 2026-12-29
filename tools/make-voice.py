#!/usr/bin/env python3
"""Записывает фразы игры голосом Светланы в папку voice.  Запуск: python3 tools/make-voice.py [папка для частей]
Готовые части не переписывает, поэтому можно прерывать и запускать снова. После правок в задачах запустить ещё раз.
Нужны node, edge-tts, numpy, интернет и macOS (afconvert).
Сервис часто отвечает пусто, а на длинном тексте обрывается: шлём по несколько коротких фраз и повторяем."""
import asyncio, base64, edge_tts, hashlib, json, numpy as np, os, random, subprocess, sys, tempfile, time, wave
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'voice')
PARTS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), 'aksik-voice')
VOICE, RATE, WORKERS, LIMIT = 'ru-RU-SvetlanaNeural', '-4%', 12, 7200
packs = json.loads(subprocess.run(['node', os.path.join(HERE, 'voice-list.js')], capture_output=True, check=True, text=True).stdout)
name = lambda p: os.path.join(PARTS, hashlib.md5((VOICE + RATE + p).encode()).hexdigest() + '.aac')
have = lambda p: os.path.exists(name(p)) and os.path.getsize(name(p)) > 300

def cut(mp3, marks, phrases):   # общий звук → отдельные фразы без лишней тишины
    t = os.path.join(PARTS, f't{random.randrange(10**9)}'); open(t + '.mp3', 'wb').write(mp3)
    try:
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16', t + '.mp3', t + '.wav'], check=True, capture_output=True)
        with wave.open(t + '.wav') as w: r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2')
        n = int(r * .01); z = np.sqrt((x[:len(x) // n * n].reshape(-1, n).astype(float) ** 2).mean(1)); edges = []
        for m in marks:   # режем в самом тихом месте рядом с отметкой, чтобы не задеть слово
            k = int(m * 100); a = max(0, k - 25); s = np.convolve(z[a:k + 15], np.ones(5) / 5, 'valid'); edges.append((a + int(s.argmin()) + 2) * n if len(s) else k * n)
            if len(edges) > 1 and s.min() > 150: raise ValueError('нет паузы: ' + phrases[len(edges) - 1])
        edges.append(len(x))
        for i, p in enumerate(phrases):
            y = x[edges[i] if i else 0:edges[i + 1]]; e = np.sqrt((y[:len(y) // n * n].reshape(-1, n).astype(float) ** 2).mean(1)); v = np.where(e > 80)[0]
            if not len(v): raise ValueError('тишина: ' + p)
            y = y[max(0, v[0] - 5) * n:min(len(e), v[-1] + 12) * n].astype(float)
            if not .035 < len(y) / r / len(p) < .28 and len(p) > 12: raise ValueError('странная длина: ' + p)
            f = min(len(y) // 4, int(r * .02)); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
            with wave.open(t + '.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes(y.astype('<i2').tobytes())
            subprocess.run(['afconvert', '-f', 'adts', '-d', 'aac', '-b', '24000', t + '.wav', t + '.aac'], check=True, capture_output=True); os.replace(t + '.aac', name(p))
    finally:
        for k in ('.mp3', '.wav', '.aac'):
            if os.path.exists(t + k): os.remove(t + k)

async def ask(phrases):
    b, marks = b'', []
    async for m in edge_tts.Communicate(' '.join(phrases), VOICE, rate=RATE, boundary='SentenceBoundary').stream():
        if m['type'] == 'audio': b += m['data']
        else: marks.append(m['offset'] / 1e7)
    return b, marks

async def main():
    os.makedirs(PARTS, exist_ok=True); os.makedirs(OUT, exist_ok=True); start = time.time()
    order = ['all', '4', '5', '6', '7'] + [str(a) for a in range(8, 16)]
    todo = [p for p in dict.fromkeys(p for k in order for p in packs[k]) if not have(p)]; total = len(todo); jobs = []
    for p in todo:
        if jobs and len(jobs[-1]) < 4 and sum(map(len, jobs[-1])) + len(p) < 95: jobs[-1].append(p)
        else: jobs.append([p])
    print('записать', total, 'фраз, запросов', len(jobs), flush=True); tries = {}
    async def worker():
        while jobs and time.time() - start < LIMIT:
            j = jobs.pop(0)
            try:
                b, marks = await asyncio.wait_for(ask(j), 30)
                if len(marks) != len(j) and len(j) > 1: jobs[0:0] = [[p] for p in j]; continue
                await asyncio.get_event_loop().run_in_executor(None, cut, b, marks[:1] if len(j) == 1 else marks, j)
            except Exception as e:
                if isinstance(e, ValueError): print(e, flush=True)
                k = tries[j[0]] = tries.get(j[0], 0) + 1
                if k % 20 == 0 and len(j) > 1: jobs.extend([p] for p in j)
                elif k < 90: jobs.insert(min(len(jobs), 5), j)
                else: print('сдаюсь:', j, flush=True)
            await asyncio.sleep(.2)
    async def report():
        while True:
            await asyncio.sleep(60); print(round((time.time() - start) / 60), 'мин, осталось', sum(not have(p) for p in todo), 'из', total, flush=True); build()
    r = asyncio.ensure_future(report()); await asyncio.gather(*(worker() for _ in range(WORKERS))); r.cancel(); build()
    left = [p for p in todo if not have(p)]; print('Не записались:', left or 'нет, всё готово')

def build():   # набор: список фраз с местом каждой и весь звук одной строкой
    for k, L in packs.items():
        idx, b = {}, b''
        for p in L:
            if have(p): d = open(name(p), 'rb').read(); idx[p] = [len(b), len(d)]; b += d
        if idx: open(f'{OUT}/{k}.js', 'w', encoding='utf-8').write(f"Voice.add('{k}',{json.dumps(idx, ensure_ascii=False, separators=(',', ':'))},'{base64.b64encode(b).decode()}');\n")
asyncio.run(main())
