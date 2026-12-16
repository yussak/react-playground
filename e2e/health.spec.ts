import { expect, test } from '@playwright/test'

test('shows the connection to the API and PostgreSQL', async ({ page }) => {
  const [health] = await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/health' && response.ok(),
    ),
    page.goto('/'),
  ])

  expect(await health.json()).toEqual({ status: 'ok', database: 'connected' })
  await expect(
    page.getByRole('heading', { name: 'React Playground' }),
  ).toBeVisible()
  const status = page.getByRole('status')
  await expect(status.getByText('応答あり')).toBeVisible()
  await expect(status.getByText('接続済み')).toBeVisible()
})
