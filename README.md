# Multi-Wallet Manager

Read-only CLI to organize EVM wallet addresses and query native-token balances through public JSON-RPC endpoints.

## Features
- Add/list wallet addresses with labels.
- Query native balances for configured EVM networks.
- Keeps addresses in `data/wallets.json`; no private keys are accepted or stored.

## Setup
```bash
npm install
cp .env.example .env
npm start -- add
npm start -- list
npm start -- balances
```
Edit `NETWORKS` in `.env` to add RPC endpoints. Use reputable RPC providers and respect rate limits.

## Security
This tool never asks for seed phrases or private keys. It is read-only and does not sign transactions.
