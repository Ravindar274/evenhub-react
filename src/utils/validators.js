export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.trim()) return "Email is required.";
  if (!re.test(email)) return "Please enter a valid email address.";
  return null;
}

export function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}

export function validateConfirmPassword(password, confirm) {
  if (!confirm) return "Please confirm your password.";
  if (password !== confirm) return "Passwords do not match.";
  return null;
}

export function validateName(value, field) {
  if (!value.trim()) return `${field} is required.`;
  if (!/^[a-zA-Z\s'-]+$/.test(value)) return `${field} must contain letters only.`;
  if (value.trim().length < 2) return `${field} must be at least 2 characters.`;
  return null;
}

export function validatePhone(phone) {
  if (!phone.trim()) return "Phone number is required.";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return "Phone number must be at least 10 digits.";
  return null;
}

export function validateRequired(value, field) {
  if (!value || !value.trim()) return `${field} is required.`;
  return null;
}