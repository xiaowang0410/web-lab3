import {describe, it, expect} from 'vitest';
import { selectTasks, shift } from './planner';
import { validDay, parseTask } from '../api/fields.mjs';
import { isTodo } from './api/todos';

const old = {id:1, text:'读书', completed:false};
const tasks = [
  old,
  {id:2, text:'交 Web 作业', completed:false, category:'课程作业', priority:'高', due:'2026-12-31'},
  {id:3, text:'做 Web 练习', completed:true, category:'课程作业', priority:'中', due:'2026-12-30'},
  {id:4, text:'整理笔记', completed:false, category:'复习备考', priority:'低', due:'2027-01-01'},
];
const pick = (query:string) => selectTasks(tasks,new URLSearchParams(query),'2027-01-01').map(t=>t.id);
describe('任务安排',()=>{
  it('保留旧记录',()=>expect(isTodo(old)).toBe(true));
  it('保留单独切换完成状态',()=>expect(parseTask({completed:true},false)).toEqual({completed:true}));
  it('拒绝非法字段',()=>expect(parseTask({id:0,text:'新任务'},false)).toBeNull());
  it('拒绝损坏的响应',()=>expect(isTodo({...old,priority:0})).toBe(false));
  it.each(['2027-02-29','2026-04-31','2026-1-1','2027-12-32'])('拒绝无效日期 %s',day=>{
    expect(validDay(day)).toBe(false);
    expect(parseTask({due:day},false)).toBeNull();
  });
  it('跨年和闰日',()=>{
    expect(shift('2026-12-31',1)).toBe('2027-01-01');
    expect(validDay('2028-02-29')).toBe(true);
  });
  it('同时筛选分类、优先级、关键词',()=>expect(pick('q=wEb&category=课程作业&priority=高')).toEqual([2]));
  it('逾期排除已完成和无日期',()=>expect(pick('due=overdue')).toEqual([2]));
  it('今日只返回今天未完成的任务',()=>expect(pick('due=today')).toEqual([4]));
  it('周历也包含已完成',()=>expect(pick('due=2026-12-30')).toEqual([3]));
  it('日期排序，无日期在后，已完成沉底',()=>expect(pick('sort=date')).toEqual([2,4,1,3]));
  it('旧任务默认中优先级',()=>expect(pick('sort=priority')).toEqual([2,1,4,3]));
});
