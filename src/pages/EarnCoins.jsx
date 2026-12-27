import { Link } from "react-router-dom";
import Missions from "../components/Missions";
import Page from "../components/ui/Page";

export default function EarnCoins() {
  return (
    <Page
      title="Earn OrbitCoins" description="Complete missions to earn coins, then spend them in the store." width="medium"
      actions={<Link to="/store" className="btn btn-secondary">Go to the store</Link>}
    >
      <Missions />
    </Page>
  );
}
