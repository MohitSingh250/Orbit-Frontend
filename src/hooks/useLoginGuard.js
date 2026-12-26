import { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AuthContext } from "../context/AuthContext";

/** Returns a function that is true when signed in; otherwise it sends the visitor to the login page. */
export default function useLoginGuard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  return (text = "Please sign in first") => {
    if (user) return true;
    toast(text);
    navigate("/login", { state: { from: location.pathname + location.search } });
    return false;
  };
}
