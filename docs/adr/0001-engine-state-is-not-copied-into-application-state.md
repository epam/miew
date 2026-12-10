# Engine State is not copied into application state

A Miew instance mutates its own state without any UI involvement (terminal commands like `set fog false`, keyboard shortcuts like `X`, automatic resolution downgrades). Any copy held in Redux, Zustand or React state goes stale unless bidirectional sync is written for every property. So `miew-app` keeps only Shell State in its own state and reads Engine State live from the Miew instance, re-rendering when Miew announces a change instead of copying the value. This avoids the dual-source-of-truth trap that grew the legacy `Menu.js` to 2,300+ lines.

## Considered Options

- **Mirror Engine State into a store (Redux/Zustand) with sync listeners**: rejected; every new setting or side effect needs a listener, and a missed one is a silent desync bug.
- **Redux holding the Miew instance** (earlier approach, removed in #623): rejected; it put a mutable, non-serializable object in a store that assumes immutable data.
