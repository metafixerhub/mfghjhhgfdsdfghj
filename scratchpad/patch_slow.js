const fs = require('fs');
const edits = [
  {
    file: 'frontend/src/pages/Checkout.jsx',
    imp: "import { API, showToast } from '../lib/api';",
    impAdd: "import { API, showToast } from '../lib/api';\nimport ProgressButton from '../components/ProgressButton.jsx';",
    old: '<button type="submit" className="btn btn--gold btn--full btn--lg" disabled={processing}>{processing ? \'Creating order...\' : \'Proceed to Payment\'}</button>',
    new: '<ProgressButton type="submit" className="btn btn--gold btn--full btn--lg" loading={processing} loadingText="Creating order...">Proceed to Payment</ProgressButton>',
    var: 'processing',
  },
  {
    file: 'frontend/src/pages/WebsiteManagement.jsx',
    imp: "import { API, showToast } from '../lib/api';",
    impAdd: "import { API, showToast } from '../lib/api';\nimport ProgressButton from '../components/ProgressButton.jsx';",
    old: '<button type="submit" className="btn btn--gold btn--lg" disabled={saving}>{saving ? \'Saving...\' : \'Save Settings\'}</button>',
    new: '<ProgressButton type="submit" className="btn btn--gold btn--lg btn--full" loading={saving} loadingText="Saving...">Save Settings</ProgressButton>',
    var: 'saving',
  },
  {
    file: 'frontend/src/pages/AdminLogin.jsx',
    imp: "import { useAuth } from '../context/AuthContext';",
    impAdd: "import { useAuth } from '../context/AuthContext';\nimport ProgressButton from '../components/ProgressButton.jsx';",
    old: '<button type="submit" className="btn btn--gold btn--full btn--lg" disabled={loading}>{loading ? \'Signing in...\' : \'Sign In\'}</button>',
    new: '<ProgressButton type="submit" className="btn btn--gold btn--full btn--lg" loading={loading} loadingText="Signing in...">Sign In</ProgressButton>',
    var: 'loading',
  },
];
for (const e of edits) {
  let s = fs.readFileSync(e.file, 'utf8');
  if (!s.includes('ProgressButton')) {
    s = s.replace(e.imp, e.impAdd);
  }
  if (s.includes(e.old)) {
    s = s.split(e.old).join(e.new);
    console.log('patched', e.file);
  } else {
    console.log('NOT FOUND pattern in', e.file);
  }
  fs.writeFileSync(e.file, s);
}
