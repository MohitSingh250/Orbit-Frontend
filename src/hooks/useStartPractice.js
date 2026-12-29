import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import { errorMessage } from "../utils/errors";
import { askPremium, needsPremium } from "../utils/premium";
import useLoginGuard from "./useLoginGuard";

/** Makes a practice set from some choices and opens it. `starting` is true while the server puts it together. */
export default function useStartPractice() {
  const navigate = useNavigate();
  const requireLogin = useLoginGuard();
  const [starting, setStarting] = useState(false);

  const start = async (choices) => {
    if (starting || !requireLogin("Sign in to practise and keep your answers")) return;
    setStarting(true);
    try {
      const { data } = await api.post("/practice-sets", choices);
      navigate(`/practice/${data._id}`);
    } catch (err) {
      if (needsPremium(err)) askPremium({ title: "No free sets left today", text: err.response.data.message });
      else toast.error(errorMessage(err, "Could not make this practice set"));
    } finally {
      setStarting(false);
    }
  };
  return { start, starting };
}
