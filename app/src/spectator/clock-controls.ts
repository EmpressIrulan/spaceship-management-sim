import { isTextEntryTarget } from "../speed-input";
import { clockAfterButton, clockAfterKey, INITIAL_CLOCK, speedButtons, type Clock, type SpeedButtonId } from "../speed";

// Draws the pause and speed buttons and returns a reader for the current clock.
export function installClockControls(element: HTMLElement): () => Clock {
  let clock = INITIAL_CLOCK;
  const buttons = speedButtons(clock).map(({ id, label }) => {
    const button = document.createElement("button");
    button.dataset.speed = id;
    button.textContent = label.replace("x", "\u00d7");
    button.addEventListener("click", () => {
      set(clockAfterButton(clock, id));
      // A focused button would also react to the Space key.
      button.blur();
    });
    element.append(button);
    return button;
  });

  function set(next: Clock): void {
    clock = next;
    for (const { id, active } of speedButtons(clock)) mark(id, active);
  }
  function mark(id: SpeedButtonId, active: boolean): void {
    buttons.find((button) => button.dataset.speed === id)!.setAttribute("aria-pressed", String(active));
  }

  window.addEventListener("keydown", (event) => {
    if (isTextEntryTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
    // Space on a focused button presses that button, as it does on any page.
    if (event.key === " " && event.target instanceof HTMLButtonElement) return;
    if (event.key === " ") event.preventDefault();
    set(clockAfterKey(clock, event.key, event.repeat));
  });
  set(clock);
  return () => clock;
}
