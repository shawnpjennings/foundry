// Origin UI (coss ui) particle p-navigation-3 — @coss/p-navigation-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PNavigation3`: the proof page imports it by
// name) only.
import {
  segmentedControlItemVariants,
  segmentedControlRootClassName,
} from "@foundry/catalog/lib/origin/segmented-control";

const itemClassName = segmentedControlItemVariants({
  size: "lg",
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

export { Particle as PNavigation3 };
