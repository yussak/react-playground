import { expect, test } from '@playwright/test'

test('shows cards from the seeded PostgreSQL database', async ({ page }) => {
  const [cardsResponse] = await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/kanban/cards' &&
        response.ok(),
    ),
    page.goto('/kanban'),
  ])

  expect(await cardsResponse.json()).toContainEqual({
    id: '00000000-0000-4000-8000-000000000002',
    title: '検索条件を考える',
    description: 'キーワードとステータスで絞り込む。',
    status: 'todo',
    position: 0,
  })
  await expect(
    page
      .getByRole('region', { name: '未着手' })
      .getByRole('heading', { level: 3 }),
  ).toHaveText(['検索条件を考える', '通知の表示を考える'])
  await expect(page.getByRole('region', { name: '進行中' })).toContainText(
    'UIの動作を確認する',
  )
  await expect(page.getByRole('region', { name: '完了' })).toContainText(
    '練習テーマを決める',
  )
})
