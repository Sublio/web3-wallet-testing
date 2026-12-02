# web3-wallet-testing

[![Wallet Tests](https://github.com/Sublio/web3-wallet-testing/actions/workflows/playwright.yml/badge.svg)](https://github.com/Sublio/web3-wallet-testing/actions/workflows/playwright.yml)

Testing a dApp's wallet flows with Playwright and TypeScript, using a **mocked EIP-1193 wallet** instead of a real MetaMask extension.

The app under test is a minimal demo dApp (`app/index.html`). It connects to an injected wallet (`window.ethereum`), requires Sepolia, and sends 0.01 ETH. The tests drive it through every happy and unhappy path a real user can hit.

## Why a mocked wallet

Real-wallet E2E (a MetaMask extension, a funded testnet account, a live RPC) is slow and flaky, and it can't easily reproduce edge cases on demand: a user rejecting a signature, a wallet on the wrong chain, an empty balance. A mocked provider makes each of those a one-line option, so the suite is deterministic and runs in seconds on every PR.

The trade-off: a mock only proves the dApp handles the wallet's responses correctly, not that the real wallet behaves the same way. In a real project I'd pair it with a small real-wallet smoke suite on Sepolia, run nightly, rather than on every PR.

## How the mock works

`tests/fixtures/mockWallet.ts` injects a fake `window.ethereum` with `page.addInitScript`, which runs **before** the page's own scripts, the same way a browser extension injects its provider.

- It implements the JSON-RPC methods the dApp calls:
  - `eth_requestAccounts`, `eth_chainId`, `wallet_switchEthereumChain`
  - `eth_getBalance`, `eth_gasPrice`, `eth_sendTransaction`
- Options switch on each scenario: `chainId`, `balanceWei`, `rejectConnect`, `rejectSwitch`, `rejectTx`.
- A user rejection throws an error with `code: 4001`, as defined by EIP-1193 and returned by MetaMask.
- An unsupported method throws loudly, so a dApp change that calls a new RPC method fails the suite instead of silently getting `undefined`.

## Scenarios covered

| Spec                  | Scenario                                     | Risk it guards against                               |
| --------------------- | -------------------------------------------- | ---------------------------------------------------- |
| `connect.spec.ts`     | Connects on Sepolia                          | Happy path: account and network shown, send enabled  |
|                       | User rejects connection (4001)               | The app hangs or crashes on rejection                |
| `network.spec.ts`     | Wallet on mainnet → switch to Sepolia        | Funds sent on the wrong network                      |
|                       | User rejects the network switch              | Send stays enabled on the wrong chain                |
| `transaction.spec.ts` | Sends a tx and shows a valid 32-byte tx hash | Happy path for a payment                             |
|                       | User rejects the signature (4001)            | A rejected payment is shown as pending or successful |
|                       | No ETH for gas                               | The user is asked to sign a tx that is bound to fail |

The last case is the classic one: a transfer, including an ERC-20 like USDC, pays gas in the chain's native token. With a zero ETH balance the dApp must stop **before** the signature prompt.

## Run locally

Requires Node and Python 3. Playwright starts the dApp with `python3 -m http.server` (see `webServer` in `playwright.config.ts`).

```bash
npm ci
npx playwright install chromium
npx playwright test          # all tests
npx playwright test --ui     # interactive mode
npx playwright show-report   # HTML report
```

## CI

GitHub Actions runs `typecheck`, `format:check` and the test suite on every push and PR, and uploads the HTML report as an artifact. Traces are kept for failed tests.

## Next steps

- Wallet events: `accountsChanged` and `chainChanged` while connected
- A pending transaction that is replaced or dropped
- A real-wallet smoke suite on Sepolia (e.g. Synpress), run nightly
- ERC-20 `approve` + `transfer` against a local Anvil node
