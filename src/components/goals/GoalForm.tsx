"use client";

import { createGoal, updateGoal } from "@/actions/goal.action";
import { toGoalRewardApiPath } from "@/lib/goal-reward-image";
import { Check, Gift, ImagePlus, Plus, Target, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export interface EditableGoal {
  id: number;
  title: string;
  targetValue: number;
  rewardText: string | null;
  rewardImage: string | null;
}

interface GoalFormProps {
  goal?: EditableGoal;
  onSaved?: () => void;
}

export default function GoalForm({ goal, onSaved }: GoalFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [rewardImage, setRewardImage] = useState(goal?.rewardImage || "");
  const [uploading, setUploading] = useState(false);

  const handleUploadImage = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    event.target.value = "";
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/upload/goal-reward", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();
      if (!response.ok || typeof payload.url !== "string" || !payload.url) {
        throw new Error(payload.error || "上传失败");
      }
      setRewardImage(payload.url);
    } catch (error) {
      setError(error instanceof Error ? error.message : "上传失败");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fields = {
      title: String(form.get("title")).trim(),
      targetValue: Number(form.get("targetValue")),
      rewardText: String(form.get("rewardText")).trim() || undefined,
    };
    setError("");
    setPending(true);
    try {
      if (goal) {
        await updateGoal({ goalId: goal.id, ...fields, rewardImage: rewardImage || null });
        onSaved?.();
      } else {
        await createGoal({ ...fields, rewardImage: rewardImage || undefined });
        router.push("/personal/goals");
      }
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "保存目标失败");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="panel space-y-6">
      <section>
        <h2 className="section-title">
          <Target size={20} className="text-mint" aria-hidden />
          {goal ? "编辑目标" : "目标信息"}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr]">
          <label className="min-w-0">
            <span className="field-label">目标名称</span>
            <input
              className="field"
              name="title"
              placeholder="例如：晨跑 30 次"
              defaultValue={goal?.title}
              required
            />
          </label>
          <label className="min-w-0">
            <span className="field-label">目标值</span>
            <input
              className="field"
              type="number"
              inputMode="numeric"
              name="targetValue"
              min={1}
              defaultValue={goal?.targetValue ?? 30}
              required
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 border-t border-white/10 pt-6">
        <h2 className="section-title">
          <Gift size={20} className="text-amber-300" aria-hidden /> 达成奖励
          <span className="text-xs font-normal text-slate-400">选填</span>
        </h2>
        <label className="block">
          <span className="field-label">奖励说明</span>
          <input
            className="field"
            name="rewardText"
            maxLength={200}
            placeholder="例如：周末去露营"
            defaultValue={goal?.rewardText || ""}
          />
        </label>
        <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-slate-600 bg-ink/40 p-4 text-center transition-colors focus-within:border-mint hover:border-mint/60">
          <ImagePlus size={22} className="text-mint" aria-hidden />
          <span aria-live="polite" className="text-sm text-slate-200">
            {uploading ? "上传中…" : rewardImage ? "更换奖励图片" : "上传奖励图片"}
          </span>
          <span className="text-xs leading-5 text-slate-400">JPG、PNG 或 WebP，最大 2 MB</span>
          <input
            type="file"
            className="sr-only"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUploadImage}
            disabled={uploading || pending}
          />
        </label>
        {rewardImage && (
          <div className="flex flex-wrap items-center gap-3">
            <Image
              src={toGoalRewardApiPath(rewardImage) || rewardImage}
              alt="奖励图片预览"
              width={160}
              height={96}
              unoptimized
              className="h-24 w-40 rounded-xl object-cover"
            />
            <button
              type="button"
              className="btn btn-ghost text-rose-300 hover:text-rose-200"
              onClick={() => setRewardImage("")}
              disabled={uploading || pending}
            >
              <X size={16} aria-hidden /> 移除图片
            </button>
          </div>
        )}
      </section>
      {error && <p role="alert" className="notice-error">{error}</p>}
      <button className="btn btn-primary min-h-12 w-full" type="submit" disabled={pending || uploading}>
        {goal ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
        {pending || uploading ? "处理中…" : goal ? "保存修改" : "创建目标"}
      </button>
    </form>
  );
}
