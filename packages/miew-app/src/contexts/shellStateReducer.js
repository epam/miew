// Shell State: UI-only state around a Miew instance (see CONTEXT.md, ADR 0001).
// Engine State is never copied here.
export const initialState = { isTerminalVisible: false, isPanelListVisible: false, popover: null };

export function shellStateReducer(state, action) {
  switch (action.type) {
    case 'toggleTerminal':
      return { ...state, isTerminalVisible: !state.isTerminalVisible };
    case 'togglePanelList':
      return { ...state, isPanelListVisible: !state.isPanelListVisible };
    case 'closePanelList':
      return state.isPanelListVisible ? { ...state, isPanelListVisible: false } : state;
    case 'togglePopover':
      return { ...state, popover: state.popover === action.name ? null : action.name };
    case 'closePopover':
      // Only close the named popover, so a stale outside-click cannot close a newly opened one.
      return state.popover === action.name ? { ...state, popover: null } : state;
    default:
      return state;
  }
}
