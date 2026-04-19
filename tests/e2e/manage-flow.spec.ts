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

test('organizer can delete a project', async ({ browser }) => {
  // Step 1: get the join code as organizer
  const organizerPage = await browser.newPage()
  await loginAs(organizerPage, 'manage-organizer@test.com')
  await organizerPage.goto(`/events/${eventId}/manage`)
  const joinCode = (await organizerPage.locator('[data-testid="join-code"]').textContent()) ?? ''
  await organizerPage.close()

  // Step 2: attendee joins the event
  const attendeePage = await browser.newPage()
  await loginAs(attendeePage, 'manage-attendee@test.com')
  await attendeePage.goto('/join')
  await attendeePage.fill('input[name="code"]', joinCode)
  await attendeePage.click('button[type="submit"]')
  await attendeePage.waitForURL(/\/events\/[a-z0-9-]+$/)

  // Step 3: attendee submits a project
  const eventUrl = attendeePage.url()
  await attendeePage.goto(eventUrl + '/submit')
  await attendeePage.fill('input[name="name"]', 'Project To Delete')
  await attendeePage.fill('textarea[name="description"]', 'This project will be deleted by the organizer.')
  await attendeePage.fill('input[name="video_url"]', 'https://youtube.com/watch?v=delete-test')
  await attendeePage.click('button[type="submit"]')
  await attendeePage.waitForURL(/\/events\/[a-z0-9-]+$/)
  await attendeePage.close()

  // Step 4: organizer deletes the project from the manage page
  const managerPage = await browser.newPage()
  await loginAs(managerPage, 'manage-organizer@test.com')
  await managerPage.goto(`/events/${eventId}/manage`)
  await expect(managerPage.getByText('Project To Delete')).toBeVisible()

  managerPage.on('dialog', (dialog) => dialog.accept())
  await managerPage.click('button:has-text("Delete")')

  // Step 5: assert the project no longer appears
  await expect(managerPage.getByText('Project To Delete')).not.toBeVisible()
  await managerPage.close()
})
