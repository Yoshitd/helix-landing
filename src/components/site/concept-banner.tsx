/** Always visible: this site is a design concept, not a real company. */
export function ConceptBanner() {
  return (
    <p className="fixed inset-x-0 top-0 z-[55] flex h-9 items-center justify-center bg-[#0b1413] px-3 text-center text-xs font-medium text-white sm:text-sm">
      <strong className="font-semibold">Concept project.</strong>
      <span className="ml-1">Helix is not a real company.</span>
    </p>
  );
}
