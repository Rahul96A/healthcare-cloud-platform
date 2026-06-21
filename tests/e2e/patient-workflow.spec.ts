import { test, expect } from '@playwright/test';
test('provider can open patient workspace', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: /continue securely/i }).click();
  await expect(page.getByText('Executive Dashboard')).toBeVisible();
  await page.getByText('Patients').click();
  await expect(page.getByText('Registration')).toBeVisible();
});
