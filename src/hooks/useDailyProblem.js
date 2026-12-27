import { useEffect, useState } from "react";
import api from "../api";
import { istDay } from "../utils/day";

const known = new Map(); // YYYY-MM-DD -> problem
const asked = new Map(); // YYYY-MM-DD -> running request, so two cards on one page ask once

const load = (date) => {
  if (!asked.has(date)) {
    // Without a date the server answers for its own today, also when the clock of this device is wrong.
    const request = api.get("/problems/daily-problem", { params: date === istDay() ? {} : { date } })
      .then((res) => {
        known.set(date, res.data);
        return res.data;
      })
      .finally(() => asked.delete(date));
    asked.set(date, request);
  }
  return asked.get(date);
};

/**
 * The daily problem of one day. Undefined while loading or without a date, null when it failed.
 * `wait` (ms) skips the days that someone only passes on the way to another one.
 */
export default function useDailyProblem(date, wait = 0) {
  const [answer, setAnswer] = useState({});

  useEffect(() => {
    if (!date || known.has(date)) return undefined;
    let active = true;
    const timer = setTimeout(() => {
      load(date)
        .then((problem) => active && setAnswer({ date, problem }))
        .catch((err) => {
          console.error(`Could not load the daily problem of ${date}:`, err);
          if (active) setAnswer({ date, problem: null });
        });
    }, wait);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [date, wait]);

  return known.get(date) ?? (answer.date === date ? answer.problem : undefined);
}
