import React from 'react';
import { useSelector } from 'react-redux';

import Titlebar from '../components/menu/titlebar/Titlebar.jsx';

const TitlebarContainer = () => {
  const loadingStage = useSelector((state) => state.info?.loadingStage);

  return (
    <Titlebar
      loadingStage={loadingStage}
    />
  );
};

export default TitlebarContainer;
