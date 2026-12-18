import GoalForm from "@/components/goals/GoalForm";
import GoalNav from "@/components/goals/GoalNav";

export const metadata = { title: "创建目标" };

export default function NewGoalPage() {
  return (
    <main className="workspace max-w-3xl pt-4 sm:pt-7">
      <GoalNav />
      <h1 className="page-title mb-6 mt-3">创建目标</h1>
      <GoalForm />
    </main>
  );
}
