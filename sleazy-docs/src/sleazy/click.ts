// A haptic tap on copy where the device has one. Call it from inside a click handler.

// iOS Safari has no vibrate(), but toggling a native switch input taps the Taptic Engine.
let toggle: HTMLLabelElement | null = null;

export function haptic() {
  if (navigator.vibrate) {
    navigator.vibrate(10);
    return;
  }
  if (!toggle) {
    toggle = document.createElement("label");
    toggle.style.display = "none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    toggle.append(input);
    document.body.append(toggle);
  }
  toggle.click();
}
