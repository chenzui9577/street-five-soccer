# 街头五人制 · Street Five-a-Side

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/chenzui9577/street-five-soccer/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/chenzui9577/street-five-soccer/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

一款黄昏街头五人制足球游戏。红巷队 vs 蓝桥队，在涂鸦墙下、路灯光里、街坊围观中踢一场 90 秒的快节奏对局：
带球、直塞、蓄力射门、铲断、门将扑救、进球彩带与慢镜头般的庆祝、终场哨与最佳球员结算，一样不少。
每位球员都有名字和绰号，场边还有一位老球迷全程解说——进球他喊「漂亮！」，丢球他比你还急。

*A dusk street five-a-side football game. Red Alley vs Blue Bridge, ninety seconds under the
floodlights: dribble, through passes, charged shots with curve, tackles, keeper saves, confetti
goal celebrations, a full-time whistle, match stats and a player of the match — with a veteran
street-corner commentator calling every moment.*

## 玩法

- **移动**：WASD / 方向键，Shift 疾跑；你控制带黄色标记的球员，Q 切换到离球最近的队友
- **进攻**：按住空格蓄力（力量条），松开射门，皮球带弧线；J / K 传球给跑位最靠前的队友
- **防守**：无球时空格 / J 铲断（刚抢到球的对手有短暂护球，别急着下脚）
- **完整比赛**：中圈开球 → 进球后对方开球 → 90 秒终场哨 → 结算（比分、射门、控球率、最佳球员、老球迷评语），最佳战绩本地保存
- **系统**：P 暂停、R 重开、M 静音；哨声、踢球、欢呼、进球号角全部由 WebAudio 现场合成，零网络请求

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or serve game/ with any static file server
```

## 结构

- `game/` — 游戏本体（`index.html` + `styles.css` + `src/` 模块：配置、名单、输入、音效、粒子、解说、物理、AI、比赛状态机、渲染、截图场景）
- `screenshots/` — 实机截图（开球封面、带球突破、进球庆祝、终场结算）
- `main.ts` — 参赛打包程序：把 `game/` 与 `screenshots/` 写入输出目录并生成 `dossier.json`
- `vendor/makefun-game.ts` — make.fun 官方 vendored 库（原样保留）

## 许可

MIT — 见 `LICENSE`。
