import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

let eventId: string

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  await loginAs(page, 'manage-organizer@test.com')
  await page.goto('/events/new')
  await page.fill('input[name="name"]', 'Manage Test Event')
  await page.fill('textarea[name="description"]', 'For manage flow testing.')
  await page.fill('input[name="date"]', '2026-08-01')
  await page.click('button[type="submit"]')
  await page.waitForURL(/\/events\/(.+)\/manage/)
  eventId = page.url().match(/\/events\/(.+)\/manage/)![1]
  await page.close()
})

test('organizer sees manage dashboard with join code', async ({ page }) => {
  await loginAs(page, 'manage-organizer@test.com')
  await page.goto(`/events/${eventId}/manage`)
  await expect(page.getByText('Manage Test Event')).toBeVisible()
  await expect(page.getByTestId('join-code')).toBeVisible()
  await expect(page.getByText(/close event/i)).toBeVisible()
})

test('non-organizer cannot access manage page', async ({ page }) => {
  await loginAs(page, 'non-organizer@test.com')
  await page.goto(`/events/${eventId}/manage`)
  await expect(page).toHaveURL(`/events/${eventId}/manage`)
  await expect(page.getByText(/403|not authorized|forbidden/i)).toBeVisible()
})

test('organizer can close and reopen event', async ({ page }) => {
  await loginAs(page, 'manage-organizer@test.com')
  await page.goto(`/events/${eventId}/manage`)
  await page.click('button[name="action"][value="close"]')
  await expect(page.getByText(/event closed/i)).toBeVisible()
  await page.click('button[name="action"][value="open"]')
  await expect(page.getByText(/event open/i)).toBeVisible()
})
