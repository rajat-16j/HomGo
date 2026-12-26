
import React from "react";
import "./PrivacyPolicy.css";

const sections = [
  { id: "purpose", title: "1. Purpose and Scope" },
  { id: "definitions", title: "2. Definitions" },
  { id: "collection", title: "3. Collection of Information" },
  { id: "usage", title: "4. Use of Personal Information" },
  { id: "sharing", title: "5. Disclosure and Sharing" },
  { id: "payments", title: "6. Payments and Financial Information" },
  { id: "rights", title: "7. Customer Rights and Consent" },
  { id: "security", title: "8. Security and Protection" },
  { id: "grievance", title: "9. Grievance Redressal" },
  { id: "changes", title: "10. Changes to This Policy" },
];

function PrivacyPolicy() {
  return (
    <main className="privacy-page">
      
{/* PRIVACY POLICY HERO */}
<section className="privacy-hero">
  <h1>
    {/* Hom<span>Go</span> */}
  </h1>
</section>


      <div className="privacy-container">
        <aside className="privacy-sidebar">
          <h3>On This Page</h3>
          <nav>
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <article className="privacy-content">
          <section id="purpose">
            <h2>1. Purpose and Scope</h2>
            <p>
              At HomGo, we respect the privacy of our customers and
              are committed to protecting their personal information.
            </p>
            <p>
              This Privacy Policy explains how HomGo collects, uses,
              stores, and shares personal information when customers
              visit our website, submit enquiries, or book painting
              and related home improvement services.
            </p>
            <p>
              This policy applies to customers and individuals who
              interact with the HomGo platform. By using our website
              or submitting your information through our forms, you
              acknowledge that you have read this Privacy Policy.
            </p>
          </section>

          <section id="definitions">
            <h2>2. Definitions</h2>
            <ul>
              <li>
                <strong>HomGo:</strong> Refers to the HomGo platform
                and brand providing painting and related home
                improvement services.
              </li>
              <li>
                <strong>Customer:</strong> An individual who visits
                the website, makes an enquiry, or books a service.
              </li>
              <li>
                <strong>Personal Information:</strong> Information
                that can identify or contact an individual, including
                name, phone number, email address, and service address.
              </li>
              <li>
                <strong>Painter:</strong> An individual engaged by
                HomGo, either as an employee or an independent painter,
                to provide services.
              </li>
              <li>
                <strong>Website:</strong> The official HomGo website
                and its associated online services.
              </li>
            </ul>
          </section>

          <section id="collection">
            <h2>3. Collection of Information</h2>
            <p>
              HomGo collects limited personal information necessary
              to respond to customer enquiries, manage service
              bookings, and coordinate painting services.
            </p>

            <h3>Information We Collect</h3>
            <ul>
              <li>
                <strong>Name:</strong> To identify customers and
                communicate about their service requests.
              </li>
              <li>
                <strong>Phone Number:</strong> To contact customers
                regarding enquiries, bookings, inspections, and updates.
              </li>
              <li>
                <strong>Email Address:</strong> To communicate booking
                confirmations, service-related information, and updates.
              </li>
              <li>
                <strong>Property/Service Address:</strong> To identify
                the location where the requested service is to be provided.
              </li>
            </ul>

            <h3>Information We Do Not Collect</h3>
            <p>Currently, HomGo does not collect:</p>
            <ul>
              <li>Customer account passwords.</li>
              <li>Property photographs or personal photographs.</li>
              <li>Payment card details or banking credentials through its website.</li>
            </ul>
            <p>
              HomGo collects only the information required for its
              current service operations. If these practices change,
              this Privacy Policy will be updated accordingly.
            </p>
          </section>

          <section id="usage">
            <h2>4. Use of Personal Information</h2>
            <p>
              HomGo uses collected information for legitimate
              service-related purposes, including:
            </p>
            <ul>
              <li>Processing and managing customer enquiries.</li>
              <li>Creating and coordinating service bookings.</li>
              <li>Contacting customers regarding requested services.</li>
              <li>Sharing necessary booking information with assigned painters.</li>
              <li>Coordinating property inspections and service visits.</li>
              <li>Providing booking updates and customer support.</li>
              <li>Improving the quality and delivery of HomGo services.</li>
              <li>Responding to complaints and resolving service-related issues.</li>
            </ul>
            <p>
              HomGo does not intend to use customer information for
              unrelated purposes without an appropriate basis or
              consent where required.
            </p>
          </section>

          <section id="sharing">
            <h2>5. Disclosure and Sharing of Personal Information</h2>
            <p>
              HomGo may share limited customer information when
              necessary to fulfil a service request.
            </p>

            <h3>Sharing Information with Assigned Painters</h3>
            <p>
              To provide the requested service, HomGo may share
              the following information with the painter assigned
              to a customer's booking:
            </p>
            <ul>
              <li>Customer name.</li>
              <li>Customer phone number.</li>
              <li>Property or service address.</li>
              <li>Other relevant booking details, where necessary.</li>
            </ul>
            <p>
              Painters may be independently engaged by HomGo or
              employed directly by HomGo. Customer information is
              shared for service fulfilment and coordination.
              Painters are expected to use this information only
              for assigned work and maintain its confidentiality.
            </p>

            <h3>Other Disclosures</h3>
            <p>
              HomGo may disclose personal information where required
              by applicable law, a valid legal process, or a lawful
              request from an authorised government or regulatory
              authority.
            </p>
            <p>
              HomGo does not intend to sell or rent customers'
              personal information to unrelated third parties.
            </p>
          </section>

          <section id="payments">
            <h2>6. Payments and Financial Information</h2>
            <p>
              Currently, HomGo does not collect or process payments
              through its website.
            </p>
            <p>
              Customers may make payments directly to the assigned
              painter through cash or an agreed online payment method.
            </p>
            <p>
              HomGo does not currently collect payment card
              information, UPI PINs, banking passwords, or other
              payment credentials through its website.
            </p>
            <p>
              HomGo may introduce an online payment gateway, such
              as Razorpay, in the future. If online payments are
              introduced, this Privacy Policy will be updated to
              explain the relevant payment processing and
              information-sharing practices.
            </p>
          </section>

          <section id="rights">
            <h2>7. Customer Rights and Consent</h2>
            <p>
              Subject to applicable laws, customers may contact
              HomGo to:
            </p>
            <ul>
              <li>Request information about personal information they have provided.</li>
              <li>Request correction of inaccurate or outdated information.</li>
              <li>
                Request deletion of their personal information,
                subject to applicable legal requirements and
                necessary service-related retention.
              </li>
              <li>Raise concerns regarding the use or sharing of their information.</li>
              <li>
                Withdraw consent where processing is based on consent,
                subject to applicable legal requirements.
              </li>
            </ul>
            <p>
              Requests can be submitted through our official privacy
              contact email:
            </p>
            <p>
              <a href="mailto:homgo.support@gmail.com">
                homgo.support@gmail.com
              </a>
            </p>
          </section>

          <section id="security">
            <h2>8. Security and Protection of Information</h2>
            <p>
              HomGo takes reasonable steps to protect customer
              information against unauthorised access, disclosure,
              alteration, misuse, or loss.
            </p>
            <p>
              Access to customer information should be limited to
              individuals who require it for legitimate
              service-related purposes.
            </p>
            <p>
              HomGo expects assigned painters and individuals
              handling customer information to maintain
              confidentiality and use the information only for
              the purpose for which it was shared.
            </p>
            <p>
              However, no online platform or electronic method of
              information storage or transmission can be guaranteed
              to be completely secure.
            </p>
          </section>

          <section id="grievance">
            <h2>9. Grievance Redressal</h2>
            <p>
              If you have questions, concerns, or complaints
              regarding this Privacy Policy or the handling of
              your personal information, you may contact HomGo
              using the details below.
            </p>

            <div className="privacy-contact-card">
              <h3>Privacy and Grievance Contact</h3>
              <p>
                <strong>Email:</strong>{" "}
                <a href="mailto:homgo.support@gmail.com">
                  homgo.support@gmail.com
                </a>
              </p>
              <p>
                <strong>Location:</strong> Bengaluru, Karnataka, India
              </p>
            </div>

            <p>
              HomGo will make reasonable efforts to review and
              address privacy-related complaints and requests
              within the time required under applicable laws.
            </p>
          </section>

          <section id="changes">
            <h2>10. Changes to This Privacy Policy</h2>
            <p>
              HomGo reserves the right to update or modify this
              Privacy Policy as its services, business operations,
              or applicable legal requirements change.
            </p>
            <p>
              Any revised version will be published on the HomGo
              website with an updated revision date.
            </p>
            <p>
              Customers are encouraged to review this page
              periodically to remain informed about how their
              personal information is handled.
            </p>
          </section>

          <div className="privacy-final-note">
            <h3>Your Privacy Matters to HomGo</h3>
            <p>
              For privacy-related questions or concerns, please
              contact us at{" "}
              <a href="mailto:homgo.support@gmail.com">
                homgo.support@gmail.com
              </a>.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}

export default PrivacyPolicy;
