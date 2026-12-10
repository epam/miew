import React, { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { BiLogIn, BiLogOut, BiRefresh } from 'react-icons/bi';
import { RiArrowUpDownFill, RiSave3Fill, RiCameraFill } from 'react-icons/ri';
import { BsLink45Deg, BsFileText } from 'react-icons/bs';

import { useMiew } from '../../../../../contexts/MiewContext';
import { useShellActions } from '../../../../../contexts/ShellStateContext';

import './ToolsPanel.scss';

const ToolsPanel = () => {
  const { closePanelList } = useShellActions();
  const miew = useMiew();
  const [modelInfo, setModelInfo] = useState({});

  // Most tools act on the scene, so they close the panel list first.
  const closeThen = (action) => () => {
    closePanelList();
    action();
  };

  const panels = [
    { name: 'Assign secondary structure', handler: closeThen(() => miew.dssp()), Icon: RiArrowUpDownFill },
    { name: 'Reset view', handler: closeThen(() => miew.resetView()), Icon: BiRefresh },
    { name: 'Screenshot', handler: closeThen(() => miew.screenshotSave()), Icon: RiCameraFill },
    {
      name: 'Get URL',
      handler: () => setModelInfo({ title: 'URL', isOpen: true, body: miew.getURL({ settings: true, view: true }) }),
      Icon: BsLink45Deg,
    },
    {
      name: 'Get script',
      handler: () => setModelInfo({ title: 'Script', isOpen: true, body: miew.getScript() }),
      Icon: BsFileText,
    },
    { name: 'Save settings', handler: closeThen(() => miew.saveSettings()), Icon: BiLogIn },
    { name: 'Restore settings', handler: closeThen(() => miew.restoreSettings()), Icon: BiLogOut },
    { name: 'Reset settings', handler: closeThen(() => miew.resetSettings()), Icon: BiRefresh },
    { name: 'Export FBX', handler: closeThen(() => miew.save({ fileType: 'fbx' })), Icon: RiSave3Fill },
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
