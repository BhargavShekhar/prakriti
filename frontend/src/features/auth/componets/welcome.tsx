import { useState, type ReactNode, type ComponentProps } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Brand } from "../../../components/brand";
import { Input } from "../../../components/ui/input";

export function Welcome({ children, signup = false }: { children: ReactNode; signup?: boolean }) {
  return (
    <main className={signup ? "welcome register" : "welcome"}>
      <div className="valley" aria-hidden>
        <img src="/valley.webp" fetchPriority="high" alt="" />
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <section className="paper">
        <Brand />
        {children}
      </section>
    </main>
  );
}

export function Password(props: ComponentProps<typeof Input>) {
  const [visible, toggle] = useState(false);
  return (
    <div className="auth-input">
      <LockKeyhole size={19} aria-hidden />
      <Input {...props} type={visible ? "text" : "password"} className="pr-12" />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => toggle(!visible)}
      >
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76A6.6 6.6 0 0 1 5.84 14.1H2.17v2.84A11 11 0 0 0 12 23"
      />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88z" />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.57 10.57 0 0 0 12 1a11 11 0 0 0-9.83 6.06L5.84 9.9A6.58 6.58 0 0 1 12 5.38"
      />
    </svg>
  );
}
