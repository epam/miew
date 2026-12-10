import React from 'react';
import { useDispatch } from 'react-redux';

import MiewViewport from '../components/viewport/MiewViewport.jsx';
import { updateLoadingStage } from '../reducers/info';
import { useShellState } from '../contexts/ShellStateContext';

const MiewViewportContainer = (props) => {
  const dispatch = useDispatch();
  const { frozen } = useShellState();

  return (
    <MiewViewport
      {...props}
      frozen={frozen}
      updateLoadingStage={(title) => dispatch(updateLoadingStage(title))}
    />
  );
};

export default MiewViewportContainer;
