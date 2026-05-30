const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 7891;

app.use(express.json());
app.use(express.static(__dirname));

const DATA_DIR = path.join(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function readJSON(filepath) {
  try { if (fs.existsSync(filepath)) return JSON.parse(fs.readFileSync(filepath, 'utf-8')); }
  catch (e) { /* corrupt */ }
  return null;
}

function writeJSON(filepath, data) {
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
}

// === 提交排行榜 ===
app.post('/api/leaderboard', (req, res) => {
  const { id, name, turns, conquered, finalStats, actionHistory } = req.body;
  if (!name || turns == null) return res.status(400).json({ error: '数据不完整' });

  const lb = readJSON(LEADERBOARD_FILE) || [];

  // 防重复提交
  if (lb.find(e => e.id === id)) return res.json({ rank: lb.findIndex(e => e.id === id) + 1, total: lb.length });

  lb.push({ id, name, turns, conquered, finalStats, actionHistory: actionHistory || [], completedAt: Date.now() });

  // 回合升序 → 提交时间升序
  lb.sort((a, b) => {
    if (a.turns !== b.turns) return a.turns - b.turns;
    return a.completedAt - b.completedAt;
  });

  writeJSON(LEADERBOARD_FILE, lb);

  const rank = lb.findIndex(e => e.id === id) + 1;
  res.json({ rank, total: lb.length });
});

// === 获取排行榜 ===
app.get('/api/leaderboard', (req, res) => {
  const lb = readJSON(LEADERBOARD_FILE) || [];
  res.json(lb);
});

app.listen(PORT, () => {
  console.log(`《我是秦始皇》运行于 http://localhost:${PORT}`);
});