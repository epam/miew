# Embedding the Viewer

Miew is available as a [UMD module] and is also distributed as a bundled browser build,
so it works with the most popular module loading schemes:

  - `<script>` tag defining a global variable `Miew`,
  - [Require.js] AMD module `Miew`,
  - CommonJS module for [Node.js], [Browserify] (currently broken, see [below](#browserify)),
    and [Webpack],
  - ES2015 module for [Rollup].

The browser bundle already includes the required third-party dependencies (including Three.js),
so you usually do not need to load `three` or `lodash` separately in the browser.

Please note that Miew does not work under [Node.js] directly since the major viewer requirement
is WebGL 2 rendering. However, you still can install it via [NPM] and `require` it in your
browserify or webpack-based projects.

When bundling Miew for the browser with [Webpack], [Rollup], or a similar tool, import the package
by name (`import Miew from 'miew'`) or use `dist/Miew.module.js` directly. Avoid importing
`dist/Miew.js` by path: it is the CommonJS/UMD build that requires `three`, and since Three.js 0.187
its CommonJS entry calls `process.emitWarning`, which throws `ReferenceError: process is not defined`
in the browser.

[UMD module]: https://github.com/umdjs/umd
[Require.js]: http://requirejs.org/
[Node.js]: https://nodejs.org/
[Webpack]: https://webpack.js.org/
[Browserify]: http://browserify.org/
[Rollup]: https://rollupjs.org/
[NPM]: https://www.npmjs.com/
[#717]: https://github.com/epam/miew/issues/717

## Browser Globals

_index.html_

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Miew via Global</title>

  <link rel="stylesheet" href="https://unpkg.com/miew@0.13.0/dist/Miew.min.css">
  <script src="https://unpkg.com/@babel/polyfill@7/dist/polyfill.min.js"></script>
  <script src="https://unpkg.com/miew@0.13.0/dist/Miew.bundle.min.js"></script>
</head>
<body>
  <h1>Use Miew via browser globals</h1>
  <div class="miew-container" style="width:640px; height:480px"></div>

  <script>
    (function() {
      var viewer = new Miew({ load: '1CRN' });
      if (viewer.init()) {
        viewer.run();
      }
    })();
  </script>
</body>
</html>
```

## Require.js Module

_index.html_

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Miew via Require.js</title>

  <link rel="stylesheet" href="https://unpkg.com/miew@0.13.0/dist/Miew.min.css">
  <script src="https://unpkg.com/@babel/polyfill@7/dist/polyfill.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/require.js/2.3.4/require.min.js"></script>
</head>
<body>
  <h1>Use Miew via Require.js</h1>
  <div class="miew-container" style="width:640px; height:480px"></div>

  <script>
    require(['https://unpkg.com/miew@0.13.0/dist/Miew.bundle.min.js'], function(Miew) {
      var viewer = new Miew({ load: '1CRN' });
      if (viewer.init()) {
        viewer.run();
      }
    });
  </script>
</body>
</html>
```

## Node.js Limited Support

_index.js_

```js
var Miew = require('miew');
console.log(Miew.VERSION);
```

_package.json_

```json
{
  "dependencies": {
    "miew": "0.13.0"
  }
}
```

## Browserify

**Currently broken:** Browserify 17 cannot parse Three.js 0.184 and later, which Miew uses since
the Three.js 0.187 update, so this scheme does not work with current Miew builds
until [#717] is fixed. Use [Webpack] or the browser bundle instead.

_index.html_

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Miew via Browserify</title>

  <link rel="stylesheet" href="https://unpkg.com/miew@0.13.0/dist/Miew.min.css">
  <script src="https://unpkg.com/@babel/polyfill@7/dist/polyfill.min.js"></script>
  <script src="bundle.js"></script>
</head>
<body>
  <h1>Use Miew via Browserify</h1>
  <div class="miew-container" style="width:640px; height:480px"></div>
</body>
</html>
```

_index.js_

```js
var Miew = require('miew');

window.onload = function () {
  var viewer = new Miew({ load: '1CRN' });
  if (viewer.init()) {
    viewer.run();
  }
};
```

_package.json_

```json
{
  "dependencies": {
    "miew": "0.13.0"
  }
}
```

## Webpack

_index.html_

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Miew via Webpack</title>

  <script src="https://unpkg.com/@babel/polyfill@7/dist/polyfill.min.js"></script>
  <script src="dist/main.js"></script>
</head>
<body>
  <h1>Use Miew via Webpack</h1>
  <div class="miew-container" style="width:640px; height:480px"></div>
</body>
</html>
```

_index.js_

```js
import Miew from 'miew';
import './index.css';

window.onload = function () {
  var viewer = new Miew({ load: '1CRN' });
  if (viewer.init()) {
    viewer.run();
  }
};
```

_index.css_

```css
@import "miew";
```

_webpack.config.js_

```js
module.exports = {
  entry: './index.js',
  module: {
    rules: [{
      test: /\.css$/,
      use: ['style-loader', 'css-loader'],
    }],
  },
};
```

_package.json_

```json
{
  "dependencies": {
    "css-loader": "6.8.1",
    "miew": "0.13.0",
    "style-loader": "3.3.3",
    "webpack": "5.88.2",
    "webpack-cli": "5.1.4"
  }
}
```