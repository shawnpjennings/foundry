// Origin UI (coss ui) particle p-alert-3 — @coss/p-alert-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAlert3`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@foundry/catalog/components/origin/alert";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Alert>
      <Icon name="info" data-foundry-icon="decorative" />
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>
        Describe what can be done about it here.
      </AlertDescription>
      <AlertAction>
        <Button size="xs" variant="ghost">
          Dismiss
        </Button>
        <Button size="xs">Ok</Button>
      </AlertAction>
    </Alert>
  );
}

export { Particle as PAlert3 };
