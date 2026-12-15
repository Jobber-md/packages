'use client';

import { createEmailComponents, defaultEmailTheme, element } from '@jobber-space/email-components';

const parts = createEmailComponents();

const { colors, fontFamily } = defaultEmailTheme;

const order = {
  customer: 'Ana Rusu',
  lines: [
    { name: 'Team plan, 5 places', amount: '€ 60.00' },
    { name: 'Extra storage, 50 GB', amount: '€ 8.00' },
  ],
  total: '€ 68.00',
};

/*
 * A part the kit doesn't have, the order's lines, made with `element`: a table, as mail clients
 * lay out reliably, with every style inline.
 */
function orderLines(lines: typeof order.lines, total: string) {
  const cell = {
    padding: '8px 0',
    'font-family': fontFamily,
    'font-size': '15px',
    color: colors.text,
  };
  const row = (name: string, amount: string, last: boolean) =>
    element('tr', {}, [
      element('td', { style: { ...cell, 'border-top': `1px solid ${colors.border}` } }, name),
      element(
        'td',
        {
          align: 'right',
          style: {
            ...cell,
            'border-top': `1px solid ${colors.border}`,
            'font-weight': last ? 700 : 400,
          },
        },
        amount,
      ),
    ]);

  return element(
    'table',
    { role: 'presentation', width: '100%', style: { 'border-collapse': 'collapse' } },
    [...lines.map((line) => row(line.name, line.amount, false)), row('Total', total, true)],
  );
}

export default function OwnPart() {
  const html = parts.layout({ lang: 'en', title: 'Your receipt' }, [
    parts.preheader('Thank you for your order.'),
    parts.card([
      parts.heading('Your receipt'),
      // The name is the customer's own text: it is escaped, so it never becomes markup.
      parts.text(['Thank you for your order, ', element('strong', {}, order.customer), '.']),
      orderLines(order.lines, order.total),
    ]),
    parts.footer('Example Shop, 1 Example Street, Chișinău.'),
  ]);

  return (
    <iframe
      title="Receipt letter"
      srcDoc={html}
      sandbox="allow-popups"
      className="h-110 w-full max-w-170 rounded-lg border border-neutral"
    />
  );
}
