import { lazy } from "react";

/** The experiments themselves. Each one is loaded when it is opened. */
export const SCENES = {
  throw: lazy(() => import("./Throw")),
  slope: lazy(() => import("./Slope")),
  spring: lazy(() => import("./SpringSwing")),
  orbit: lazy(() => import("./Orbit")),
  gas: lazy(() => import("./Gas")),
  lens: lazy(() => import("./Lens")),
  slits: lazy(() => import("./Slits")),
  magnet: lazy(() => import("./Magnet")),
  resonance: lazy(() => import("./Resonance")),
  hydrogen: lazy(() => import("./Hydrogen")),
  titration: lazy(() => import("./Titration")),
  balance: lazy(() => import("./Balance")),
  circle: lazy(() => import("./UnitCircle")),
  tangent: lazy(() => import("./Tangent")),
  area: lazy(() => import("./Area")),
  conic: lazy(() => import("./Conic")),
};
