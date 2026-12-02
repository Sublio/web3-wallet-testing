import { test, expect } from '@playwright/test';
import { installMockWallet } from './fixtures/mockWallet';

test('connects wallet on Sepolia', async ({ page }) => {
  await installMockWallet(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();

  await expect(page.getByText('Connected: 0x1111')).toBeVisible();
  await expect(page.getByText('Network: Sepolia')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send 0.01 ETH' })).toBeVisible();
});

test('shows error when user rejects connection', async ({ page }) => {
  await installMockWallet(page, { rejectConnect: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();

  await expect(page.getByRole('status')).toHaveText('Connection rejected');
  await expect(page.getByRole('button', { name: 'Send 0.01 ETH' })).toBeHidden();
});
