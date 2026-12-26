
import React from "react";
import "./TermConditions.css";

const sections = [
  { id: "about", title: "1. About HomGo" },
  { id: "booking", title: "2. Booking and Services" },
  { id: "inspection", title: "3. Inspection and Estimates" },
  { id: "responsibilities", title: "4. Customer Responsibilities" },
  { id: "painters", title: "5. Painters and Execution" },
  { id: "payments", title: "6. Pricing and Payments" },
  { id: "cancellation", title: "7. Cancellation" },
  { id: "quality", title: "8. Service Quality" },
  { id: "usage", title: "9. Website Usage" },
  { id: "privacy", title: "10. Privacy and Information" },
  { id: "contact", title: "11. Contact and Legal" },
];

function TermConditions() {
  return (
    <main className="terms-page">

      {/* HERO SECTION */}

      <section className="terms-hero">
        {/* <h1>
          Hom<span>Go</span>
        </h1> */}
      </section>

      {/* MAIN CONTENT */}

      <div className="terms-container">

        {/* LEFT NAVIGATION */}

        <aside className="terms-sidebar">
          <h3>On This Page</h3>

          <nav>
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* RIGHT CONTENT */}

        <article className="terms-content">

          <section id="about">
            <h2>1. About HomGo and Our Services</h2>

            <p>
              HomGo is a home painting and improvement service
              platform that helps customers enquire about and
              arrange painting and related home improvement services.
            </p>

            <p>Our services may include:</p>

            <ul>
              <li>Interior Painting and Exterior Painting</li>
              <li>Texture Painting and Waterproofing</li>
              <li>Wall Putty and Wood Coating</li>
              <li>Metal Painting and False Ceiling Painting</li>
              <li>Other related painting and home improvement services.</li>
            </ul>

            <p>
              Services may be carried out by painters directly
              employed by HomGo or independent painters engaged
              by HomGo, depending on the service arrangement.
              Service availability depends on location, site
              conditions and painter availability.
            </p>
          </section>

          <section id="booking">
            <h2>2. Booking and Service Process</h2>

            <p>
              Customers may submit service enquiries or booking
              requests through the HomGo website by providing
              their name, phone number, email address and
              property/service address.
            </p>

            <p>The general process may include:</p>

            <ul>
              <li>Submission of a service enquiry.</li>
              <li>Communication regarding service requirements.</li>
              <li>Property inspection, where necessary.</li>
              <li>Discussion of estimated pricing and service scope.</li>
              <li>Coordination with an appropriate painter.</li>
            </ul>

            <p>
              Submitting an enquiry does not guarantee service
              availability or booking confirmation. Work will
              begin after the scope, pricing and schedule have
              been mutually agreed upon.
            </p>
          </section>

          <section id="inspection">
            <h2>3. Inspection and Estimates</h2>

            <p>
              HomGo or the assigned painter may inspect the
              property to assess the approximate painting area,
              existing surface conditions, material requirements
              and work involved.
            </p>

            <p>
              Any preliminary estimate may change after inspection
              if actual site conditions, measurements or customer
              requirements differ. The final cost and scope of
              work should be agreed upon before commencement.
            </p>

            <p>
              Additional work requested after the initial agreement
              may involve additional charges and changes to the
              completion schedule.
            </p>
          </section>

          <section id="responsibilities">
            <h2>4. Customer Responsibilities and Site Conditions</h2>

            <p>
              Customers should provide accurate property information
              and disclose known issues that may affect painting work,
              including:
            </p>

            <ul>
              <li>Water leakage or seepage.</li>
              <li>Dampness and moisture.</li>
              <li>Cracks or damaged wall surfaces.</li>
              <li>Existing paint deterioration.</li>
              <li>Other known structural or surface-related issues.</li>
            </ul>

            <p>
              The quality and durability of painting work may depend
              on existing wall conditions, construction quality,
              moisture and other factors beyond the painting process.
            </p>

            <p>
              Plumbing, electrical, masonry and structural repair
              services are not included unless specifically agreed
              upon. Customers should ensure reasonable access to
              the work area and protect personal belongings where
              necessary.
            </p>
          </section>

          <section id="painters">
            <h2>5. Painters and Service Execution</h2>

            <p>
              HomGo may arrange services through directly employed
              painters or independently engaged painters.
            </p>

            <p>
              Depending on the agreed scope, painting work may
              include surface preparation, scraping, putty
              application, primer application, painting, finishing
              and post-work cleaning.
            </p>

            <p>
              The tools, materials and processes used may vary
              according to the service requirements and site
              conditions. Where independent painters are engaged,
              relevant service arrangements and responsibilities
              will be communicated to the customer.
            </p>
          </section>

          <section id="payments">
            <h2>6. Pricing and Payments</h2>

            <p>
              Currently, HomGo does not collect or process payments
              through its website.
            </p>

            <p>
              Customers may pay the assigned painter directly
              through cash or an agreed online payment method.
            </p>

            <p>
              Service charges, payment schedules and any applicable
              additional costs should be discussed and agreed upon
              before work begins. Customers are advised to obtain
              payment acknowledgement from the assigned painter.
            </p>

            <p>
              HomGo may introduce an online payment facility in
              the future. Any such facility will be subject to
              updated payment terms.
            </p>
          </section>

          <section id="cancellation">
            <h2>7. Booking Cancellation and Rescheduling</h2>

            <p>
              Customers wishing to cancel or reschedule a booking
              should inform HomGo as early as possible through
              its available communication channels.
            </p>

            <p>
              Where work has commenced, materials have been
              purchased or expenses have been incurred, the
              applicable charges should be discussed and mutually
              settled with the relevant parties.
            </p>

            <p>
              HomGo may also need to reschedule services due to
              painter availability, weather conditions, material
              shortages, site accessibility or circumstances
              beyond its reasonable control. Customers will be
              informed of significant changes.
            </p>
          </section>

          <section id="quality">
            <h2>8. Service Quality and Responsibility</h2>

            <p>
              HomGo aims to coordinate services in accordance
              with the agreed scope of work and customer requirements.
              Customers should inspect completed work and promptly
              communicate any concerns.
            </p>

            <p>
              Any applicable product warranty, workmanship warranty
              or service guarantee will be communicated separately.
              No specific warranty period should be assumed unless
              confirmed in writing.
            </p>

            <p>
              Nothing in these Terms and Conditions excludes
              rights or remedies available to customers under
              applicable consumer protection laws.
            </p>
          </section>

          <section id="usage">
            <h2>9. Website Usage and Restrictions</h2>

            <p>
              Customers agree to use the HomGo website only for
              lawful purposes and provide accurate information
              when submitting enquiries or bookings.
            </p>

            <p>Users must not:</p>

            <ul>
              <li>Submit false or fraudulent enquiries.</li>
              <li>Attempt unauthorised access to the website or systems.</li>
              <li>Upload malicious software or harmful content.</li>
              <li>Harass or threaten HomGo representatives or painters.</li>
              <li>Copy or misuse HomGo branding or website content.</li>
              <li>Interfere with the normal operation of the website.</li>
            </ul>

            <p>
              HomGo may restrict access where misuse or fraudulent
              activity is identified.
            </p>

            <h3>Intellectual Property</h3>

            <p>
              The HomGo name, logo, website design, graphics,
              text and other website materials belong to HomGo
              or their respective owners. Unauthorised copying,
              reproduction or commercial use is prohibited.
            </p>
          </section>

          <section id="privacy">
            <h2>10. Privacy and Personal Information</h2>

            <p>
              HomGo collects customer name, phone number, email
              address and property/service address for enquiries,
              bookings and service coordination.
            </p>

            <p>
              Necessary booking information may be shared with
              the painter assigned to fulfil the service request.
            </p>

            <p>
              For further information about how personal
              information is collected and used, please refer
              to our{" "}
              <a href="/privacy-policy">Privacy Policy</a>.
            </p>
          </section>

          <section id="contact">
            <h2>11. Contact Information and Governing Law</h2>

            <p>
              These Terms and Conditions are governed by the
              applicable laws of India.
            </p>

            <p>
              For booking-related questions, complaints or
              clarification regarding these terms, please
              contact HomGo:
            </p>

            <div className="terms-contact-card">
              <h3>HomGo Customer Support</h3>

              <p>
                <strong>Email:</strong>{" "}
                <a href="mailto:homgo.support@gmail.com">
                  homgo.support@gmail.com
                </a>
              </p>

              <p>
                <strong>Location:</strong> Bengaluru,
                Karnataka, India
              </p>
            </div>
          </section>

          {/* FINAL NOTE */}

          <div className="terms-final-note">
            <h3>Thank You for Choosing HomGo</h3>

            <p>
              We appreciate your trust and look forward to
              helping you improve your home.
            </p>
          </div>

        </article>
      </div>
    </main>
  );
}

export default TermConditions;
