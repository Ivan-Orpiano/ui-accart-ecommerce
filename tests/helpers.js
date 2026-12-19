export async function fill(page, fields) {
  for (const [name, value] of Object.entries(fields)) {
    await page.locator('main input[name="' + name + '"]').fill(value)
  }
}

export const submit = (page) => page.locator('main button[type="submit"]').click()
export const heading = (page, name) => page.getByRole('heading', { name, exact: true, level: 1 })
export const link = (page, name) => page.locator('main').getByRole('link', { name, exact: true })
export const passwords = (newPassword) => ({ newPassword, confirmPassword: newPassword })
