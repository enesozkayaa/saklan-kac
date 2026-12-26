// insan.js'i parçalarından (parca-js/*.js) birleştirir:  node araclar/insan/derle.js
const fs = require('fs'), path = require('path'), d = path.join(__dirname, 'parca-js'), s = fs.readdirSync(d).sort().map(f => fs.readFileSync(path.join(d, f), 'utf8').replace(/\s+$/, '\n')).join('');
fs.writeFileSync(path.join(__dirname, '..', '..', 'insan.js'), s); new Function(s); console.log('insan.js', (s.length / 1024).toFixed(0) + ' KB');
