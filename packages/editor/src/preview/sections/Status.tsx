// Status (K3 AC 6): status chips, badges and alerts, one per status role. The first of each carries
// the K1 id. shadcn core's spinner, skeleton and empty state (foundry-77j) follow.
import { Alert, AlertDescription, AlertTitle, Badge } from "@foundry/catalog";
import { Row, SinkSection, Sub } from "./parts";
import { EmptySpecimen, SkeletonSpecimen, SpinnerSpecimen } from "./shadcn-core";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

export function Status() {
  return (
    <SinkSection id="status" title="Status" lede="Status chips, badges and alerts: destructive, success, warning and info on their own surfaces.">
      <Sub title="Status chips">
        <Row>
          <Badge variant="success" {...cmp("chip-status")}>
            Active
          </Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="destructive">Failed</Badge>
          <Badge variant="info">Draft</Badge>
        </Row>
      </Sub>
      <Sub title="Badges">
        <Row>
          <Badge {...cmp("badge")}>New</Badge>
          <Badge variant="secondary">Beta</Badge>
          <Badge variant="outline">v1.0</Badge>
        </Row>
      </Sub>
      <Sub title="Alerts">
        <div className="fks-stack">
          <Alert {...cmp("alert")}>
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>Your theme saves locally until you export it.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>Export failed</AlertTitle>
            <AlertDescription>Two colour pairs are below 4.5:1.</AlertDescription>
          </Alert>
          <Alert variant="success">
            <AlertTitle>Exported</AlertTitle>
            <AlertDescription>design/ holds eight files and the registry.</AlertDescription>
          </Alert>
          <Alert variant="warning">
            <AlertTitle>Unsaved changes</AlertTitle>
            <AlertDescription>Save before switching bundles, or they stay a draft.</AlertDescription>
          </Alert>
          <Alert variant="info">
            <AlertTitle>Dark is unset</AlertTitle>
            <AlertDescription>It is left out of the export unless you ask for it.</AlertDescription>
          </Alert>
        </div>
      </Sub>
      <Sub title="Spinner">
        <SpinnerSpecimen />
      </Sub>
      <Sub title="Skeleton">
        <SkeletonSpecimen />
      </Sub>
      <Sub title="Empty">
        <EmptySpecimen />
      </Sub>
    </SinkSection>
  );
}
