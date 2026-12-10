import React from 'react';

import Titlebar from '../../containers/TitlebarContainer';
import PanelList from './panelslist/PanelsList.jsx';
import DisplayPreference from './displayPreference/DisplayPreference.jsx';
import Terminal from './terminal/Terminal.jsx';
import { useShellState } from '../../contexts/ShellStateContext';

const Menu = () => {
  const { isTerminalVisible, isPanelListVisible, popover } = useShellState();
  return <div id="miew-menu">
      <Titlebar/>
      {isPanelListVisible && <PanelList/>}
      {popover && <DisplayPreference key={popover} preferenceName={popover}/>}
      <Terminal isTerminalVisible={isTerminalVisible}/>
    </div>;
};
export default Menu;
