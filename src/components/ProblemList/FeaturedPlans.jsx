import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import api from "../../api";

/** The featured study plans, as a short list next to the problems. */
export default function FeaturedPlans() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    api.get("/study-plans")
      .then((res) => setPlans(res.data.filter((p) => p.isFeatured).slice(0, 4)))
      .catch((err) => console.error("Failed to fetch featured plans", err));
  }, []);

  if (plans.length === 0) return null;
  return (
    <section className="card p-4">
      <h2 className="mb-1.5 text-[15px]">Study plans</h2>
      <ul className="-mx-2">
        {plans.map((plan) => (
          <li key={plan._id}>
            <Link to={`/study-plan/${plan._id}`} className="flex items-center gap-2 px-2 py-2 rounded-lg text-sm text-muted hover:bg-fill hover:text-ink transition-colors">
              <span className="flex-1 min-w-0 truncate">{plan.title}</span> <ChevronRight size={15} className="shrink-0 text-faint" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
