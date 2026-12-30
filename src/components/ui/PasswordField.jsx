import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Field from "./Field";

/** A password with an eye that shows what was typed. `aside` stands on the right above the field. */
export default function PasswordField({ aside, ...props }) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="relative">
      <Field
        {...props} type={shown ? "text" : "password"} style={{ paddingRight: 46 }}
        end={<button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"} className="absolute right-1 inset-y-0 my-auto grid place-items-center w-9 h-9 rounded-lg text-faint hover:text-ink transition-colors"><Icon size={18} /></button>}
      />
      {aside && <div className="absolute right-0 top-0 text-[13px] font-medium">{aside}</div>}
    </div>
  );
}
