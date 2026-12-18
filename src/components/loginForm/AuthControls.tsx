import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { InputHTMLAttributes, ReactNode, useState } from "react";
import { useFormStatus } from "react-dom";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  action?: ReactNode;
}

export function AuthField({ label, name, type = "text", action, ...props }: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const Icon = password ? LockKeyhole : type === "email" ? Mail : UserRound;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-sm">
        <label className="font-medium text-slate-200" htmlFor={name}>{label}</label>
        {action}
      </div>
      <div className="relative">
        <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          {...props}
          type={password && visible ? "text" : type}
          id={name}
          name={name}
          required
          autoCapitalize="none"
          className={`field pl-11 ${password ? "pr-12" : ""}`}
        />
        {password && (
          <button
            type="button"
            aria-label={`${visible ? "隐藏" : "显示"}${label}`}
            onClick={() => setVisible(!visible)}
            className="icon-button absolute right-1 top-1/2 -translate-y-1/2"
          >
            {visible ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthSubmit({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary min-h-12 w-full" disabled={pending}>
      {pending ? pendingLabel : label}
      {pending ? <LoaderCircle className="animate-spin" size={18} aria-hidden /> : <ArrowRight size={18} aria-hidden />}
    </button>
  );
}
