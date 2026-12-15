'use client';

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@jobber-space/components/accordion';

const questions = [
  {
    value: 'cancel',
    question: 'Can I cancel at any time?',
    answer: 'Yes. Your plan stays active until the end of the month you paid for.',
  },
  {
    value: 'places',
    question: 'How do I add more places?',
    answer: 'In Billing, choose a larger plan; the difference is charged for the days left.',
  },
  {
    value: 'invoice',
    question: 'Where do I find my invoices?',
    answer: 'Each invoice is emailed to the account’s owner and kept in Billing.',
  },
];

export default function Faq() {
  return (
    <section aria-labelledby="faq-title" className="flex w-full max-w-md flex-col gap-2">
      <h2 id="faq-title" className="text-heading-3 text-neutral">
        Questions about billing
      </h2>
      {/* Each trigger stands in an h3, under the section's h2. */}
      <Accordion>
        {questions.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionPanel>{item.answer}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
