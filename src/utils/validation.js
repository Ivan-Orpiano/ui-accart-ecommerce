// The shape of the form. The ORDER of these keys is also the order fields are
// checked in, so "the first invalid field" is the one nearest the top of the page.
export const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  notes: '', // optional
}

// Regular expressions (patterns). pattern.test(text) returns true or false.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // something@something.something
const PHONE_CHARACTERS = /^[+\d\s()-]+$/ // only digits, spaces, + ( ) and -
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/ // 3 to 10 letters/numbers

// Checks ONE field. Returns an error message, or '' when the value is fine.
export function validateField(name, rawValue) {
  const value = typeof rawValue === 'string' ? rawValue.trim() : rawValue

  switch (name) {
    case 'fullName':
      if (!value) return 'Please enter your full name.'
      if (value.length < 2) return 'Your name must be at least 2 characters.'
      return ''

    case 'email':
      if (!value) return 'Please enter your email address.'
      if (!EMAIL_PATTERN.test(value)) {
        return 'Please enter a valid email address, like name@example.com.'
      }
      return ''

    case 'phone': {
      if (!value) return 'Please enter your phone number.'
      if (!PHONE_CHARACTERS.test(value)) {
        return 'Use only digits, spaces, + ( ) and - in your phone number.'
      }
      const digitCount = value.replace(/\D/g, '').length // \D means "not a digit"
      if (digitCount < 7 || digitCount > 15) {
        return 'Your phone number must have 7 to 15 digits.'
      }
      return ''
    }

    case 'address':
      if (!value) return 'Please enter your street address.'
      if (value.length < 5) return 'Please enter a complete street address.'
      return ''

    case 'city':
      if (!value) return 'Please enter your city.'
      return ''

    case 'state':
      if (!value) return 'Please enter your state or province.'
      return ''

    case 'postalCode':
      if (!value) return 'Please enter your postal code.'
      if (!POSTAL_PATTERN.test(value)) {
        return 'Postal code must be 3 to 10 letters or numbers.'
      }
      return ''

    case 'country':
      if (!value) return 'Please enter your country.'
      return ''

    case 'notes':
      if (value.length > 300) return 'Delivery notes can be at most 300 characters.'
      return ''

    default:
      return ''
  }
}

// Checks EVERY field. Returns an object with only the fields that have a problem,
// for example { email: 'Please enter ...', phone: 'Please enter ...' }.
export function validateForm(data) {
  const errors = {}

  for (const name of Object.keys(initialForm)) {
    const message = validateField(name, data[name])
    if (message) {
      errors[name] = message
    }
  }

  return errors
}
