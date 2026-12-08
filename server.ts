import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const USDT_TRC20_CONTRACT = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'fasset-voucher' });
  });

  app.get('/api/tron/verify/:txid', async (req, res) => {
    const rawTxId = req.params.txid?.trim() ?? '';
    if (!/^[a-fA-F0-9]{64}$/.test(rawTxId)) {
      return res.status(400).json({
        verified: false,
        reason: 'Invalid TRON transaction hash format. Expected a 64-character hex TxID.',
      });
    }

    try {
      const response = await fetch(
        `https://apilist.tronscanapi.com/api/transaction-info?hash=${encodeURIComponent(rawTxId)}`,
        {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!response.ok) {
        return res.status(502).json({
          verified: false,
          reason: `TRON explorer returned HTTP ${response.status}.`,
        });
      }

      const data = (await response.json()) as {
        hash?: string;
        confirmed?: boolean;
        contractRet?: string;
        timestamp?: number;
        trc20TransferInfo?: Array<{
          contract_address?: string;
          symbol?: string;
          decimals?: number;
          amount_str?: string;
          from_address?: string;
          to_address?: string;
        }>;
      };

      if (!data || !data.hash) {
        return res.json({
          verified: false,
          found: false,
          reason: 'Transaction not found on TRON mainnet yet.',
        });
      }

      const usdtTransfer = data.trc20TransferInfo?.find(
        (t) => t.contract_address === USDT_TRC20_CONTRACT || t.symbol === 'USDT'
      );

      const decimals = usdtTransfer?.decimals ?? 6;
      const amountUsdt = usdtTransfer?.amount_str
        ? Number(usdtTransfer.amount_str) / Math.pow(10, decimals)
        : null;

      return res.json({
        verified: Boolean(data.confirmed && data.contractRet === 'SUCCESS'),
        found: true,
        confirmed: Boolean(data.confirmed),
        contractRet: data.contractRet ?? 'UNKNOWN',
        timestamp: data.timestamp ?? null,
        usdtTransfer: usdtTransfer
          ? {
              amountUsdt,
              fromAddress: usdtTransfer.from_address ?? null,
              toAddress: usdtTransfer.to_address ?? null,
              symbol: usdtTransfer.symbol ?? 'USDT',
            }
          : null,
      });
    } catch (error) {
      return res.status(502).json({
        verified: false,
        reason: error instanceof Error ? error.message : 'Unable to reach TRON network explorer.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
