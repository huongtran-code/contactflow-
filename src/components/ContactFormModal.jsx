// src/components/ContactFormModal.jsx — JavaScript / Create & Edit Contact Modal / React
import { useEffect, useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { validateContactForm } from '../utils/validation';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  message: '',
};

export default function ContactFormModal({
  isOpen,
  modeLabel,
  editingContact,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}) {
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingContact) {
      setFormValues({
        fullName: editingContact.fullName || '',
        email: editingContact.email || '',
        phone: editingContact.phone || '',
        message: editingContact.message || '',
      });
    } else {
      setFormValues(EMPTY_FORM);
    }
    setFieldErrors({});
    setTouched({});
  }, [isOpen, editingContact]);

  if (!isOpen) return null;

  const isEdit = Boolean(editingContact);

  function handleChange(field, value) {
    const nextValues = { ...formValues, [field]: value };
    setFormValues(nextValues);
    if (touched[field]) {
      const { errors } = validateContactForm(nextValues);
      setFieldErrors((prev) => ({ ...prev, [field]: errors[field] }));
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const { errors } = validateContactForm(formValues);
    setFieldErrors((prev) => ({ ...prev, [field]: errors[field] }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const { isValid, errors, sanitizedPayload } = validateContactForm(formValues);
    setTouched({ fullName: true, email: true, phone: true, message: true });
    setFieldErrors(errors);

    if (!isValid) return;
    onSubmit(sanitizedPayload);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[1px]"
        onClick={isSubmitting ? undefined : onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              {isEdit ? `Edit Contact #${editingContact.id}` : 'Add New Contact'}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Target source: <span className="font-medium text-[#0F172A]">{modeLabel}</span> — fields adhere strictly to API JSON contract.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {submitError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#DC2626]/25 bg-[#DC2626]/5 p-3 text-xs text-[#DC2626]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div>
            <label htmlFor="contact-fullName" className="block text-xs font-medium text-[#0F172A]">
              Full Name <span className="text-[#DC2626]">*</span>
              <span className="ml-1.5 font-mono text-[11px] font-normal text-[#64748B]">(fullName)</span>
            </label>
            <input
              id="contact-fullName"
              name="fullName"
              type="text"
              value={formValues.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              onBlur={() => handleBlur('fullName')}
              placeholder="e.g. Nguyen Van An"
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/60 focus:outline-none focus:ring-2 ${
                fieldErrors.fullName
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
              }`}
            />
            {fieldErrors.fullName && (
              <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.fullName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#0F172A]">
                Email <span className="text-[#DC2626]">*</span>
                <span className="ml-1.5 font-mono text-[11px] font-normal text-[#64748B]">(email)</span>
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={formValues.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                placeholder="name@company.com"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/60 focus:outline-none focus:ring-2 ${
                  fieldErrors.email
                    ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-xs font-medium text-[#0F172A]">
                Phone <span className="text-[#DC2626]">*</span>
                <span className="ml-1.5 font-mono text-[11px] font-normal text-[#64748B]">(phone)</span>
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                value={formValues.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                placeholder="+84 901 234 567"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/60 focus:outline-none focus:ring-2 ${
                  fieldErrors.phone
                    ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                }`}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#0F172A]">
                Message <span className="text-[#64748B] font-normal">(Optional)</span>
                <span className="ml-1.5 font-mono text-[11px] font-normal text-[#64748B]">(message)</span>
              </label>
              <span className="text-[11px] text-[#64748B]">{formValues.message.length}/1000</span>
            </div>
            <textarea
              id="contact-message"
              name="message"
              rows={3}
              value={formValues.message}
              onChange={(e) => handleChange('message', e.target.value)}
              onBlur={() => handleBlur('message')}
              placeholder="Support ticket note or contact inquiry..."
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/60 focus:outline-none focus:ring-2 ${
                fieldErrors.message
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
              }`}
            />
            {fieldErrors.message && (
              <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.message}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Save Changes' : 'Create Contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

