import { getMyGoalDetail } from "@/actions/goal.action";
import GoalDetailManager from "@/components/goals/GoalDetailManager";
import { notFound } from "next/navigation";

export const metadata = { title: "目标详情" };

export default async function GoalDetailPage({
  params,
}: {
  params: { goalId: string };
}) {
  const goalId = Number(params.goalId);
  if (!Number.isInteger(goalId) || goalId <= 0) {
    notFound();
  }

  try {
    const goal = await getMyGoalDetail(goalId);
    return (
      <main className="workspace max-w-6xl pt-4 sm:pt-7">
        <GoalDetailManager goal={goal} />
      </main>
    );
  } catch {
    notFound();
  }
}
