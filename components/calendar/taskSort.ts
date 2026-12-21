import { Task, TasksByDate } from "./types";

// タスク名の先頭「【HH:mm - HH:mm】」「【HH:mm~】」から開始時刻を分単位で取り出す
// 時間が付いていないタスクは null を返す
export function getStartMinutes(taskName: string): number | null {
  const match = taskName.match(/^【\s*(\d{1,2})[:：](\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

// 開始時刻が早い順に並べる。時間なしのタスクは時間ありの後ろに、元の順番のまま並べる
export function sortTasksByTime(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aMin = getStartMinutes(a.task_name);
    const bMin = getStartMinutes(b.task_name);
    if (aMin === null && bMin === null) return 0;
    if (aMin === null) return 1;
    if (bMin === null) return -1;
    return aMin - bMin;
  });
}

export function sortTasksByDate(tasks: TasksByDate): TasksByDate {
  const sorted: TasksByDate = {};
  for (const dateKey in tasks) {
    sorted[dateKey] = sortTasksByTime(tasks[dateKey]);
  }
  return sorted;
}
