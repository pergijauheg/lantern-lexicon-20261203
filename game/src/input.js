// Input only: clicks on tiles and buttons, plus keyboard (Enter submit,
// Backspace/Esc clear, Space/Enter confirm on overlay screens).
export const ACTION_CONFIRM = 1;
export const ACTION_SUBMIT = 2;
export const ACTION_CLEAR = 4;

export function createInput(doc, hooks) {
  let actions = 0;

  doc.getElementById('btn-submit').addEventListener('click', () => { actions |= ACTION_SUBMIT; });
  doc.getElementById('btn-clear').addEventListener('click', () => { actions |= ACTION_CLEAR; });
  doc.getElementById('overlay-btn').addEventListener('click', () => { actions |= ACTION_CONFIRM; });

  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      actions |= ACTION_SUBMIT | ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      actions |= ACTION_CLEAR;
      event.preventDefault();
    } else if (event.key === 'Escape') {
      actions |= ACTION_CLEAR;
    } else if (event.key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    }
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
