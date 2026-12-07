// Origin UI (coss ui) particle p-pagination-2 — @coss/p-pagination-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PPagination2`: the proof page imports it by
// name); next/link's Link → a plain `<a>` (no Next.js in the catalog); `currentPage` and `totalPages` have defaults (page 1
// of 10), so the particle draws on its own in the gallery and on the proof page, which pass none (foundry-sak).
import { Button } from "@foundry/catalog/components/origin/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@foundry/catalog/components/origin/pagination";

type PaginationProps = {
  currentPage?: number;
  totalPages?: number;
};

export default function Particle({ currentPage = 1, totalPages = 10 }: PaginationProps) {
  return (
    <Pagination>
      <PaginationContent className="w-full justify-between gap-2">
        <PaginationItem>
          <Button
            disabled={currentPage === 1}
            render={
              currentPage === 1 ? undefined : (
                <a href={`#/page/${currentPage - 1}`} />
              )
            }
            variant="outline"
          >
            Previous
          </Button>
        </PaginationItem>
        <PaginationItem>
          <Button
            disabled={currentPage === totalPages}
            render={
              currentPage === totalPages ? undefined : (
                <a href={`#/page/${currentPage + 1}`} />
              )
            }
            variant="outline"
          >
            Next
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export { Particle as PPagination2 };
