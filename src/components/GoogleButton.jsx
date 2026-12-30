import { useContext, useRef } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { ThemeContext } from "../context/ThemeContext";
import useWidth from "../hooks/useWidth";

/** The button of Google as wide as the form, and an "or" below it. `text` is "signin_with" or "signup_with". Without a key from Google there is nothing. */
export default function GoogleButton({ text, onToken, onError }) {
  const { theme } = useContext(ThemeContext);
  const box = useRef(null);
  const width = useWidth(box);
  // In the dark the button has the colour of the box, and with "pill" the sign of Google stands on a round spot.
  const look = theme === "dark" ? { theme: "filled_black", shape: "pill" } : { theme: "outline", shape: "rectangular" };
  return (
    <>
      <div ref={box} className="auth-google">
        {width > 0 && <GoogleLogin key={`${width}${theme}`} text={text} width={Math.min(400, Math.round(width / 1.1) + 4)} size="large" logo_alignment="center" {...look} onSuccess={(answer) => onToken(answer.credential)} onError={onError} />}
      </div>
      <div className="auth-or">or</div>
    </>
  );
}
