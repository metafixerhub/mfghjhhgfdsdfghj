import React from 'react';
import LegalPage from './LegalPage.jsx';

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>We collect only the information needed to process orders and provide support: name, email, and order details.</p>
      <p>We never sell your personal data. Payment details are handled by our PCI-compliant payment provider.</p>
      <p>You may request deletion of your account data at any time by emailing support@mythought.app.</p>
    </LegalPage>
  );
}
