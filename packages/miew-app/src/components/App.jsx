import React, { useReducer } from 'react';
import classNames from 'classnames';

import Menu from './menu/Menu.jsx';
import MiewViewport from '../containers/MiewViewportContainer';
import { useShellState } from '../contexts/ShellStateContext';
import './App.scss';

export default function App() {
  const { isPanelListVisible } = useShellState();
  // Engine State is read live from Miew; re-render when it announces a change instead of copying it.
  const [, rerender] = useReducer((tick) => tick + 1, 0);

  return <div className={classNames('root', { 'panel-list-open': isPanelListVisible })}>
    <MiewViewport onChange={rerender}>
      <Menu/>
    </MiewViewport>
  </div>;
}
