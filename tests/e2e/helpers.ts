import type { Page } from '@playwright/test'

export async function loginAs(page: Page, email: string): Promise<void> {
  await page.request.post('/auth/test-login', {
    data: { email },
  })
  await page.reload()
}

export async function logout(page: Page): Promise<void> {
  await page.request.post('/logout')
  await page.reload()
}
