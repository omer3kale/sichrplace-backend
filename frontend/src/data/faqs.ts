export interface Faq {
  id: number;
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    id: 1,
    question: 'How do I list a new apartment?',
    answer: 'Go to your dashboard and click "Create Apartment Offer".',
  },
  {
    id: 2,
    question: 'How do I schedule a viewing?',
    answer: 'Approve a viewing request in your dashboard and follow the prompts.',
  },
  {
    id: 3,
    question: 'How do I generate a digital contract?',
    answer:
      'Use the "Viewing & Contract" card on your dashboard after a successful viewing.',
  },
  {
    id: 4,
    question: 'How do I contact support?',
    answer:
      'Email us at sichrplace@gmail.com or call +49 123 456789.',
  },
];
