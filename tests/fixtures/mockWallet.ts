import { type Page } from '@playwright/test';

export type WalletOptions = {
  account?: string;
  chainId?: string; // hex, Sepolia = '0xaa36a7'
  balanceWei?: string; // hex
  rejectConnect?: boolean;
  rejectSwitch?: boolean;
  rejectTx?: boolean;
};

export async function installMockWallet(page: Page, options: WalletOptions = {}) {
  await page.addInitScript((opts) => {
    let chainId = opts.chainId ?? '0xaa36a7';
    const account = opts.account ?? '0x1111111111111111111111111111111111111111';
    const rejected = () => Object.assign(new Error('User rejected the request.'), { code: 4001 });

    (window as any).ethereum = {
      isMetaMask: true,
      request: async ({ method, params }: { method: string; params?: any[] }) => {
        switch (method) {
          case 'eth_requestAccounts':
            if (opts.rejectConnect) throw rejected();
            return [account];
          case 'eth_chainId':
            return chainId;
          case 'wallet_switchEthereumChain':
            if (opts.rejectSwitch) throw rejected();
            chainId = params?.[0].chainId;
            return null;
          case 'eth_getBalance':
            return opts.balanceWei ?? '0xde0b6b3a7640000'; // 1 ETH
          case 'eth_gasPrice':
            return '0x3b9aca00'; // 1 gwei
          case 'eth_sendTransaction':
            if (opts.rejectTx) throw rejected();
            return '0x' + 'ab'.repeat(32); // fake tx hash
          default:
            throw new Error(`Mock wallet: unsupported method ${method}`);
        }
      },
    };
  }, options);
}
