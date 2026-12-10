import React, { useEffect, useRef, useMemo } from 'react';

import Miew from 'miew';

import './DisplayPreference.scss';
import Thumbnail from './thumbnail/Thumbnail.jsx';
import { useMiew } from '../../../contexts/MiewContext';
import { useShellActions } from '../../../contexts/ShellStateContext';

function DisplayPreferences({ preferenceName }) {
  const { closePopover } = useShellActions();
  const ref = useRef();
  const miew = useMiew();

  // Memoize instances to avoid recreating them on every render
  const instances = useMemo(() => {
    const registry = preferenceName === 'mode' ? Miew.modes : Miew.colorers;
    return registry.all.map((E) => new E());
  }, [preferenceName]);

  useEffect(() => {
    const handleClickOutside = ({ target }) => {
      const pane = ref.current;
      if (!pane) {
        return;
      }

      const element = target instanceof Element ? target : target?.parentElement;
      if (!element) {
        return;
      }

      const trigger = element.closest('[data-preference-trigger]');
      if (trigger && trigger.getAttribute('data-preference-trigger') === preferenceName) {
        return;
      }

      if (!pane.contains(element)) {
        closePopover(preferenceName);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [preferenceName, closePopover]);

  if (!miew) {
    return null;
  }

  const repr = miew.rep(miew.repCurrent());

  const Thumbnails = instances.map(({ shortName, id }, index) => (
    <Thumbnail
      shortName={shortName}
      id={id}
      key={index}
      selected={repr[preferenceName] === id}
      preferenceName={preferenceName}
      onClick={() => {
        if (miew) {
          miew.rep({ [preferenceName]: id });
          closePopover(preferenceName);
        }
      }}
    />
  ));

  return (
    <div className="display-preference-container" ref={ref}>
      <div className="display-preference">
        <h5>Display {preferenceName}</h5>
        <div className="thumbnail-group">{Thumbnails}</div>
      </div>
    </div>
  );
}

export default DisplayPreferences;
