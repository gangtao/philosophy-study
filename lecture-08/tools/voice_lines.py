# 从 js/film.js 的 SCRIPT 生成配音用的 storyboard：一句一个音频。
# 句号、问号、冒号处一定切开；切完还超过 26 个字的，再在逗号处切（同一句的小段编号带 a、b、c）。
# 用法：python3 tools/voice_lines.py > voice/storyboard.json
import re, json, sys, os
src = open(os.path.join(os.path.dirname(__file__), '..', 'js', 'film.js'), encoding='utf-8').read()
block = src[src.index('const SCRIPT = ['):src.index('];', src.index('const SCRIPT = ['))]
texts = re.findall(r"text: '([^']*)'", block)
SAY = {  # 读音提示：写给配音看的替换（多音字、数字）
'《': '', '》': '', '“': '', '”': '', '勒内·笛卡尔': '勒内笛卡尔',
'一六四一年版': '一六四一年版',
'清楚分明地理解': '清楚分明的理解', '好好地待在': '好好的待在',
'我思，故我在。': '我思，故我在。',
}
scenes = []
for i, t in enumerate(texts):
    lines = []
    pass
    sents = [s for s in re.findall(r'[^。？！：]+[。？！：]?', t) if s.strip()]
    for n, s in enumerate(sents, 1):
        parts, cur = [], ''
        for p in re.findall(r'[^，、]+[，、]?', s) if len(s) > 26 else [s]:
            if cur and len(cur + p) > 26: parts.append(cur); cur = p
            else: cur += p
        if cur: parts.append(cur)
        for k, p in enumerate(parts):
            say = p
            for a, b in SAY.items(): say = say.replace(a, b)
            say = re.sub(r'[，、：]$', '。', say)
            lines.append({'id': f'L{i:02d}_{n}' + ('abcdef'[k] if len(parts) > 1 else ''), 'text': p, 'say': say})
    scenes.append({'id': f'L{i:02d}', 'lines': lines})
json.dump({'scenes': scenes}, sys.stdout, ensure_ascii=False, indent=1)
