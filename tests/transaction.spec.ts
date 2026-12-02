import { test, expect } from '@playwright/test';
import { installMockWallet } from './fixtures/mockWallet';

test('sends transaction and shows tx hash', async ({ page }) => {
  await installMockWallet(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('button', { name: 'Send 0.01 ETH' }).click();

  await expect(page.getByRole('status')).toHaveText(/^Transaction sent: 0x[0-9a-f]{64}$/);
});

test('shows error when user rejects transaction', async ({ page }) => {
  await installMockWallet(page, { rejectTx: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('button', { name: 'Send 0.01 ETH' }).click();

  await expect(page.getByRole('status')).toHaveText('Transaction rejected');
});

test('blocks sending when there is no ETH for gas', async ({ page }) => {
  await installMockWallet(page, { balanceWei: '0x0' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('button', { name: 'Send 0.01 ETH' }).click();

  await expect(page.getByRole('status')).toHaveText('Insufficient ETH for gas');
});
