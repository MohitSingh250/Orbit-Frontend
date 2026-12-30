import { useContext } from "react";
import { Link } from "react-router-dom";
import Missions from "../components/Missions";
import Coins from "../components/ui/Coins";
import Page from "../components/ui/Page";
import { AuthContext } from "../context/AuthContext";

export default function EarnCoins() {
  const { user } = useContext(AuthContext);
  return (
    <Page
      title="Earn OrbitCoins" description="Every way to earn coins, how it works and when they arrive." width="full"
      actions={(
        <>
          {user && <Link to="/points" title="Your balance and history" className="btn btn-ghost"><Coins amount={user.orbitCoins || 0} /></Link>}
          <Link to="/store" className="btn btn-secondary">Go to the store</Link>
        </>
      )}
    >
      <Missions />
    </Page>
  );
}
