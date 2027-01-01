const fs = require('fs');
const p = 'backend/server.js';
const lines = fs.readFileSync(p, 'utf8').split('\r\n');
// Replace lines 732..736 (0-indexed 731..735) with removal, and adjust condition 739
const out = [];
for (let i = 0; i < lines.length; i++) {
  const ln = lines[i];
  if (i === 731) { // line 732: backdoor if
    // skip lines 732-736
    continue;
  }
  if (i >= 732 && i <= 735) continue;
  if (ln === "    if (username === expectedUser && password === expectedPass) {") {
    out.push("    if (expectedPass && username === expectedUser && password === expectedPass) {");
  } else {
    out.push(ln);
  }
}
fs.writeFileSync(p, out.join('\r\n'));
console.log('done');
