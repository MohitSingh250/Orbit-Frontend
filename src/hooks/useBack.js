import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

/** Goes back to the page before, with its filters, or to `fallback` when this page was opened directly. */
export default function useBack(fallback) {
  const navigate = useNavigate();
  return useCallback(() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback, { replace: true })), [navigate, fallback]);
}
