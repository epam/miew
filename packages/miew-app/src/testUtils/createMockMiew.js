export default function createMockMiew() {
  const handlers = {};
  const settingHandlers = {};

  return {
    logger: { level: 'info', addEventListener: jest.fn() },
    _getComplexVisual: jest.fn(() => null),
    enableHotKeys: jest.fn(),
    script: jest.fn(),
    repCurrent: jest.fn(() => 0),
    rep: jest.fn(() => ({ mode: 'LN', colorer: 'EL' })),
    addEventListener: jest.fn((name, callback) => {
      handlers[name] = callback;
    }),
    removeEventListener: jest.fn((name, callback) => {
      if (handlers[name] === callback) {
        delete handlers[name];
      }
    }),
    settings: {
      addEventListener: jest.fn((name, callback) => {
        settingHandlers[name] = callback;
      }),
      removeEventListener: jest.fn((name, callback) => {
        if (settingHandlers[name] === callback) {
          delete settingHandlers[name];
        }
      }),
    },
    resetView: jest.fn(),
    run: jest.fn(),
    halt: jest.fn(),
    emit(name, event = {}) {
      if (handlers[name]) {
        handlers[name](event);
      }
    },
    emitSetting(name, event = {}) {
      if (settingHandlers[name]) {
        settingHandlers[name](event);
      }
    },
  };
}
