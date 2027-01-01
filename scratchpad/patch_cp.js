const fs = require('fs');
const p = 'frontend/src/pages/CreateProduct.jsx';
let s = fs.readFileSync(p, 'utf8');
s = s.replace("import { API, showToast } from '../lib/api';", "import { API, showToast } from '../lib/api';\nimport ProgressButton from '../components/ProgressButton.jsx';");
s = s.replace('<button type="submit" className="btn btn--gold btn--lg" disabled={saving}>{saving ? \'Saving...\' : \'Save Product\'}</button>', '<ProgressButton type="submit" className="btn btn--gold btn--lg btn--full" loading={saving} loadingText="Saving...">Save Product</ProgressButton>');
fs.writeFileSync(p, s);
console.log('applied');
