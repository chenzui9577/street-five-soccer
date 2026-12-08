// commentary.js — Street Five-a-Side: an old street-corner fan calls the match, line by reactive line.
const LINES = {
  kickoff: ['开球了！黄昏最后一场，街坊们都围过来了。', '哨声一响，红巷队先开球——今晚这片场子，只认脚下功夫。'],
  homeGoal: ['漂亮！这球打得门将一点脾气都没有！', '进了进了！红巷队的巷口刀又亮出来了！', '世界波！皮球直挂死角，围栏都跟着晃！'],
  awayGoal: ['哎哟，蓝桥队偷了一个——红巷队后防走神了。', '蓝桥队反击得手，这脚推射够冷静。', '丢球了！别低头，时间还有，追回来！'],
  shot: ['打门——！', '起脚了，看这脚弧线！', '抡圆了就是一脚！'],
  save: ['扑出来了！这门将今晚是真铁闸！', '好扑！单掌把球托出底线！'],
  post: ['哎呀——砸在门框上！就差一根指头的运气！'],
  tackle: ['断下来了！这记铲断干净利落。', '好抢！中场绞肉机又开动了。'],
  pass: ['好球，分边了，空当出来了！', '这脚直塞，像用尺子量过一样。'],
  late: ['最后十秒！全场起立——守住，或者绝杀！'],
  fulltimeHome: ['终场哨响！红巷队把今晚的场子守住了！'],
  fulltimeAway: ['终场哨响，蓝桥队带走了胜利——下次把场子赢回来。'],
  fulltimeDraw: ['平局收场，谁也不服谁——约好明晚再战。'],
};
export class Commentator {
  constructor() { this.text = '今晚的对局：红巷队 vs 蓝桥队。按 Enter 开球！'; this.timer = 0; }
  say(kind) {
    const pool = LINES[kind];
    if (!pool) return;
    this.text = pool[(Math.random() * pool.length) | 0];
    this.timer = 3.4;
  }
  set(text) { this.text = text; this.timer = 4; }
  update(dt) { if (this.timer > 0) this.timer -= dt; }
}
export function verdictLine(home, away) {
  if (home > away) return '老球迷评语：这支红巷队，踢的是街坊的脸面——赢得漂亮。';
  if (away > home) return '老球迷评语：输球不输阵，回去加练射门，明晚还是这片场。';
  return '老球迷评语：握手言和？不存在的——明晚加赛一场，不见不散。';
}
