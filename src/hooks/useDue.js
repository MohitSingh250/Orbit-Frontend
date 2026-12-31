import { useEffect, useState } from "react";
import api from "../api";

/** What waits for a student today: { "/revision": problems, "/cards": formula cards }. Empty without an account, or while `off`. */
export default function useDue(userId, off = false) {
  const [due, setDue] = useState({});

  useEffect(() => {
    if (!userId || off) return;
    const count = (address, to, read) => api.get(address).then((res) => setDue((old) => ({ ...old, [to]: read(res.data) }))).catch(() => {});
    count("/users/me/reviews", "/revision", (data) => data.due.length);
    count("/cards", "/cards", (data) => data.due);
  }, [userId, off]);

  return due;
}
