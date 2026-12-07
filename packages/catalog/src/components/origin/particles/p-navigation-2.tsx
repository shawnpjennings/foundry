// Origin UI (coss ui) particle p-navigation-2 — @coss/p-navigation-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PNavigation2`: the proof page imports it by
// name) only.
import {
  segmentedControlItemVariants,
  segmentedControlRootClassName,
} from "@foundry/catalog/lib/origin/segmented-control";

const itemClassName = segmentedControlItemVariants({
  size: "sm",
  state: "current",
});

export default function Particle() {
  return (
    <nav aria-label="Project sections">
      <div className={segmentedControlRootClassName}>
        <a aria-current="page" className={itemClassName} href="#overview">
          Overview
        </a>
        <a className={itemClassName} href="#activity">
          Activity
        </a>
        <a className={itemClassName} href="#settings">
          Settings
        </a>
      </div>
    </nav>
  );
}

export { Particle as PNavigation2 };
