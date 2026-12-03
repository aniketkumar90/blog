import { useState } from 'react';
import axios from 'axios';
import DemoRequestFields from './DemoRequestFields';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  companyName: '',
  teamSize: '',
  requirements: '',
};

export default function DemoRequestSection() {
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post('/api/inquiries', {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        companyName: form.companyName.trim(),
        requirements: form.requirements.trim(),
        source: 'Home Page Free Demo Request',
      });
      setSubmitted(true);
    } catch (error) {
      alert(error.response?.data?.message || 'Could not send your demo request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="container" aria-labelledby="demo-request-title" style={{ padding: '0 20px 56px', boxSizing: 'border-box' }}>
      <div className="demo-full-form-card">
        <header className="demo-full-form-header">
          <h2 id="demo-request-title">Request a Free Demo</h2>
          <p>A smarter setup for your business</p>
        </header>
        <div className="demo-full-form-body">
          {submitted ? (
            <div className="demo-form-success" role="status">
              <h3>Demo Request Sent!</h3>
              <p>Thank you, {form.name}. Our team will contact you shortly.</p>
              <button type="button" onClick={() => { setForm(emptyForm); setSubmitted(false); }}>
                Send Another Request
              </button>
            </div>
          ) : (
            <DemoRequestFields form={form} onChange={handleChange} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          )}
        </div>
      </div>
    </section>
  );
}
