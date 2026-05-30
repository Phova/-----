import json

print('读取中...', flush=True)
with open('data/leaderboard.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

before = len(data)
print(f'读取完毕: {before} 条', flush=True)

data = [r for r in data if r.get('name') != 'AlphaQin']

after = len(data)
print(f'移除 {before - after} 条 AlphaQin 记录，剩余 {after} 条', flush=True)

print('写入中...', flush=True)
with open('data/leaderboard.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print('完成', flush=True)
