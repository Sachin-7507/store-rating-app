const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

export const rules = {
  name: (v) => (v.trim().length < 20 || v.trim().length > 60 ? 'Name must be 20 to 60 characters' : ''),
  email: (v) => (EMAIL_RE.test(v.trim()) ? '' : 'Enter a valid email'),
  address: (v) => (!v.trim() ? 'Address is required' : v.length > 400 ? 'Max 400 characters' : ''),
  password: (v) =>
    PASSWORD_RE.test(v) ? '' : '8-16 characters, one uppercase letter and one special character',
};

// fields: list of field names to check against the values object
export function validate(values, fields) {
  const errors = {};
  fields.forEach((f) => {
    const msg = rules[f](values[f] || '');
    if (msg) errors[f] = msg;
  });
  return errors;
}
