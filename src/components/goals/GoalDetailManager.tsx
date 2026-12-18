"use client";

import { addGoalRecord, deleteGoal, deleteGoalRecord, updateGoalRecord } from "@/actions/goal.action";
import Dialog from "@/components/common/Dialog";
import { toGoalRewardApiPath } from "@/lib/goal-reward-image";
import { zhCN } from "date-fns/locale/zh-CN";
import { Check, CirclePlus, Gift, History, Maximize2, Pencil, Plus, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useState } from "react";
import ReactDatePicker from "react-datepicker";
import GoalForm, { EditableGoal } from "./GoalForm";
import GoalNav from "./GoalNav";
import { GoalProgress, GoalStatus } from "./GoalProgress";

type GoalRecord = {
  id: number;
  value: number;
  note: string | null;
  recordDate: string | Date;
};

interface GoalDetail extends EditableGoal {
  currentValue: number;
  status: string;
  records: GoalRecord[];
}

type RecordDraft = {
  value: string;
  note: string;
  date: Date | null;
};

type Confirmation =
  | { action: "deleteGoal" }
  | { action: "deleteRecord" | "updateRecord"; recordId: number };

const actionTitles = {
  deleteGoal: "删除目标",
  deleteRecord: "删除记录",
  updateRecord: "修改记录",
};
const emptyRecord: RecordDraft = { value: "1", note: "", date: null };
const getNoteCharacterCount = (note: string) => note.replace(/\s/g, "").length;

function RecordFields({ draft, onChange }: {
  draft: RecordDraft;
  onChange: (draft: RecordDraft) => void;
}) {
  const dateId = useId();
  const counterId = useId();
  return (
    <>
      <div className="grid gap-3 min-[375px]:grid-cols-[1fr_2fr] sm:grid-cols-[1fr_1.4fr] sm:gap-4">
        <label className="min-w-0">
          <span className="field-label">进度增量</span>
          <input
            className="field"
            type="number"
            name="value"
            min={-100}
            max={100}
            value={draft.value}
            onChange={(event) => onChange({ ...draft, value: event.target.value })}
            required
          />
        </label>
        <div className="min-w-0">
          <label htmlFor={dateId} className="field-label">记录时间</label>
          <ReactDatePicker
            id={dateId}
            selected={draft.date}
            onChange={(date: Date | null) => onChange({ ...draft, date })}
            showTimeSelect
            timeIntervals={1}
            locale={zhCN}
            timeCaption="时间"
            timeFormat="HH:mm"
            dateFormat="yyyy/MM/dd HH:mm"
            dateFormatCalendar="yyyy 年 M 月"
            className="field px-2.5 tabular-nums sm:px-3.5"
            wrapperClassName="w-full"
            calendarClassName="goal-date-calendar"
            withPortal
            portalId="goal-date-picker"
            placeholderText="选择记录时间"
          />
        </div>
      </div>
      <div>
        <label className="block">
          <span className="field-label">备注 <span className="text-xs font-normal text-slate-400">选填</span></span>
          <textarea
            className="field resize-y sm:min-h-24"
            name="note"
            rows={2}
            value={draft.note}
            onChange={(event) => onChange({ ...draft, note: event.target.value })}
            maxLength={500}
            placeholder="记录今天的进展或感受"
            aria-describedby={counterId}
          />
        </label>
        <p id={counterId} className="mt-1.5 text-right text-xs text-slate-400">
          {getNoteCharacterCount(draft.note)} / 500 字（不含空格）
        </p>
      </div>
    </>
  );
}

export default function GoalDetailManager({ goal }: { goal: GoalDetail }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);
  const [draft, setDraft] = useState(emptyRecord);
  const [editDraft, setEditDraft] = useState(emptyRecord);
  const [previewImageOpen, setPreviewImageOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const confirmationTitle = confirmation ? actionTitles[confirmation.action] : "";
  const isDeleting = confirmation?.action !== "updateRecord";
  const rewardImage = toGoalRewardApiPath(goal.rewardImage);

  useEffect(() => {
    // Use the device's local date only after hydration.
    setDraft({ ...emptyRecord, date: new Date() });
  }, []);

  const handleAddRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    try {
      await addGoalRecord({
        goalId: goal.id,
        value: Number(draft.value),
        note: draft.note.trim() || undefined,
        recordDate: draft.date || new Date(),
      });
      setMessage("进度记录成功");
      setDraft({ ...emptyRecord, date: new Date() });
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "记录进度失败");
    } finally {
      setPending(false);
    }
  };

  const requestConfirmation = (request: Confirmation) => {
    setMessage("");
    setError("");
    setConfirmation(request);
  };

  const handleConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!confirmation) return;
    const password = String(new FormData(event.currentTarget).get("password")).trim();
    if (!password) {
      setError("请输入登录密码");
      return;
    }

    setError("");
    setPending(true);
    try {
      const credentials = { goalId: goal.id, password };
      if (confirmation.action === "deleteGoal") {
        await deleteGoal(credentials);
        router.push("/personal/goals");
      } else if (confirmation.action === "deleteRecord") {
        await deleteGoalRecord({ ...credentials, recordId: confirmation.recordId });
        if (editingRecordId === confirmation.recordId) setEditingRecordId(null);
        setMessage("记录已删除");
      } else {
        await updateGoalRecord({
          ...credentials,
          recordId: confirmation.recordId,
          value: Number(editDraft.value),
          note: editDraft.note.trim() || undefined,
          recordDate: editDraft.date || undefined,
        });
        setEditingRecordId(null);
        setMessage("记录更新成功");
      }
      setConfirmation(null);
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : `${confirmationTitle}失败`);
    } finally {
      setPending(false);
    }
  };

  const closeConfirmation = () => {
    if (pending) return;
    setConfirmation(null);
    setError("");
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <GoalNav />
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          aria-expanded={isEditing}
          className="btn btn-secondary px-3"
        >
          {isEditing ? <X size={16} aria-hidden /> : <Pencil size={16} aria-hidden />}
          {isEditing ? "收起编辑" : "编辑目标"}
        </button>
      </div>

      <section className="panel flex flex-col gap-5 bg-gradient-to-br from-mint/[0.06] to-transparent sm:flex-row sm:items-center sm:gap-8">
        <div className="min-w-0 flex-1 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <h1 className="page-title min-w-0 [overflow-wrap:anywhere]">{goal.title}</h1>
            <GoalStatus completed={goal.status === "COMPLETED"} />
          </div>
          <GoalProgress currentValue={goal.currentValue} targetValue={goal.targetValue} />
          {goal.rewardText && (
            <p className="flex gap-2 text-sm leading-6 text-slate-300">
              <Gift size={18} className="mt-0.5 shrink-0 text-amber-300" aria-hidden />
              <span className="[overflow-wrap:anywhere]">奖励：{goal.rewardText}</span>
            </p>
          )}
        </div>
        {rewardImage && (
          <button
            type="button"
            onClick={() => setPreviewImageOpen(true)}
            className="relative w-full overflow-hidden rounded-xl sm:w-48"
            aria-label="查看奖励大图"
          >
            <Image
              src={rewardImage}
              alt={goal.rewardText || "奖励图片"}
              width={280}
              height={160}
              unoptimized
              className="h-36 w-full object-cover"
            />
            <Maximize2 size={32} className="absolute bottom-2 right-2 rounded-lg bg-ink/70 p-2" aria-hidden />
          </button>
        )}
      </section>

      {previewImageOpen && rewardImage && (
        <Dialog title="奖励图片预览" className="max-w-5xl" onClose={() => setPreviewImageOpen(false)}>
          <Image
            src={rewardImage}
            alt={goal.rewardText || "奖励图片"}
            width={1600}
            height={1200}
            unoptimized
            className="h-auto max-h-[70dvh] w-full rounded-xl object-contain"
          />
        </Dialog>
      )}

      {isEditing && (
        <GoalForm
          goal={goal}
          onSaved={() => {
            setIsEditing(false);
            setMessage("目标信息更新成功");
          }}
        />
      )}

      {message && <p role="status" className="notice">{message}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.15fr]">
        <form onSubmit={handleAddRecord} className="panel space-y-4 sm:space-y-5">
          <h2 className="section-title">
            <CirclePlus size={20} className="text-mint" aria-hidden /> 记录进度
          </h2>
          <RecordFields draft={draft} onChange={setDraft} />
          {error && !confirmation && <p role="alert" className="notice-error">{error}</p>}
          <button className="btn btn-primary min-h-12 w-full" type="submit" disabled={pending}>
            <Plus size={18} aria-hidden /> 记录进度
          </button>
        </form>

        <section className="panel">
          <h2 className="section-title">
            <History size={20} className="text-mint" aria-hidden /> 历史记录
            <span className="ml-auto text-sm font-normal text-slate-400">{goal.records.length} 条</span>
          </h2>
          {goal.records.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">暂无记录</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10">
              {goal.records.map((record) => (
                <li key={record.id} className="py-3 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                      <strong className={record.value < 0 ? "text-amber-300" : "text-mint"}>
                        {record.value >= 0 ? "+" : ""}{record.value}
                      </strong>
                      <time className="text-xs leading-5 text-slate-400" dateTime={new Date(record.recordDate).toISOString()} suppressHydrationWarning>
                        {new Date(record.recordDate).toLocaleString("zh-CN")}
                      </time>
                    </div>
                    <div className="-mr-2 flex shrink-0">
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="编辑记录"
                        title="编辑记录"
                        aria-expanded={editingRecordId === record.id}
                        onClick={() => {
                          setEditingRecordId(record.id);
                          setEditDraft({
                            value: String(record.value),
                            note: record.note || "",
                            date: new Date(record.recordDate),
                          });
                          setMessage("");
                        }}
                        disabled={pending}
                      >
                        <Pencil size={17} aria-hidden />
                      </button>
                      <button
                        type="button"
                        className="icon-button hover:text-rose-300"
                        aria-label="删除记录"
                        title="删除记录"
                        onClick={() => requestConfirmation({ action: "deleteRecord", recordId: record.id })}
                        disabled={pending}
                      >
                        <Trash2 size={17} aria-hidden />
                      </button>
                    </div>
                  </div>
                  {record.note && (
                    <div className="mt-1">
                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-200 [overflow-wrap:anywhere]">{record.note}</p>
                      <p className="mt-1 text-xs text-slate-400">备注 {getNoteCharacterCount(record.note)} 字（不含空格）</p>
                    </div>
                  )}
                  {editingRecordId === record.id && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        requestConfirmation({ action: "updateRecord", recordId: record.id });
                      }}
                      className="mt-5 space-y-4"
                    >
                      <RecordFields draft={editDraft} onChange={setEditDraft} />
                      <div className="flex justify-end gap-2">
                        <button type="button" className="btn btn-ghost" onClick={() => setEditingRecordId(null)} disabled={pending}>
                          取消
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={pending}>
                          <Check size={16} aria-hidden /> 保存修改
                        </button>
                      </div>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <button
        type="button"
        className="btn btn-danger justify-self-start"
        onClick={() => requestConfirmation({ action: "deleteGoal" })}
        disabled={pending}
      >
        <Trash2 size={16} aria-hidden /> 删除目标
      </button>

      {confirmation && (
        <Dialog title={confirmationTitle} onClose={closeConfirmation}>
          <form className="space-y-4" onSubmit={handleConfirm}>
            <p className="text-sm leading-6 text-slate-300">
              {isDeleting && "删除后无法恢复。"}
              请输入登录密码以确认{confirmationTitle}。
            </p>
            <input
              className="field"
              type="password"
              name="password"
              autoComplete="current-password"
              aria-label="登录密码"
              placeholder="请输入登录密码"
              minLength={6}
              required
            />
            {error && <p role="alert" className="notice-error">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className="btn btn-ghost" onClick={closeConfirmation} disabled={pending}>
                取消
              </button>
              <button
                type="submit"
                className={`btn ${isDeleting ? "btn-danger" : "btn-primary"}`}
                disabled={pending}
              >
                {pending ? "处理中…" : isDeleting ? "确认删除" : "确认修改"}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
