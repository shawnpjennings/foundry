// Origin UI (coss ui) particle p-alert-1 — @coss/p-alert-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAlert1`: the proof page imports it by name)
// only.
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@foundry/catalog/components/origin/alert";

export default function Particle() {
  return (
    <Alert>
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>
        <p>Describe what can be done about it here.</p>
      </AlertDescription>
    </Alert>
  );
}

export { Particle as PAlert1 };
