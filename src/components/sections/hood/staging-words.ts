import {
  testArrivals,
  testSteps,
  type TestArrival,
  type TestStep,
} from "../../../data/hood";

export const start =
  "Pick how a renter arrives and where they start, then set one up.";
export const blocked =
  "Blocked. The tool only runs in staging, so real renters aren't affected.";
export const ready = (arrival: TestArrival, step: TestStep) =>
  `A test renter is on ${testSteps[step]}, as if they were ${testArrivals[arrival].as}.`;
