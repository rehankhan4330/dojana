import { useSettings } from '../context/SettingsContext.jsx';
import { Seo } from '../components/ui/Seo.jsx';

function LegalPage({ title, path, description, children }) {
  return (
    <>
      <Seo title={title} description={description} path={path} />
      <article className="wrap max-w-3xl pb-16 pt-8">
        <h1 className="display h-page">{title}</h1>
        <div className="mt-8 grid gap-6 text-lg leading-relaxed text-ink [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:tracking-tight [&_li]:ml-5 [&_li]:list-disc [&_p]:text-muted [&_ul]:grid [&_ul]:gap-1 [&_ul]:text-muted">
          {children}
        </div>
      </article>
    </>
  );
}

export function Privacy() {
  const s = useSettings();
  const brand = s.legalName || s.brandName || 'Dojana Studio';
  return (
    <LegalPage title="Privacy" path="/privacy" description="What information this enquiry website collects and how it is used.">
      <p>
        This website belongs to {brand}. It is an enquiry website: you can browse our range, plan a sofa and send us a message. There is no online shop and no
        online payment.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Your name and mobile number (required to send an enquiry).</li>
        <li>Your email address and message, if you choose to add them.</li>
        <li>The details of your enquiry, such as the product, fabric or sofa configuration you chose.</li>
        <li>
          How you reached our site: advertising parameters (such as utm source, campaign, fbclid or gclid), the referring page and the page you first landed
          on.
        </li>
        <li>Basic technical data: your browser type and a one-way hashed form of your IP address, used only to prevent spam.</li>
      </ul>
      <h2>How we use it</h2>
      <p>We use your details only to respond to your enquiry: to call you, message you on WhatsApp or email you about it. We do not sell your data.</p>
      <h2>Cookies and measurement</h2>
      <p>
        If you click Accept on our cookie notice, we may use advertising and analytics tools (such as Meta Pixel or Google Analytics) to understand which ads
        and pages are useful. If you click Decline, these tools are not loaded. The site works the same either way.
      </p>
      <h2>WhatsApp</h2>
      <p>If you choose &ldquo;Send on WhatsApp&rdquo;, your message is sent through WhatsApp and is also covered by WhatsApp&apos;s own privacy policy.</p>
      <h2>Keeping and deleting your data</h2>
      <p>We keep enquiry details only as long as needed to follow up with you. You can ask us to delete your details at any time.</p>
      {s.email && (
        <>
          <h2>Contact</h2>
          <p>
            For any privacy question or deletion request, write to <a className="font-semibold text-cobalt underline" href={`mailto:${s.email}`}>{s.email}</a>.
          </p>
        </>
      )}
    </LegalPage>
  );
}

export function Terms() {
  const s = useSettings();
  const brand = s.legalName || s.brandName || 'Dojana Studio';
  return (
    <LegalPage title="Terms" path="/terms" description="Terms of use for this enquiry website.">
      <p>These terms apply to your use of the {brand} website.</p>
      <h2>Enquiries only</h2>
      <p>
        This website is for information and enquiries. Nothing on it is an order or a binding offer. No payment is taken online. Any order is agreed directly
        between you and our team.
      </p>
      <h2>Prices and estimates</h2>
      <p>
        Prices shown are set by us and may change. Estimates from the sofa planner are indicative only; the final price depends on the exact size, materials and
        finish and is confirmed by our team before you order.
      </p>
      <h2>Images and colours</h2>
      <p>3D views and illustrations are for guidance. Real fabrics, wood and colours can look different on screen. Please see samples at our showroom.</p>
      <h2>Delivery and timelines</h2>
      <p>
        {s.deliveryLine} {s.leadTimeLine} Timelines are estimates and are confirmed for each order.
      </p>
      <h2>Your information</h2>
      <p>Please read our Privacy page to see how we handle the details you send us.</p>
      {s.email && (
        <>
          <h2>Contact</h2>
          <p>
            Questions about these terms: <a className="font-semibold text-cobalt underline" href={`mailto:${s.email}`}>{s.email}</a>.
          </p>
        </>
      )}
    </LegalPage>
  );
}
