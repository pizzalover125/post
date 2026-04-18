import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

test('organizer can create an event and receive join code', async ({ page }) => {
  await loginAs(page, 'organizer@test.com')
  await page.goto('/events/new')

  await page.fill('input[name="name"]', 'Test Hackathon 2026')
  await page.fill('textarea[name="description"]', 'A great hackathon for testing.')
  await page.fill('input[name="date"]', '2026-06-01')
  await page.click('button[type="submit"]')

  await expect(page).toHaveURL(/\/events\/[a-z0-9-]+\/manage/)
  await expect(page.getByText('Test Hackathon 2026')).toBeVisible()
  await expect(page.getByText(/Join code/i)).toBeVisible()
})
