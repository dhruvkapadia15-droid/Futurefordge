import { useState } from "react";

export default function Contact() {
  // Contact details provided by the user — shown only on this page.
  const contact = {
    name: "Dhruv Kapadia",
    email: "dhruvkapadia15@gmail.com",
    note: "Please contact via email only.",
  };

  const subject = encodeURIComponent("FutureForge inquiry");
  const body = encodeURIComponent(
    `Hi Dhruv,

I’d like to ask about:
[please describe your question]

Thanks,
[Your name]`
  );

  const mailto = `mailto:${contact.email}?subject=${subject}&body=${body}`;
  // Gmail web compose URL (opens Gmail compose in a new tab if user is signed in)
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    contact.email
  )}&su=${subject}&body=${body}`;

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="contact-grid">
          <div className="contact-info">
            <span className="section-tag">Contact</span>
            <h2>Get in touch with {contact.name}</h2>
            <p>{contact.note}</p>

            <div className="contact-details">
              <p>
                <strong>Name:</strong> {contact.name}
              </p>
              <p>
                <strong>Email:</strong>{' '}
                <a href={gmailUrl} target="_blank" rel="noopener noreferrer">
                  {contact.email} (Open in Gmail)
                </a>
              </p>
            </div>
          </div>

          <div className="contact-card">
            <h3>Contact via Email</h3>
            <p>
              Please send any inquiries directly to{' '}
              <a href={gmailUrl} target="_blank" rel="noopener noreferrer">
                {contact.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
