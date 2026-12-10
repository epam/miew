import React, {
  createContext, useContext, useMemo, useReducer,
} from 'react';

// Shell State: UI-only state around a Miew instance (see CONTEXT.md, ADR 0001).
// Engine State is never copied here.
const initialState = { isTerminalVisible: false, isPanelListVisible: false, popover: null };

function reducer(state, action) {
  switch (action.type) {
    case 'toggleTerminal':
      return { ...state, isTerminalVisible: !state.isTerminalVisible };
    case 'togglePanelList':
      return { ...state, isPanelListVisible: !state.isPanelListVisible };
    case 'togglePopover':
      return { ...state, popover: state.popover === action.name ? null : action.name };
    case 'closePopover':
      // Only close the named popover, so a stale outside-click cannot close a newly opened one.
      return state.popover === action.name ? { ...state, popover: null } : state;
    default:
      return state;
  }
}

const ShellStateContext = createContext(null);

export const ShellStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const actions = useMemo(() => ({
    toggleTerminal: () => dispatch({ type: 'toggleTerminal' }),
    togglePanelList: () => dispatch({ type: 'togglePanelList' }),
    togglePopover: (name) => dispatch({ type: 'togglePopover', name }),
    closePopover: (name) => dispatch({ type: 'closePopover', name }),
  }), []);
  const value = useMemo(() => ({
    ...state,
    ...actions,
    // The panel list pauses Miew, so frozen is derived, never stored.
    frozen: state.isPanelListVisible,
  }), [state, actions]);
  return <ShellStateContext.Provider value={value}>{children}</ShellStateContext.Provider>;
};

export const useShellState = () => {
  const value = useContext(ShellStateContext);
  if (!value) {
    throw new Error('useShellState must be used inside <ShellStateProvider>');
  }
  return value;
};

export default ShellStateContext;
