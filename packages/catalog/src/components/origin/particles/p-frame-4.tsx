// Origin UI (coss ui) particle p-frame-4 — @coss/p-frame-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PFrame4`: the proof page imports it by name)
// only.
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@foundry/catalog/components/origin/frame";
import { Separator } from "@foundry/catalog/components/origin/separator";

export default function Particle() {
  return (
    <Frame className="w-full">
      <FrameHeader>
        <FrameTitle>Section header</FrameTitle>
        <FrameDescription>Brief description about the section</FrameDescription>
      </FrameHeader>
      <FramePanel className="p-0">
        <div className="p-5">
          <h2 className="font-semibold text-sm">Stacked panel</h2>
          <p className="text-muted-foreground text-sm">Section description</p>
        </div>
        <Separator />
        <div className="p-5">
          <h2 className="font-semibold text-sm">Stacked panel</h2>
          <p className="text-muted-foreground text-sm">Section description</p>
        </div>
      </FramePanel>
    </Frame>
  );
}

export { Particle as PFrame4 };
