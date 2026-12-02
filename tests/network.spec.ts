import { test, expect } from '@playwright/test';
import { installMockWallet } from './fixtures/mockWallet';

const MAINNET = '0x1';

test('asks to switch when wallet is on wrong network', async ({ page }) => {
  await installMockWallet(page, { chainId: MAINNET });
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();

  await expect(page.getByText('Wrong network (0x1)')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send 0.01 ETH' })).toBeHidden();

  await page.getByRole('button', { name: 'Switch to Sepolia' }).click();
  await expect(page.getByText('Network: Sepolia')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send 0.01 ETH' })).toBeVisible();
});

test('stays blocked when user rejects network switch', async ({ page }) => {
  await installMockWallet(page, { chainId: MAINNET, rejectSwitch: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('button', { name: 'Switch to Sepolia' }).click();

  await expect(page.getByRole('status')).toHaveText('Network switch rejected');
  await expect(page.getByRole('button', { name: 'Send 0.01 ETH' })).toBeHidden();
});
