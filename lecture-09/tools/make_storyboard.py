# 从 js/film.js 生成 storyboard.md：每句解说和它所在的章。用法：python3 tools/make_storyboard.py > storyboard.md
import re, os
src = open(os.path.join(os.path.dirname(__file__), '..', 'js', 'film.js'), encoding='utf-8').read()
block = src[src.index('const SCRIPT = ['):src.index('];', src.index('const SCRIPT = ['))]
texts = re.findall(r"text: '([^']*)'", block)
names = dict(re.findall(r"(C\d) = '([^']*)'", src)); chap = {}
for m in re.finditer(r"scene\((\d+), (\d+), \{\s*(?://[^\n]*\n\s*)?chap: (C\d)", src):
    for i in range(int(m.group(1)), int(m.group(2)) + 1): chap[i] = names[m.group(3)]
head = open(os.path.join(os.path.dirname(__file__), 'storyboard_head.md'), encoding='utf-8').read().strip()
print(head + '\n\n| 句 | 章 | 解说 |\n|---|---|---|')
for i, t in enumerate(texts): print(f'| {i} | {chap.get(i, "")} | {t} |')
