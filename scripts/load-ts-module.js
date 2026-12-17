const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');

const PROJECT_ROOT = path.join(__dirname, '..');

function resolveTsModule(request, parentFile) {
  if (request.startsWith('@/')) {
    return path.join(PROJECT_ROOT, request.slice(2));
  }
  if (request.startsWith('.')) {
    return path.resolve(path.dirname(parentFile), request);
  }
  return null;
}

function loadTsModule(
  entryPath,
  cache = new Map(),
  moduleMocks = {},
  contextGlobals = {},
  entrySource
) {
  const resolvedEntry = /\.tsx?$/.test(entryPath) ? entryPath : `${entryPath}.ts`;
  if (cache.has(resolvedEntry)) return cache.get(resolvedEntry).exports;

  const source = entrySource ?? fs.readFileSync(resolvedEntry, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      // Automatic runtime, as the app's Babel/Metro build compiles JSX.
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: resolvedEntry,
  }).outputText;

  const module = { exports: {} };
  cache.set(resolvedEntry, module);

  const localRequire = (request) => {
    if (Object.prototype.hasOwnProperty.call(moduleMocks, request)) {
      return moduleMocks[request];
    }
    const tsModulePath = resolveTsModule(request, resolvedEntry);
    if (tsModulePath) {
      const candidates = /\.tsx?$/.test(tsModulePath)
        ? [tsModulePath]
        : [`${tsModulePath}.ts`, `${tsModulePath}.tsx`];
      const existing = candidates.find((candidate) => fs.existsSync(candidate));
      if (existing) {
        return loadTsModule(existing, cache, moduleMocks, contextGlobals);
      }
    }
    return require(request);
  };

  const script = new vm.Script(output, { filename: resolvedEntry });
  const context = vm.createContext({
    console,
    // Standard host globals a React Native module may legitimately reference.
    // Without these the sandbox is less faithful than the runtime it stands in
    // for, and modules fail on `setTimeout is not defined` rather than on
    // anything the test is actually asserting.
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    __DEV__: false,
    ...contextGlobals,
    require: localRequire,
    module,
    exports: module.exports,
    __dirname: path.dirname(resolvedEntry),
    __filename: resolvedEntry,
  });
  script.runInContext(context);

  return module.exports;
}

module.exports = { loadTsModule };
