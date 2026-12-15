const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

function checkName(name) {
  if (typeof name !== 'string' || name.trim().length < 20 || name.trim().length > 60) {
    return 'Name must be between 20 and 60 characters';
  }
}

function checkEmail(email) {
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    return 'Enter a valid email address';
  }
}

function checkAddress(address) {
  if (typeof address !== 'string' || !address.trim()) return 'Address is required';
  if (address.length > 400) return 'Address can be at most 400 characters';
}

function checkPassword(password) {
  if (typeof password !== 'string' || !PASSWORD_RE.test(password)) {
    return 'Password must be 8-16 characters with at least one uppercase letter and one special character';
  }
}

// runs a bunch of checks and returns an object of field -> message (empty if all good)
function collectErrors(checks) {
  const errors = {};
  for (const [field, msg] of Object.entries(checks)) {
    if (msg) errors[field] = msg;
  }
  return errors;
}

function validateUserInput({ name, email, address, password }) {
  return collectErrors({
    name: checkName(name),
    email: checkEmail(email),
    address: checkAddress(address),
    password: checkPassword(password),
  });
}

function validateStoreInput({ name, email, address }) {
  return collectErrors({
    name: checkName(name),
    email: checkEmail(email),
    address: checkAddress(address),
  });
}

module.exports = { checkPassword, validateUserInput, validateStoreInput };
