import React from 'react';
import { GAMES } from '../constants';
import { getSessionHistory } from '../services/storageService';
import type { SessionRecord } from '../types';
import './daily.css';

export type Result = SessionRecord & { notes: string[] };
export type Course = { day: string; ids: string[]; done: Result[] };
const key = 'brainboost_daily_v1';
const today = () => new Date().toDateString();
const title = (id: string) => GAMES.find(g => g.id === id)!.title.split(' ')[0];
export function readCourse(): Course {
  try {
    const c = JSON.parse(localStorage.getItem(key) || 'null');
    if (c?.day === today() && c.ids.length === 2 && new Set(c.ids).size === 2 &&
        c.ids.every((id: string) => GAMES.some(g => g.id === id)) &&
        c.done.length <= 2 && c.done.every((r: Result,i: number) => r.gameId === c.ids[i] &&
          Array.isArray(r.notes) && r.notes.every(n => typeof n === 'string') && Number.isFinite(r.score) &&
          (r.time === undefined || Number.isFinite(r.time)))) return c;
  } catch { /* A damaged or unavailable cache should not prevent training. */ }
  return {day:today(), ids:['schulte_grid','knowledge_king'], done:[]};
}
export function writeCourse(c: Course) {
  try { localStorage.setItem(key, JSON.stringify(c)); return true; } catch { return false; }
}
function Review({result:r}: {result: Result}) {
  const history = getSessionHistory();
  const last = Array.isArray(history) && [...history].reverse().find(x => x?.gameId === r.gameId &&
    x.difficulty === r.difficulty && x.timestamp < r.timestamp && Number.isFinite(x.score) &&
    (r.time == null || Number.isFinite(x.time)));
  const metric = (x: SessionRecord) => r.time == null ? x.score+' 分' : x.time!.toFixed(2)+' 秒';
  return <div className="review">
    <b>{title(r.gameId)} · {metric(r)}</b>
    <span>{last ? '同难度上次 '+metric(last) : '首次同难度记录'}</span>
    {r.notes.map((n,i) => <p key={i}>{n}</p>)}
    {!r.notes.length && <p>回想一下，在哪一步停顿最久？下次尝试先找规律再加速。</p>}
  </div>;
}
export default function Daily({course, update, start, volatile}: {
  course: Course; update:(c: Course)=>void; start:()=>void; volatile:boolean;
}) {
  const n = course.done.length;
  const touch = navigator.maxTouchPoints >= 2;
  const needTouch = !touch && course.ids.includes('quantum_sync');
  return <section className="daily" aria-label="今日短课">
    <div className="dailyHead">
      <div><small>DAILY / 02　·　建议用时 3 分钟</small>
        <h2>{['今日双项训练','第一项已完成','今日短课完成'][n]}</h2></div>
      <span aria-label={`已完成 ${n} 项`}>{n} / 2</span>
    </div>
    <div className="pair">
      {course.ids.map((id,i) => <div key={i}>
        {course.done[i] ? <Review result={course.done[i]} /> :
          <label>0{i+1}　{i ? '第二项' : '第一项'}
            <select value={id} onChange={e=>update({...course,ids:course.ids.map((x,j)=>j===i?e.target.value:x)})}>
              {GAMES.map(g=><option key={g.id} value={g.id}
                disabled={g.id===course.ids[1-i] || (!touch && g.id==='quantum_sync')}>{title(g.id)}</option>)}
            </select>
          </label>}
      </div>)}
    </div>
    <div className="dailyFoot">
      <span>{needTouch ? '请更换需要双指触控的项目。' : n===2 ? '复盘保留到今天结束，历史成绩可在性能报告查看。' : '建议选初级。中途退出可从未完成项重来。'}</span>
      {n<2 ? <button disabled={needTouch} onClick={start}>{n?'继续第二项':'开始短课'} →</button>
        : <button onClick={()=>update({...course,done:[]})}>再练一组</button>}
    </div>
    {volatile && <p role="status">存储不可用，刷新后短课进度会丢失。</p>}
  </section>;
}
