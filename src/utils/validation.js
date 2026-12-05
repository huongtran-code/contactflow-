// src/utils/validation.js — JavaScript / Contact Form Validation / Browser
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[0-9+\-\s().]+$/;

export function validateContactForm(values) {
  const errors = {};

  const fullName = (values.fullName || '').trim();
  const email = (values.email || '').trim();
  const phone = (values.phone || '').trim();
  const message = (values.message || '').trim();

  if (!fullName) {
    errors.fullName = 'Full Name is required.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full Name must be at least 2 characters.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Full Name must not exceed 100 characters.';
  }

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address (e.g. name@company.com).';
  } else if (email.length > 150) {
    errors.email = 'Email must not exceed 150 characters.';
  }

  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (!PHONE_ALLOWED_REGEX.test(phone)) {
    errors.phone = 'Phone number can only contain digits, spaces, +, -, and parentheses.';
  } else {
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 9 || digitsOnly.length > 15) {
      errors.phone = 'Phone number must contain between 9 and 15 digits.';
    }
  }

  // Message is optional per API contract requirements, capped to prevent oversized payloads
  if (message.length > 1000) {
    errors.message = 'Message must not exceed 1000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedPayload: {
      fullName,
      email,
      phone,
      message,
    },
  };
}

