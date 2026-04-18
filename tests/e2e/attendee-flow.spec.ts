import { test, expect } from '@playwright/test'
import { loginAs } from './helpers'

let joinCode: string

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  await loginAs(page, 'organizer-for-attendee@test.com')
  await page.goto('/events/new')
  await page.fill('input[name="name"]', 'Attendee Test Event')
  await page.fill('textarea[name="description"]', 'Test event for attendees.')
  await page.fill('input[name="date"]', '2026-07-01')
  await page.click('button[type="submit"]')
  await page.waitForURL(/\/events\/.*\/manage/)
  joinCode = (await page.locator('[data-testid="join-code"]').textContent()) ?? ''
  await page.close()
})

test('attendee can join event with valid join code', async ({ page }) => {
  await loginAs(page, 'attendee@test.com')
  await page.goto('/join')
  await page.fill('input[name="code"]', joinCode)
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL(/\/events\/[a-z0-9-]+/)
  await expect(page.getByText('Attendee Test Event')).toBeVisible()
})

test('attendee sees error for invalid join code', async ({ page }) => {
  await loginAs(page, 'attendee2@test.com')
  await page.goto('/join')
  await page.fill('input[name="code"]', 'INVALID1')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/join')
  await expect(page.getByText(/invalid join code/i)).toBeVisible()
})

test('attendee can submit a project', async ({ page }) => {
  await loginAs(page, 'attendee@test.com')
  await page.goto('/join')
  await page.fill('input[name="code"]', joinCode)
  await page.click('button[type="submit"]')

  const eventUrl = page.url()
  await page.goto(eventUrl + '/submit')

  await page.fill('input[name="name"]', 'My Awesome Project')
  await page.fill('textarea[name="description"]', 'This project does amazing things.')
  await page.fill('input[name="video_url"]', 'https://youtube.com/watch?v=test')
  await page.click('button[type="submit"]')

  await expect(page).toHaveURL(/\/events\/[a-z0-9-]+$/)
  await expect(page.getByText('My Awesome Project')).toBeVisible()
})
