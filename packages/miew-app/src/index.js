import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './reducers';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ShellStateProvider } from './contexts/ShellStateContext';
import App from './components/App.jsx';

const store = configureStore({
  reducer: rootReducer,
});

const container = document.getElementById('miew-react-app');
if (container) {
  const root = createRoot(container);
  root.render(
    <Provider store={store}>
      <ShellStateProvider>
        <App />
      </ShellStateProvider>
    </Provider>,
  );
}
