import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import ProfileView from "../components/Dashboard/ProfileView";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

export default function Profile() {
  const { id } = useParams();
  const { user, loading } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let current = true;
    setData(null);
    setError(null);
    api.get(`/users/${id}/profile`)
      .then((res) => current && setData(res.data))
      .catch((err) => current && setError(errorMessage(err, "Could not load this profile")));
    return () => {
      current = false;
    };
  }, [id]);

  if (error) {
    return (
      <EmptyState title="Profile unavailable" text={error}>
        <Link to="/problems" className="text-[var(--brand-orange)] font-semibold">Go to problems</Link>
      </EmptyState>
    );
  }
  if (!data || loading) return <Spinner />;

  return (
    <ProfileView
      data={data}
      action={
        user?._id === data._id && (
          <Link to="/dashboard" className="block text-center mt-6 py-2 rounded-lg bg-[var(--color-success)]/10 text-[var(--color-success)] hover:bg-[var(--color-success)]/20 text-sm font-bold">
            Go to dashboard
          </Link>
        )
      }
    />
  );
}
