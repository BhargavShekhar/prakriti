import { RiGamepadLine, RiLandscapeLine } from "@remixicon/react";
import { Link } from "react-router";
import { authClient } from "../../lib/auth-client";
import { FieldTrip } from "./FieldTrip";

export default function EchoesPage() {
  const { data } = authClient.useSession();
  if (!data) return null;
  return (
    <div className="walk-page">
      <header className="walk-header">
        <h1>
          <RiLandscapeLine aria-hidden="true" />
          Echoes of the Mountains
        </h1>
        <Link to="/?games=open">
          <RiGamepadLine aria-hidden="true" />
          All games
        </Link>
      </header>
      <FieldTrip user={data.user.id} />
    </div>
  );
}
