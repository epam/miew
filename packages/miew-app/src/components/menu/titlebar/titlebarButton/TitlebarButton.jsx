import React from 'react';

import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import Button from 'react-bootstrap/Button';

const TitlebarButton = ({
  onClick, content, tip, preferenceTrigger,
}) => <OverlayTrigger
      placement="bottom"
      delay={{ show: 250, hide: 400 }}
      overlay={
        <Tooltip id="button-tooltip" >
          {tip}
        </Tooltip>
      }
    >
      <Button className="titlebar-button" data-preference-trigger={preferenceTrigger} aria-label={tip} onClick={(e) => {
        e.preventDefault();
        if (onClick) {
          onClick();
        }
      }}>{content}</Button>
    </OverlayTrigger>;

export default TitlebarButton;
