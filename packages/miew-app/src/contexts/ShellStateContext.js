import React, {
  createContext, useContext, useMemo, useReducer,
} from 'react';

import { initialState, shellStateReducer } from './shellStateReducer';

// State and actions live in separate contexts, so components that only dispatch
// (buttons, panel actions) do not re-render when Shell State changes.
const ShellStateContext = createContext(null);
const ShellActionsContext = createContext(null);

export const ShellStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(shellStateReducer, initialState);
  const actions = useMemo(() => ({
    toggleTerminal: () => dispatch({ type: 'toggleTerminal' }),
    togglePanelList: () => dispatch({ type: 'togglePanelList' }),
    closePanelList: () => dispatch({ type: 'closePanelList' }),
    togglePopover: (name) => dispatch({ type: 'togglePopover', name }),
    closePopover: (name) => dispatch({ type: 'closePopover', name }),
  }), []);
  // The panel list pauses Miew, so frozen is derived, never stored.
  const value = useMemo(() => ({ ...state, frozen: state.isPanelListVisible }), [state]);
  return (
    <ShellActionsContext.Provider value={actions}>
      <ShellStateContext.Provider value={value}>{children}</ShellStateContext.Provider>
    </ShellActionsContext.Provider>
  );
};

export const useShellState = () => {
  const value = useContext(ShellStateContext);
  if (!value) {
    throw new Error('useShellState must be used inside <ShellStateProvider>');
  }
  return value;
};

export const useShellActions = () => {
  const value = useContext(ShellActionsContext);
  if (!value) {
    throw new Error('useShellActions must be used inside <ShellStateProvider>');
  }
  return value;
};
