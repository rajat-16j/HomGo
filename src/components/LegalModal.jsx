
import { useEffect, useRef } from "react";
import "./LegalModal.css";

const legalDocuments = {
  privacy: {
    label: "PRIVACY",
    title: "Privacy Policy",
    subtitle:
      "How HomGo collects, uses and handles information connected with your account and services.",
    intro:
      "HomGo respects your privacy. This Privacy Policy explains what personal information may be collected when you register, log in or use HomGo, why it is used and when it may be shared.",
    sections: [
      {
        heading: "1. Purpose and Scope",
        paragraphs: [
          "This policy applies to customers who create an account, access the HomGo website or use HomGo's services. It describes the handling of personal information provided through these activities.",
          "Please read this policy together with HomGo's Terms & Conditions.",
        ],
      },
      {
        heading: "2. Information We Collect",
        paragraphs: [
          "When you register, HomGo collects information such as your full name, mobile number, email address and password.",
          "When you request a service, HomGo may collect your property or service address and information needed to manage your booking.",
          "HomGo does not currently require customers to upload property photographs as part of the registration process.",
        ],
      },
      {
        heading: "3. How We Use Your Information",
        paragraphs: [
          "Information may be used to create and manage your account, authenticate login requests, communicate with you, process service requests, coordinate inspections and bookings, and respond to customer support enquiries.",
          "Information may also be used where reasonably necessary to maintain the operation and security of the platform or to comply with applicable legal obligations.",
        ],
      },
      {
        heading: "4. Password and Account Information",
        paragraphs: [
          "Your password is submitted to HomGo's backend when you register or log in so that your account can be authenticated.",
          "You should keep your password confidential, avoid reusing passwords from other services and notify HomGo if you suspect unauthorised access to your account.",
          "HomGo should protect passwords using appropriate security practices, including secure password hashing. Do not share your password or verification codes with anyone.",
        ],
      },
      {
        heading: "5. Sharing of Information",
        paragraphs: [
          "Where necessary to fulfil a service booking, the painter assigned to your request may receive relevant details, including your name, phone number and service address.",
          "Information may also be disclosed where required by applicable law or a lawful request from an authorised authority.",
        ],
      },
      {
        heading: "6. Payments",
        paragraphs: [
          "At present, payments for HomGo services are arranged directly between the customer and the assigned painter. Customers may pay using cash or another payment method agreed with the painter.",
          "HomGo's website does not currently collect online service payments through a payment gateway. If online payment facilities are introduced, this policy will be updated as appropriate.",
        ],
      },
      {
        heading: "7. Data Retention and Your Requests",
        paragraphs: [
          "HomGo may retain account and service information for as long as reasonably necessary for account administration, service coordination, dispute handling and applicable legal requirements.",
          "You may contact HomGo to request access to, correction of or deletion of your personal information, subject to applicable law and any information HomGo is required or permitted to retain.",
        ],
      },
      {
        heading: "8. Policy Changes",
        paragraphs: [
          "HomGo may update this Privacy Policy when its services, practices or legal requirements change. The revised policy will be published on the platform.",
        ],
      },
      {
        heading: "9. Contact and Privacy Enquiries",
        paragraphs: [
          "For questions, concerns or requests relating to personal information, contact HomGo at homgo.support@gmail.com.",
          "HomGo operates from Bengaluru, Karnataka, India.",
        ],
      },
    ],
  },

  terms: {
    label: "TERMS OF USE",
    title: "Terms & Conditions",
    subtitle:
      "The conditions that apply when you create, access or use a HomGo customer account.",
    intro:
      "These terms govern your use of HomGo's account registration and login facilities. By creating or accessing an account, you agree to comply with these terms and the applicable HomGo policies.",
    sections: [
      {
        heading: "1. Account Registration",
        paragraphs: [
          "You must provide accurate, complete and current information when creating an account, including your name, mobile number and email address.",
          "You are responsible for keeping your account information accurate and updating it when it changes.",
        ],
      },
      {
        heading: "2. Account Credentials",
        paragraphs: [
          "You are responsible for maintaining the confidentiality of your password and any verification codes associated with your account.",
          "You must not knowingly share your login credentials with another person. Notify HomGo if you believe your account has been accessed without your permission.",
        ],
      },
      {
        heading: "3. Personal Use of Account",
        paragraphs: [
          "Your account must be used by you and must not be created using another person's identity or false information.",
          "You must not access, attempt to access or use another person's account without proper authorisation.",
        ],
      },
      {
        heading: "4. Acceptable Use",
        paragraphs: [
          "You must not use HomGo to submit false information, make fraudulent bookings, interfere with the platform, attempt unauthorised access or engage in unlawful activity.",
          "You must not use the website in a way that disrupts its availability or affects other users.",
        ],
      },
      {
        heading: "5. Account Restriction or Suspension",
        paragraphs: [
          "HomGo may investigate suspected misuse and may restrict, suspend or terminate account access where there is a reasonable basis to believe that an account has been used fraudulently, unlawfully or in violation of these terms.",
          "Where appropriate and permitted by law, HomGo may contact the account holder regarding such action.",
        ],
      },
      {
        heading: "6. Use of HomGo Services",
        paragraphs: [
          "Creating an account does not by itself confirm a service booking, inspection appointment, quotation or service availability.",
          "Service requests are subject to confirmation, availability, inspection requirements and the applicable service terms.",
        ],
      },
      {
        heading: "7. Privacy",
        paragraphs: [
          "Personal information submitted through HomGo is handled in accordance with the HomGo Privacy Policy. Please review that policy to understand how your information may be collected, used and shared.",
        ],
      },
      {
        heading: "8. Changes to These Terms",
        paragraphs: [
          "HomGo may revise these terms when necessary. Updated terms will be published on the platform. Your continued use of the platform after the updated terms take effect will be subject to the revised terms, as permitted by applicable law.",
        ],
      },
      {
        heading: "9. Contact",
        paragraphs: [
          "For questions about these Terms & Conditions, contact homgo.support@gmail.com.",
          "HomGo operates from Bengaluru, Karnataka, India.",
        ],
      },
    ],
  },
};

function LegalModal({ type, onClose }) {
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const previousFocusRef = useRef(null);

  const documentData = legalDocuments[type];

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !documentData) return;

    previousFocusRef.current = window.document.activeElement;

    if (!dialog.open) {
      dialog.showModal();
    }

    titleRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
      previousFocusRef.current?.focus?.();
    };
  }, [type, documentData]);

  if (!documentData) return null;

  const handlePrint = () => {
    const paper = dialogRef.current?.querySelector(
      ".homgo-legal-paper"
    );

    if (!paper) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to download the PDF.");
      return;
    }

    const documentHTML = paper.innerHTML;

    printWindow.document.open();
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>HomGo - ${documentData.title}</title>

          <style>
            /* PDF page size and physical margins */
            @page {
              size: A4;
              margin: 1in;
            }

            * {
              box-sizing: border-box;
            }

            html, body {
              margin: 0;
              padding: 0;
              width: 100%;
              background: #ffffff;
              color: #4b5563;
              font-family: Arial, Helvetica, sans-serif;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            body {
              font-size: 10pt;
              line-height: 1.7;
            }

            .print-document {
              width: 100%;
              max-width: 100%;
              margin: 0;
              padding: 0;
              background: #fff;
            }

            .homgo-legal-paper {
              width: 100%;
              max-width: 100%;
              margin: 0;
              padding: 0;
            }

            .homgo-legal-document-top {
              display: flex;
              align-items: center;
              gap: 14px;
              margin-bottom: 22px;
            }

            .homgo-legal-document-label {
              color: #2869bd;
              font-size: 9pt;
              font-weight: 700;
              letter-spacing: 2px;
            }

            .homgo-legal-document-rule {
              height: 1px;
              flex: 1;
              background: #dfe6ef;
            }

            .homgo-legal-document-title {
              margin-bottom: 22px;
            }

            .homgo-legal-document-title h1 {
              margin: 0 0 8px;
              color: #172b4d;
              font-size: 25pt;
              line-height: 1.25;
            }

            .homgo-legal-document-title p {
              margin: 0;
              color: #64748b;
              font-size: 10pt;
              line-height: 1.6;
            }

            .homgo-legal-introduction {
              margin: 0 0 24px;
              padding: 13px 15px;
              border-left: 3px solid #3479d4;
              background: #f4f7fb;
              break-inside: avoid;
            }

            .homgo-legal-introduction p {
              margin: 0;
              color: #46566d;
              font-size: 9.5pt;
              line-height: 1.7;
            }

            .homgo-legal-section {
              display: grid;
              grid-template-columns: 25px minmax(0, 1fr);
              gap: 9px;
              margin: 0 0 17px;
              padding: 0 0 13px;
              border-bottom: 1px solid #e9edf2;
              break-inside: auto;
            }

            .homgo-legal-section-number {
              color: #8ca4c3;
              font-size: 9pt;
              font-weight: 700;
            }

            .homgo-legal-section-content h3 {
              margin: 0 0 7px;
              color: #253750;
              font-size: 12pt;
              line-height: 1.4;
            }

            .homgo-legal-section-content p {
              margin: 0 0 8px;
              color: #4b5563;
              font-size: 9.5pt;
              line-height: 1.7;
              orphans: 3;
              widows: 3;
            }

            .homgo-legal-section-content p:last-child {
              margin-bottom: 0;
            }

            .homgo-legal-contact {
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 20px;
              margin-top: 22px;
              padding: 15px;
              border: 1px solid #dfe6ef;
              border-radius: 6px;
              background: #fbfcfe;
              break-inside: avoid;
            }

            .homgo-legal-contact-label {
              color: #8390a3;
              font-size: 8pt;
              font-weight: 700;
              letter-spacing: 1px;
            }

            .homgo-legal-contact h3 {
              margin: 5px 0;
              color: #253750;
              font-size: 11pt;
            }

            .homgo-legal-contact a {
              color: #2869bd;
              font-size: 9.5pt;
              text-decoration: none;
            }

            .homgo-legal-contact-brand {
              text-align: right;
            }

            .homgo-legal-contact-brand > span {
              color: #172b4d;
              font-size: 18pt;
              font-weight: 700;
            }

            .homgo-legal-contact-brand > span span {
              color: #2874df;
            }

            .homgo-legal-contact-brand small {
              display: block;
              color: #8994a4;
              font-size: 8pt;
            }

            .homgo-legal-paper-footer {
              display: flex;
              justify-content: space-between;
              gap: 12px;
              margin-top: 20px;
              padding-top: 10px;
              border-top: 1px solid #e8edf3;
              color: #929dad;
              font-size: 8pt;
            }

            a {
              overflow-wrap: anywhere;
            }

            /* Screen preview: show a centered page with visible spacing */
            @media screen {
              body {
                min-height: 100vh;
                padding: 30px;
                background: #e9edf2;
              }

              .print-document {
                width: 8.27in;
                min-height: 11.69in;
                margin: 0 auto;
                padding: 1in;
                background: #fff;
                box-shadow: 0 2px 18px rgba(0,0,0,.13);
              }
            }

            /* Printing: rely on @page for the one-inch margins */
            @media print {
              html, body {
                width: auto;
                margin: 0;
                padding: 0;
                background: #fff;
              }

              .print-document {
                width: 100%;
                min-height: 0;
                margin: 0;
                padding: 0;
                box-shadow: none;
              }
            }
          </style>
        </head>

        <body>
          <main class="print-document">
            <article class="homgo-legal-paper">
              ${documentHTML}
            </article>
          </main>

          <script>
            window.onload = function () {
              setTimeout(function () {
                window.focus();
                window.print();
              }, 500);
            };

            window.onafterprint = function () {
              window.close();
            };
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="homgo-legal-dialog"
      aria-labelledby="homgo-legal-title"
      onCancel={onClose}
      onClick={handleBackdropClick}
    >
      <div className="homgo-legal-window">
        <header className="homgo-legal-header">
          <div className="homgo-legal-brand">
            <div className="homgo-legal-logo">
              Hom<span>Go</span>
            </div>

            <div className="homgo-legal-header-divider" />

            <div className="homgo-legal-heading">
              <span className="homgo-legal-eyebrow">
                LEGAL INFORMATION
              </span>

              <h2 id="homgo-legal-title" ref={titleRef} tabIndex="-1">
                {documentData.title}
              </h2>
            </div>
          </div>

          <div className="homgo-legal-header-actions">
            <button
              type="button"
              className="homgo-legal-print"
              onClick={handlePrint}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3v12" />
                <path d="m7 10 5 5 5-5" />
                <path d="M5 17v3h14v-3" />
              </svg>
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              className="homgo-legal-close"
              onClick={onClose}
              aria-label="Close document"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>

        <div className="homgo-legal-scroll">
          <article className="homgo-legal-paper">
            <div className="homgo-legal-document-top">
              <span className="homgo-legal-document-label">
                {documentData.label}
              </span>
              <div className="homgo-legal-document-rule" />
            </div>

            <div className="homgo-legal-document-title">
              <h1>{documentData.title}</h1>
              <p>{documentData.subtitle}</p>
            </div>

            <div className="homgo-legal-introduction">
              <p>{documentData.intro}</p>
            </div>

            <div className="homgo-legal-sections">
              {documentData.sections.map((section, index) => (
                <section className="homgo-legal-section" key={section.heading}>
                  <div className="homgo-legal-section-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="homgo-legal-section-content">
                    <h3>{section.heading}</h3>

                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="homgo-legal-contact">
              <div>
                <span className="homgo-legal-contact-label">
                  QUESTIONS ABOUT THIS DOCUMENT?
                </span>
                <h3>Contact HomGo Support</h3>
                <a href="mailto:homgo.support@gmail.com">
                  homgo.support@gmail.com
                </a>
              </div>

              <div className="homgo-legal-contact-brand">
                <span>
                  Hom<span>Go</span>
                </span>
                <small>Bengaluru, Karnataka, India</small>
              </div>
            </div>

            <div className="homgo-legal-paper-footer">
              <span>HomGo · {documentData.title}</span>
              <span>For customer account use</span>
            </div>
          </article>
        </div>

        <footer className="homgo-legal-footer">
          <span>
            Please read this document carefully before continuing.
          </span>

          <button
            type="button"
            onClick={onClose}
            className="homgo-legal-done"
          >
            Close document
          </button>
        </footer>
      </div>
    </dialog>
  );
}

export default LegalModal;
