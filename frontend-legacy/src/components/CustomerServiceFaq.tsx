import { useState } from 'react';
import { FAQS } from '../data/faqs';

export default function CustomerServiceFaq() {
  const [statusMsg, setStatusMsg] = useState('');

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg('Thank you! Your message has been sent.');
    (e.target as HTMLFormElement).reset();
  }

  return (
    <section className="customer-service-faq-section">
      <div className="customer-service-faq-container">
        <h2>
          <i className="fa fa-headset"></i> Customer Service, FAQ &amp; Viewing Service
        </h2>
        <div className="customer-service-faq-flex">
          {/* FAQ column */}
          <div>
            <h3>Frequently Asked Questions</h3>
            <ul>
              {FAQS.map((faq) => (
                <li key={faq.id}>
                  <strong>{faq.question}</strong>
                  <br />
                  {faq.answer}
                </li>
              ))}
            </ul>
          </div>

          {/* Viewing service + Contact form column */}
          <div>
            <h3>Viewing Service</h3>
            <p>
              Our customer managers can conduct viewings on your behalf, record apartment
              videos, and assist with digital contract generation.
              <br />
              To use this service, simply proceed with a viewing and select "Generate
              Contract" when ready.
            </p>

            <h3>Contact Customer Service</h3>
            <form id="customer-service-form" onSubmit={handleSubmit}>
              <input
                type="text"
                name="cs-name"
                placeholder="Your Name"
                required
              />
              <input
                type="email"
                name="cs-email"
                placeholder="Your Email"
                required
              />
              <textarea
                name="cs-message"
                rows={3}
                placeholder="Your Message"
                required
              ></textarea>
              <button type="submit">Send Message</button>
            </form>
            {statusMsg && (
              <div id="customer-service-status">{statusMsg}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
