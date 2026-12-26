import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import { errorMessage } from "../utils/errors";

export default function DailyProblem() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const date = params.get("date");
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/problems/daily-problem", { params: date ? { date } : {} })
      .then((res) => navigate(`/problems/${res.data._id}`, { replace: true }))
      .catch((err) => setError(errorMessage(err, "Could not load the daily challenge")));
  }, [navigate, date]);

  if (!error) return <Spinner />;
  return (
    <EmptyState title="No daily challenge" text={error}>
      <Link to="/problems" className="px-5 py-2 rounded-lg bg-[var(--brand-orange)] text-white text-sm font-bold">All problems</Link>
    </EmptyState>
  );
}
