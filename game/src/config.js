// config.js — Street Five-a-Side: court geometry, match timing and team colours in one place.
export const CANVAS_W = 1152;
export const CANVAS_H = 720;
export const PITCH = { x: 64, y: 138, w: 1024, h: 512 };
export const GOAL_W = 26;
export const GOAL_MOUTH = 118;
export const MATCH_SECONDS = 90;
export const PLAYER_R = 15;
export const BALL_R = 8;
export const HOME = {
  id: 'home', name: '红巷队', short: '红巷', color: '#e33f4e', dark: '#8f1f2c', shorts: '#20222e', skin: '#f2c49b',
};
export const AWAY = {
  id: 'away', name: '蓝桥队', short: '蓝桥', color: '#3f7fe3', dark: '#1f4c8f', shorts: '#f0f2f5', skin: '#c98d64',
};
export const STORAGE_KEY = 'street-five-best-v1';
