import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import {
  render, screen, act, fireEvent,
} from '@testing-library/react';

import App from './App.jsx';
import rootReducer from '../reducers';
import { ShellStateProvider } from '../contexts/ShellStateContext';
import createMockMiew from '../testUtils/createMockMiew';

let miewReactViewerProps;

jest.mock('miew-react', () => {
  const MockMiewReactViewer = (props) => {
    miewReactViewerProps = props;
    return <div data-testid="mock-viewer" />;
  };
  return MockMiewReactViewer;
});

jest.mock('jquery.terminal', () => {
  // eslint-disable-next-line global-require
  const $ = require('jquery');
  $.fn.terminal = jest.fn();
  $.fn.destroy = jest.fn();
  return {};
});

function renderApp() {
  const store = configureStore({ reducer: rootReducer });
  const miew = createMockMiew();
  render(
    <Provider store={store}>
      <ShellStateProvider>
        <App />
      </ShellStateProvider>
    </Provider>,
  );
  act(() => {
    miewReactViewerProps.onInit(miew);
  });
  return miew;
}

const terminal = () => document.querySelector('.miew-terminal');

describe('<App> shell state', () => {
  beforeEach(() => {
    window.miew = null;
  });

  it('opens and closes the terminal from its button', () => {
    renderApp();
    expect(terminal().classList.contains('terminal-hidden')).toBe(true);

    fireEvent.click(screen.getByLabelText('Terminal'));
    expect(terminal().classList.contains('terminal-hidden')).toBe(false);

    fireEvent.click(screen.getByLabelText('Terminal'));
    expect(terminal().classList.contains('terminal-hidden')).toBe(true);
  });

  it('halts Miew when the panel list opens and runs it when it closes', () => {
    const miew = renderApp();
    miew.run.mockClear();
    miew.halt.mockClear();

    fireEvent.click(screen.getByLabelText('Menu'));
    expect(miew.halt).toHaveBeenCalledTimes(1);
    expect(miew.run).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText('Menu'));
    expect(miew.run).toHaveBeenCalledTimes(1);
  });

  it('closes the panel list and resumes Miew when a tool runs', () => {
    const miew = renderApp();
    fireEvent.click(screen.getByLabelText('Menu'));
    fireEvent.click(screen.getByText('Tools'));
    miew.run.mockClear();

    fireEvent.click(screen.getByText('Reset view'));
    expect(miew.resetView).toHaveBeenCalledTimes(1);
    expect(miew.run).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.root').classList.contains('panel-list-open')).toBe(false);
  });

  it('blurs the canvas with the panel list through a root class, not a global query', () => {
    renderApp();
    const root = document.querySelector('.root');
    const spy = jest.spyOn(document, 'getElementsByClassName');
    expect(root.classList.contains('panel-list-open')).toBe(false);

    fireEvent.click(screen.getByLabelText('Menu'));
    expect(root.classList.contains('panel-list-open')).toBe(true);

    fireEvent.click(screen.getByLabelText('Menu'));
    expect(root.classList.contains('panel-list-open')).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('keeps at most one popover open and closes the active one from its control', () => {
    renderApp();
    const open = () => Array.from(document.querySelectorAll('.display-preference h5'))
      .map((h) => h.textContent);
    expect(open()).toEqual([]);

    fireEvent.click(screen.getByLabelText('Display mode'));
    expect(open()).toEqual(['Display mode']);

    fireEvent.click(screen.getByLabelText('Display color'));
    expect(open()).toEqual(['Display colorer']);

    fireEvent.click(screen.getByLabelText('Display color'));
    expect(open()).toEqual([]);
  });

  it('closes a switched-to popover on an outside click', () => {
    renderApp();
    fireEvent.click(screen.getByLabelText('Display mode'));
    fireEvent.click(screen.getByLabelText('Display color'));

    fireEvent.click(document.body);
    expect(document.querySelectorAll('.display-preference')).toHaveLength(0);
  });
});
