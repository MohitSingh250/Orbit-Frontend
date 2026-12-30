import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { PageSkeleton } from "../components/ui/Skeleton";
import ProfileView from "../components/Dashboard/ProfileView";
import { AuthContext } from "../context/AuthContext";
import useTitle from "../hooks/useTitle";
import { errorMessage } from "../utils/errors";

export default function Profile() {
  const { id } = useParams();
  const { user, loading } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useTitle(data?.username);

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
        <Link to="/problems" className="btn btn-secondary">Go to problems</Link>
      </EmptyState>
    );
  }
  if (!data || loading) return <PageSkeleton />;

  return (
    <ProfileView
      data={data} mine={user?._id === data._id}
      action={user?._id === data._id && <Link to="/dashboard" className="btn btn-secondary btn-sm">Go to dashboard</Link>}
    />
  );
}
