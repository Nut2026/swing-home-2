// this file's a shared module so
// disabling the cursor via outside-click doesn't
// enable an obstacle square

let blockNextSquareAction = false;
let resetTimerId: number | null = null;

export function markTextboxDismissed() {
  blockNextSquareAction = true;

  if (resetTimerId !== null) {
    window.clearTimeout(resetTimerId);
  }

  resetTimerId = window.setTimeout(() => {
    blockNextSquareAction = false;
    resetTimerId = null;
  }, 150);
}

export function consumeTextboxDismissed(): boolean {
  if (!blockNextSquareAction) return false;

  blockNextSquareAction = false;
  if (resetTimerId !== null) {
    window.clearTimeout(resetTimerId);
    resetTimerId = null;
  }

  return true;
}
