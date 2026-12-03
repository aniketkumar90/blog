import { useState } from 'react';
import axios from 'axios';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  companyName: '',
  teamSize: '',
  crmFocus: '',
  requirements: '',
};

const TEAM_SIZES = ['1–10', '11–25', '26–100', '101–500', '501+'];

export default function CrmInquiryForm({ articleSlug }) {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    const requirements = [
      `CRM need: ${form.crmFocus}`,
      form.requirements.trim() ? `Business requirements: ${form.requirements.trim()}` : '',
    ].filter(Boolean).join('\n');

    try {
      await axios.post('/api/inquiries', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        companyName: form.companyName.trim(),
        teamSize: form.teamSize,
        requirements,
        source: `CRM Article: ${articleSlug || 'crm'}`,
      });
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Request send nahi ho saki. Please dobara try karein.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="crm-inquiry-card" aria-labelledby="crm-inquiry-title">
      {submitted ? (
        <div className="crm-inquiry-success" role="status">
          <h2 id="crm-inquiry-title">CRM request mil gayi</h2>
          <p>Thank you, {form.name}. Digital Business Desk team aapki CRM requirements ke baare mein jald contact karegi.</p>
          <button type="button" className="crm-inquiry-reset" onClick={() => { setForm(initialForm); setSubmitted(false); }}>
            Ek aur request bhejein
          </button>
        </div>
      ) : (
        <>
          <header className="crm-inquiry-header">
            <span className="crm-inquiry-kicker">CRM Consultation</span>
            <h2 id="crm-inquiry-title">Apne business ke liye sahi CRM dhoondhein</h2>
            <p>Team size aur sales needs share karein; hum aapko suitable CRM options evaluate karne mein help karenge.</p>
          </header>
          <form className="demo-lead-form-grid crm-inquiry-grid" onSubmit={handleSubmit}>
            <label className="demo-form-field">
              <span>Full name <b>*</b></span>
              <input name="name" value={form.name} onChange={handleChange} autoComplete="name" maxLength={100} required placeholder="Aapka naam" />
            </label>
            <label className="demo-form-field">
              <span>Work email <b>*</b></span>
              <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" maxLength={254} required placeholder="name@company.com" />
            </label>
            <label className="demo-form-field">
              <span>Phone number</span>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" maxLength={20} placeholder="Contact number" />
            </label>
            <label className="demo-form-field">
              <span>Company name</span>
              <input name="companyName" value={form.companyName} onChange={handleChange} autoComplete="organization" maxLength={120} placeholder="Business ka naam" />
            </label>
            <label className="demo-form-field">
              <span>Team size</span>
              <select name="teamSize" value={form.teamSize} onChange={handleChange}>
                <option value="">Select karein</option>
                {TEAM_SIZES.map((size) => <option key={size} value={size}>{size} people</option>)}
              </select>
            </label>
            <label className="demo-form-field">
              <span>CRM mein kis cheez ki zaroorat hai? <b>*</b></span>
              <select name="crmFocus" value={form.crmFocus} onChange={handleChange} required>
                <option value="">Select requirement</option>
                <option value="Trackolab CRM + HRMS">Trackolab CRM + HRMS</option>
                <option value="Lead capture and follow-ups">Lead capture and follow-ups</option>
                <option value="Sales pipeline and reporting">Sales pipeline and reporting</option>
                <option value="Field sales tracking">Field sales tracking</option>
                <option value="CRM integrations">CRM integrations</option>
                <option value="Need help comparing CRM options">Help comparing CRM options</option>
              </select>
            </label>
            <label className="demo-form-field demo-form-field-wide">
              <span>Aapki business requirement</span>
              <textarea name="requirements" value={form.requirements} onChange={handleChange} maxLength={1800} rows={3} placeholder="Leads, sales process ya integrations ke baare mein batayein (optional)" />
            </label>
            {error && <p className="crm-inquiry-error demo-form-field-wide" role="alert">{error}</p>}
            <button className="demo-request-submit demo-form-field-wide" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Request CRM consultation'} <span aria-hidden="true">→</span>
            </button>
          </form>
        </>
      )}
    </section>
  );
}
