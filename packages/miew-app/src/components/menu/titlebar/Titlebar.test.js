import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import { render, screen } from '@testing-library/react';
import Titlebar from './Titlebar.jsx';
import rootReducer from '../../../reducers';
import { ShellStateProvider } from '../../../contexts/ShellStateContext';

describe('<Titlebar>', () => {
  it('should render loading stage from prop', () => {
    const store = configureStore({ reducer: rootReducer });
    const Wrapper = ({ children }) => <Provider store={store}><ShellStateProvider>{children}</ShellStateProvider></Provider>;
    render(<Titlebar loadingStage='test'/>, { wrapper: Wrapper });
    expect(screen.getByText('test')).toBeDefined();
  });
});
