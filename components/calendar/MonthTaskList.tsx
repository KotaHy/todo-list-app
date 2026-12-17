import { format } from "date-fns";
import { CalendarDay, Task, TasksByDate } from "./types";

interface MonthTaskListProps {
  calendarDays: CalendarDay[];
  tasks: TasksByDate;
  month: number; // 0-11
  onDateClick: (dateKey: string) => void;
}

interface DayWithTasks extends CalendarDay {
  weekDay: string;
  tasks: Task[];
}

const weekDays = ["日", "月", "火", "水", "木", "金", "土"];

function DayList({
  days,
  onDateClick,
}: {
  days: DayWithTasks[];
  onDateClick: (dateKey: string) => void;
}) {
  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-700">
      {days.map((day) => (
        <li key={day.dateKey}>
          <button
            type="button"
            onClick={() => onDateClick(day.dateKey)}
            className="flex w-full gap-3 py-2.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            <span className="w-14 shrink-0 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              {day.date}日({day.weekDay})
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1 break-words text-sm text-zinc-700 dark:text-zinc-300">
              {day.tasks.map((task) => (
                <span key={task.id}>{task.task_name}</span>
              ))}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// 狭い画面用: マス内に収まらないタスク名を、日付ごとの一覧で全文表示する
export default function MonthTaskList({
  calendarDays,
  tasks,
  month,
  onDateClick,
}: MonthTaskListProps) {
  const todayKey = format(new Date(), "yyyy-MM-dd");
  const isThisMonth = calendarDays.some(
    (day) => day.isCurrentMonth && day.dateKey === todayKey
  );

  // calendarDays は日曜始まりで並んでいるため、位置から曜日を求める
  const daysWithTasks: DayWithTasks[] = calendarDays
    .map((day, index) => ({
      ...day,
      weekDay: weekDays[index % 7],
      tasks: tasks[day.dateKey] || [],
    }))
    .filter((day) => day.isCurrentMonth && day.tasks.length > 0);

  // 折りたたむのは今月だけ。過去の月を開いたときは、見たい内容なのでそのまま表示する
  const pastDays = isThisMonth
    ? daysWithTasks.filter((day) => day.dateKey < todayKey)
    : [];
  const mainDays = isThisMonth
    ? daysWithTasks.filter((day) => day.dateKey >= todayKey)
    : daysWithTasks;
  const pastTaskCount = pastDays.reduce((sum, day) => sum + day.tasks.length, 0);

  return (
    <section className="md:hidden px-1 pb-2">
      <h3 className="mb-2 text-base font-semibold text-black dark:text-zinc-50">
        {isThisMonth ? "今日以降のタスク" : `${month + 1}月のタスク`}
      </h3>
      {mainDays.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          タスクはありません。
        </p>
      ) : (
        <DayList days={mainDays} onDateClick={onDateClick} />
      )}
      {pastDays.length > 0 && (
        <details className="mt-3 border-t border-zinc-200 pt-1 dark:border-zinc-700">
          <summary className="cursor-pointer py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            過去のタスク（{pastTaskCount}件）
          </summary>
          <DayList days={pastDays} onDateClick={onDateClick} />
        </details>
      )}
    </section>
  );
}
