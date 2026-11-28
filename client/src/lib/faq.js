/** FAQ — only questions whose answers are known facts or owner-filled settings. */
export function buildFaq(s) {
  const items = [
    {
      q: 'How do custom orders work?',
      a: 'Pick a design from our range or build your own in the sofa planner. Send it to us on WhatsApp or ask for a call back. We confirm the size, fabric and final price with you, then build it in our own factory in Bengaluru.',
    },
    {
      q: 'How long does it take?',
      a: `${s.leadTimeLine || 'Usually ready in about 10–15 days.'} We confirm the timeline for your piece when you order.`,
    },
    {
      q: 'Do you deliver?',
      a: [s.deliveryLine || 'Delivery across Bengaluru. Charge quoted for your area.', s.priorityRadius].filter(Boolean).join(' '),
    },
    {
      q: 'Can I see and feel the fabrics?',
      a: 'Yes. Visit one of our two showrooms near Marathahalli to sit on our sofas and see fabrics and finishes in person.',
    },
    {
      q: 'Can I pay or order online?',
      a: 'No. This website is for enquiries only. There is no online payment. Send us your enquiry and our team will talk to you directly about your order.',
    },
  ];
  if (s.warranty) items.push({ q: 'Is there a warranty?', a: s.warranty });
  return items;
}
