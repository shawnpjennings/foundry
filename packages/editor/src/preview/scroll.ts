// Bring a part of the preview to the top of the well (foundry-h7r, foundry-clx; the Registries gallery's index and
// Go-to entries, foundry-6as). The part is found in the light pane (the panes scroll together); off-screen parts render
// at an estimated height until they are seen, so the scroll is corrected over a few frames as they settle. With
// `focus`, focus moves to its heading so the next Tab is its first control.
export function showInPreview(testId: string, focus: boolean) {
  const stage = document.querySelector<HTMLElement>('[data-testid="foundry-preview-well"]');
  const part = () => stage?.querySelector<HTMLElement>(`[data-testid="foundry-preview-light"] [data-testid="${testId}"]`) ?? null;
  if (!stage || !part()) return;
  const place = () => {
    const el = part();
    if (!el) return 0;
    const delta = el.getBoundingClientRect().top - stage.getBoundingClientRect().top - 8;
    if (Math.abs(delta) > 1) stage.scrollTop += delta;
    return delta;
  };
  place();
  let frames = 0;
  const settle = () => {
    if (Math.abs(place()) > 1 && ++frames < 12) requestAnimationFrame(settle);
  };
  requestAnimationFrame(settle);
  if (focus) {
    const heading = part()!.querySelector<HTMLElement>("h2, h3, h4") ?? part()!;
    heading.setAttribute("tabindex", "-1");
    heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
    heading.focus({ preventScroll: true });
  }
}
