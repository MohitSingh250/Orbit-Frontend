import { Copy, Send } from "lucide-react";
import { copyText, whatsappUrl } from "../utils/share";

/** A link in a field, with buttons that copy it or open WhatsApp with `message` written. */
export default function ShareLink({ url, message, label }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-2">
        <input readOnly value={url} aria-label={label} onFocus={(e) => e.target.select()} className="input flex-1 !min-w-[200px]" />
        <button type="button" onClick={() => copyText(url, "Link copied")} className="btn btn-secondary min-h-[40px]"><Copy size={15} /> Copy</button>
        <a href={whatsappUrl(`${message} ${url}`)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary min-h-[40px]"><Send size={15} /> WhatsApp</a>
      </div>
    </div>
  );
}
