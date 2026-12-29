#!/usr/bin/env node
'use strict';

const { translate } = require('./translate');

const text = require('fs').readFileSync(0, 'utf8').replace(/\n$/, '');
const direction = process.argv[2] || null;

const { result, warnings } = translate(text, direction);
process.stdout.write(result);
if (warnings && warnings.length) {
  process.stderr.write('警告: 未登録語が含まれています: ' + warnings.join(', ') + '\n');
}
