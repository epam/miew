import React, { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { BiLogIn, BiLogOut, BiRefresh } from 'react-icons/bi';
import { RiArrowUpDownFill, RiSave3Fill, RiCameraFill } from 'react-icons/ri';
import { BsLink45Deg, BsFileText } from 'react-icons/bs';

import { useMiew } from '../../../../../contexts/MiewContext';
import { useShellState } from '../../../../../contexts/ShellStateContext';

import './ToolsPanel.scss';

const ToolsPanel = () => {
  const { togglePanelList } = useShellState();
  const viewer = useMiew();
  const [modelInfo, setModelInfo] = useState({});
  const panels = [
    {
      name: 'Assign secondary structure',
      handler: () => {
        togglePanelList();
        viewer.dssp();
      },
      Icon: RiArrowUpDownFill,
    },
    {
      name: 'Reset view',
      handler: () => {
        togglePanelList();
        viewer.resetView();
      },
      Icon: BiRefresh,
    },
    {
      name: 'Screenshot',
      handler: () => {
        togglePanelList();
        viewer.screenshotSave();
      },
      Icon: RiCameraFill,
    },
    {
      name: 'Get URL',
      handler: () => setModelInfo({ title: 'URL', isOpen: true, body: viewer.getURL({ settings: true, view: true }) }),
      Icon: BsLink45Deg,
    },
    {
      name: 'Get script',
      handler: () => setModelInfo({ title: 'Script', isOpen: true, body: viewer.getScript() }),
      Icon: BsFileText,
    },
    {
      name: 'Save settings',
      handler: () => {
        togglePanelList();
        viewer.saveSettings();
      },
      Icon: BiLogIn,
    },
    {
      name: 'Restore settings',
      handler: () => {
        togglePanelList();
        viewer.restoreSettings();
      },
      Icon: BiLogOut,
    },
    {
      name: 'Reset settings',
      handler: () => {
        togglePanelList();
        viewer.resetSettings();
      },
      Icon: BiRefresh,
    },
    {
      name: 'Export FBX',
      handler: () => {
        togglePanelList();
        viewer.save({ fileType: 'fbx' });
      },
      Icon: RiSave3Fill,
    },
  ];

  const renderToolsPanelModal = () => (
    <Modal show={modelInfo.isOpen} onHide={() => setModelInfo({})}>
      <Modal.Header closeButton>
        <Modal.Title>{modelInfo.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{modelInfo.body}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={() => setModelInfo({})}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );

  const menu = panels.map(({ name, handler, Icon }, index) => (
    <li key={index} onClick={handler} className="list-group-item">
      <Icon />
      {name}
    </li>
  ));

  return (
    <div className="tools-panel">
      <ul className="list-group tools">{menu}</ul>
      {renderToolsPanelModal()}
    </div>
  );
};
export default ToolsPanel;
