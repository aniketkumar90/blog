import { useState } from 'react';

const TEAM_SIZES = [
  '1 - 10 Employees',
  '11 - 25 Employees',
  '26 - 100 Employees',
  '101 - 500 Employees',
  '501+ Employees',
];

export default function DemoRequestFields({ form, onChange, onSubmit, isSubmitting = false }) {
  const [offerApplied, setOfferApplied] = useState(true);

  return (
    <div className="demo-request-shell">
      {offerApplied && (
        <div className="demo-offer-banner">
          <span><strong>Special Offer Applied:</strong> 3 Months Free on any plan after your demo</span>
          <button type="button" onClick={() => setOfferApplied(false)}>Remove</button>
        </div>
      )}

      <form className="demo-lead-form-grid" onSubmit={onSubmit}>
        <label className="demo-form-field">
          <span>Full Name <b>*</b></span>
          <input type="text" name="name" autoComplete="name" placeholder="Enter your full name" value={form.name} onChange={onChange} required maxLength={100} />
        </label>

        <label className="demo-form-field">
          <span>Work Email <b>*</b></span>
          <input type="email" name="email" autoComplete="email" placeholder="Enter your work email" value={form.email} onChange={onChange} required maxLength={254} />
        </label>

        <label className="demo-form-field">
          <span>Phone Number</span>
          <input type="tel" name="phone" autoComplete="tel" placeholder="Enter your phone number" value={form.phone} onChange={onChange} maxLength={20} />
        </label>

        <label className="demo-form-field">
          <span>Company Name</span>
          <input type="text" name="companyName" autoComplete="organization" placeholder="Enter your company name" value={form.companyName} onChange={onChange} maxLength={120} />
        </label>

        <label className="demo-form-field demo-form-field-wide">
          <span>Team Size</span>
          <select name="teamSize" value={form.teamSize} onChange={onChange}>
            <option value="">Select your team size</option>
            {TEAM_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>

        <label className="demo-form-field demo-form-field-wide">
          <span>Tell us what you are looking for <b>*</b></span>
          <textarea
            name="requirements"
            placeholder="Tell us about your business needs..."
            value={form.requirements}
            onChange={onChange}
            required
            maxLength={2000}
            rows={3}
          />
        </label>

        <button className="demo-request-submit demo-form-field-wide" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending Request...' : 'Request Free Demo'} <span aria-hidden="true">→</span>
        </button>
      </form>
    </div>
  );
}
