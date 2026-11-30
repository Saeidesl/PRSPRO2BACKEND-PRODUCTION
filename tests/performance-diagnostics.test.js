'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

function loadDiagnostics(options = {}) {
  const context = {
    AppConfig: { PERFORMANCE_LOG_TO_CONSOLE: options.enabled === true, DATABASE: { SPREADSHEET_ID: '' } },
    Date,
    Object,
    String,
    Number,
    JSON,
    Error,
    console: { log: () => {}, error: () => {} }
  };
  if (options.spreadsheet || options.activeSpreadsheet === null) {
    context.SpreadsheetApp = {
      getActiveSpreadsheet: () => options.activeSpreadsheet === null ? null : options.spreadsheet,
      openById: () => options.spreadsheet
    };
  }
  if (options.repository) {
    context.GoogleSheetsRepository = {
      getSpreadsheet: () => options.repository
    };
  }
  const source = fs.readFileSync(path.join(__dirname, '..', 'PerformanceDiagnostics.js'), 'utf8');
  vm.runInNewContext(source + '\nthis.__diagnostics = PerformanceDiagnostics;', context);
  return context.__diagnostics;
}

test('aggregates repository operations, sheets and cache outcomes per endpoint', () => {
  const diagnostics = loadDiagnostics();
  diagnostics.beginRequest('/projects');
  diagnostics.record('getAll', '08_Projects', 8, { cacheHit: false });
  diagnostics.record('getAll', '08_Projects', 1, { cacheHit: true });
  diagnostics.record('findById', '13_Events', 2, { cacheHit: false });

  const summary = diagnostics.finishRequest(25);
  assert.equal(summary.endpoint, '/projects');
  assert.equal(summary.elapsedMs, 25);
  assert.equal(summary.repositoryOperationCount, 3);
  assert.equal(summary.repositoryElapsedMs, 11);
  assert.equal(summary.durationMsByType.getAll, 9);
  assert.equal(summary.durationMsBySheet['08_Projects'], 9);
  assert.equal(summary.cacheHitCount, 1);
  assert.equal(summary.cacheMissCount, 2);
  assert.equal(summary.operationsByType.getAll, 2);
  assert.equal(summary.operationsBySheet['08_Projects'], 2);
  assert.equal(summary.operationsBySheet['13_Events'], 1);
  assert.equal(diagnostics._active, null);
});

test('records endpoint failures without throwing away the timing summary', () => {
  const diagnostics = loadDiagnostics();
  diagnostics.beginRequest('/events');
  diagnostics.recordEndpointError(new Error('test-only'));
  const summary = diagnostics.finishRequest(12);
  assert.equal(summary.endpoint, '/events');
  assert.equal(summary.errors, 1);
  assert.equal(summary.elapsedMs, 12);
});

test('writes persistent endpoint summaries to a dedicated sheet when enabled', () => {
  const rows = [];
  const sheet = {
    getLastRow: () => rows.length,
    getRange: (row, column, rowCount, columnCount) => ({
      setValues: values => {
        values.forEach(value => rows.push(value));
      }
    }),
    setFrozenRows: () => {},
    appendRow: row => rows.push(row),
    deleteRows: () => {}
  };
  const spreadsheet = {
    getSheetByName: name => name === 'PMS_PerformanceDiagnostics' ? sheet : null,
    insertSheet: name => {
      assert.equal(name, 'PMS_PerformanceDiagnostics');
      return sheet;
    }
  };
  const diagnostics = loadDiagnostics({ enabled: true, spreadsheet });
  diagnostics.beginRequest('/projects');
  diagnostics.record('getAll', '08_Projects', 8, { cacheHit: false });
  const summary = diagnostics.finishRequest(23);

  assert.equal(summary.elapsedMs, 23);
  assert.equal(rows.length, 2);
  assert.equal(rows[0][0], 'Timestamp');
  assert.equal(rows[1][1], '/projects');
  assert.equal(rows[1][2], 23);
  assert.equal(rows[1][3], 1);
  assert.equal(rows[1][8], '{"getAll":1}');
});


test('uses the database repository spreadsheet when Apps Script has no active spreadsheet', () => {
  const rows = [];
  const sheet = {
    getLastRow: () => rows.length,
    getRange: () => ({ setValues: values => values.forEach(value => rows.push(value)) }),
    setFrozenRows: () => {},
    appendRow: row => rows.push(row),
    deleteRows: () => {}
  };
  const spreadsheet = {
    getSheetByName: name => name === 'PMS_PerformanceDiagnostics' ? sheet : null,
    insertSheet: name => {
      assert.equal(name, 'PMS_PerformanceDiagnostics');
      return sheet;
    }
  };
  const diagnostics = loadDiagnostics({
    enabled: true,
    activeSpreadsheet: null,
    repository: spreadsheet
  });
  diagnostics.beginRequest('/projects');
  diagnostics.record('getAll', '08_Projects', 8, { cacheHit: false });
  diagnostics.finishRequest(23);

  assert.equal(rows.length, 2);
  assert.equal(rows[1][1], '/projects');
});

test('disabled performance logging emits no console output or spreadsheet writes', () => {
  const diagnostics = loadDiagnostics();
  diagnostics.beginRequest('/procurement/needs');
  const summary = diagnostics.finishRequest(4);
  assert.equal(summary.type, 'PROCUREMENT_ENDPOINT_TIMING');
});


test('collects request-wide sheet summaries even before a procurement endpoint begins', () => {
  const diagnostics = loadDiagnostics();
  diagnostics.reset();
  diagnostics.record('getAll', '08_Projects', 7, { cacheHit: false });
  diagnostics.record('getAll', '08_Projects', 2, { cacheHit: true });
  const summary = diagnostics.getSummary();
  assert.equal(summary.length, 1);
  assert.equal(summary[0].operation, 'getAll');
  assert.equal(summary[0].sheet, '08_Projects');
  assert.equal(summary[0].count, 2);
  assert.equal(summary[0].totalMs, 9);
  assert.equal(summary[0].maxMs, 7);
});

test('reset clears request-wide and endpoint-scoped diagnostics', () => {
  const diagnostics = loadDiagnostics();
  diagnostics.record('findById', '13_Events', 4);
  diagnostics.beginRequest('/events');
  diagnostics.record('getAll', '13_Events', 3);
  diagnostics.reset();
  assert.equal(diagnostics.getSummary().length, 0);
  assert.equal(diagnostics._active, null);
});
