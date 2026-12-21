// Names match ShippingAddressRequest and the API's shippingAddress.* errors.
export const addressFields = [
  { name: 'name', label: 'Full name', autoComplete: 'name', maxLength: 160 },
  { name: 'phone', label: 'Phone number', autoComplete: 'tel', type: 'tel', maxLength: 32 },
  {
    name: 'line1',
    label: 'Street address',
    autoComplete: 'address-line1',
    maxLength: 255,
    placeholder: 'House number, street, barangay',
    wide: true,
  },
  {
    name: 'line2',
    label: 'Apartment, unit or building',
    autoComplete: 'address-line2',
    maxLength: 255,
    optional: true,
    wide: true,
  },
  { name: 'city', label: 'City', autoComplete: 'address-level2', maxLength: 120 },
  { name: 'province', label: 'Province', autoComplete: 'address-level1', maxLength: 120 },
  { name: 'postalCode', label: 'Postal code', autoComplete: 'postal-code', maxLength: 20 },
  {
    name: 'country',
    label: 'Country code',
    autoComplete: 'country',
    maxLength: 2,
    placeholder: 'PH',
  },
]

export function validateAddress(address) {
  const errors = {}
  for (const { name, label, optional, maxLength } of addressFields) {
    const value = address[name]
    if (!value && !optional) errors[name] = 'Enter your ' + label.toLowerCase() + '.'
    else if (value.length > maxLength) errors[name] = 'Use up to ' + maxLength + ' characters.'
    else if (name === 'country' && !/^[A-Z]{2}$/.test(value)) {
      errors.country = 'Use a two-letter country code, for example PH.'
    }
  }
  return errors
}
