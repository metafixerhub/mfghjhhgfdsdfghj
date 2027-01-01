import React from 'react';
import LegalPage from './LegalPage.jsx';

export default function FAQ() {
  const qa = [
    ['How do I download my purchased product?', 'After successful payment, go to Dashboard → My Purchases and click Download.'],
    ['Can I get a refund?', 'Yes, within 7 days if the product is defective or not as described. See Refund Policy.'],
    ['Do you accept UPI?', 'Yes, UPI, cards and net banking via our payment gateway.'],
    ['Is my payment secure?', 'Yes, payments are processed through a PCI-DSS compliant gateway.'],
  ];
  return (
    <LegalPage title="Frequently Asked Questions">
      {qa.map(([q, a], i) => (
        <div key={i} style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 6 }}>{q}</h3>
          <p>{a}</p>
        </div>
      ))}
    </LegalPage>
  );
}
