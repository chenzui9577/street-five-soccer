// roster.js — Street Five-a-Side: both squads, every player with a name, a nickname and a job on the court.
export const HOME_SQUAD = [
  { no: 1, name: '老门', nick: '铁闸', role: 'gk', home: [0.06, 0.50] },
  { no: 4, name: '阿岩', nick: '城墙', role: 'df', home: [0.24, 0.32] },
  { no: 7, name: '小鹿', nick: '快马', role: 'mf', home: [0.38, 0.68] },
  { no: 8, name: '陈默', nick: '节拍器', role: 'mf', home: [0.42, 0.42] },
  { no: 9, name: '阿锋', nick: '巷口刀', role: 'fw', home: [0.50, 0.50] },
];
export const AWAY_SQUAD = [
  { no: 1, name: '大潘', nick: '八爪鱼', role: 'gk', home: [0.94, 0.50] },
  { no: 5, name: '铁塔', nick: '灯塔', role: 'df', home: [0.76, 0.68] },
  { no: 6, name: '阿洛', nick: '影子', role: 'mf', home: [0.62, 0.32] },
  { no: 10, name: '蓝七', nick: '魔术脚', role: 'mf', home: [0.58, 0.58] },
  { no: 11, name: '疾风', nick: '闪电', role: 'fw', home: [0.57, 0.42] },
];
export function squadLine(teamShort, squad) {
  return squad.map((p) => `${p.no}号 ${p.name}「${p.nick}」`).join(' · ');
}
