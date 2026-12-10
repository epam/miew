import React from 'react';

import ButtonToolbar from 'react-bootstrap/ButtonToolbar';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import { FiMenu, FiChevronRight } from 'react-icons/fi';
import { AiOutlinePicture } from 'react-icons/ai';
import { GiDrop } from 'react-icons/gi';

import TitlebarButton from './titlebarButton/TitlebarButton.jsx';
import { useShellState, useShellActions } from '../../../contexts/ShellStateContext';

import './TitleBar.scss';

// TODO move title to separate componen
// TODO solve the font for the whole app

const Titlebar = ({ loadingStage }) => {
  const { isPanelListVisible } = useShellState();
  const { toggleTerminal, togglePanelList, togglePopover } = useShellActions();
  const menuButton = (
    <TitlebarButton
      content={<FiMenu />}
      tip="Menu"
      onClick={togglePanelList}
    />
  );

  return isPanelListVisible ? (
    <ButtonToolbar className="titlebar titlebar-panels-list">{menuButton}</ButtonToolbar>
  ) : (
    <ButtonToolbar className="titlebar">
      <ButtonGroup>
        {menuButton}
        <TitlebarButton
          content={<FiChevronRight />}
          onClick={toggleTerminal}
          tip="Terminal"
        />
      </ButtonGroup>

      <span data-field="title" style={{ margin: '10px' }}>
        {loadingStage}
      </span>

      <ButtonGroup>
        <TitlebarButton
          onClick={() => togglePopover('mode')}
          content={<AiOutlinePicture />}
          tip="Display mode"
          preferenceTrigger="mode"
        />
        <TitlebarButton
          onClick={() => togglePopover('colorer')}
          content={<GiDrop />}
          tip="Display color"
          preferenceTrigger="colorer"
        />
      </ButtonGroup>
    </ButtonToolbar>
  );
};

export default Titlebar;
