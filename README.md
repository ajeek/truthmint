# TruthMint 🔗

**Autonomous Content Provenance & Fair Attribution on GenLayer**

[![GenLayer](https://img.shields.io/badge/Built%20on-GenLayer-cyan)](https://genlayer.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Contract](https://img.shields.io/badge/Contract-Python-blue)](contract/truthmint.py)

> Mint content claims with AI-verified provenance. Track derivation chains. Auto-split royalties. All on-chain, all autonomous.

![Architecture](docs/architecture.png)

## The Problem

Creators repost, remix, and quote content across platforms with no automated way to:
- **Verify** who said what first
- **Track** fair attribution chains
- **Split** revenue when content goes viral

Current solutions rely on manual attribution, platform-controlled systems, or honor-based norms. TruthMint changes this.

## The Solution

TruthMint uses GenLayer's AI consensus to create an autonomous content provenance layer:

1. **Mint** — Submit your content URL. Validators fetch and verify it via AI consensus.
2. **Link** — Connect to parent content. AI evaluates derivation confidence.
3. **Earn** — Royalties auto-split through the provenance chain. No manual intervention.

## Key Features

- ✅ **AI-Verified URL Fetching** — `prompt_non_comparative` ensures validators agree on content validity
- ✅ **Derivation Evaluation** — LLM semantic comparison with confidence scoring
- ✅ **Auto-Royalty Splits** — 50% to root, cascading to remixers
- ✅ **AI Jury Disputes** — Independent creation claims resolved by consensus
- ✅ **Live Web Data** — No oracles needed; validators fetch directly
- ✅ **Full Provenance Visualization** — See content lineage at a glance

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+ (for contract testing)
- GenLayer Studio account

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/truthmint.git
cd truthmint

# Install frontend dependencies
cd frontend
npm install

# Install contract test dependencies (optional)
cd ../tests
pip install pytest genlayer-test
```

### 2. Deploy Contract

```bash
# Open GenLayer Studio
# https://studio.genlayer.com

# 1. Create new contract
# 2. Paste contents of contract/truthmint.py
# 3. Deploy to Bradbury Testnet
# 4. Copy contract address
```

### 3. Configure Frontend

```bash
cd frontend
cp .env.example .env.local

# Edit .env.local
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYOUR_CONTRACT_ADDRESS
NEXT_PUBLIC_GENLAYER_RPC=https://studio.genlayer.com/api/rpc
```

### 4. Run Frontend

```bash
npm run dev
# Open http://localhost:3000
```

### 5. Build for Production

```bash
npm run build
# Static files output to frontend/dist/
```

## Demo Scenarios

### Scenario A: Original Content
1. Connect wallet
2. Fill form with hash, URL, title, description (no parent)
3. Click "Mint Claim"
4. Watch: validators fetch URL → verify → mint → show 100% confidence

### Scenario B: Remix/Response
1. Use parent hash from Scenario A
2. Fill form with parent hash
3. Click "Mint Claim"
4. Watch: validators fetch both URLs → LLM evaluates derivation → mint with confidence score
5. View provenance chain showing root → current

### Scenario C: Dispute Resolution
1. Find a claim in explorer
2. Click "File Dispute" → provide evidence URL
3. Watch: AI jury fetches evidence → evaluates → delivers verdict
4. Verdict updates on-chain automatically

## Architecture

```
Creator → GenLayer Validators → AI Consensus → Verified Claim
              ↓
    ┌─────────┼─────────┐
    ▼         ▼         ▼
 URL Check  Derivation  Dispute
 (strict)   (LLM)      (Jury)
    │         │         │
    ▼         ▼         ▼
 Verified   Confirmed  Verdict
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full details.

## API Reference

See [docs/API.md](docs/API.md) for complete contract method documentation.

### Core Methods

| Method | Type | Description |
|--------|------|-------------|
| `mint_claim` | Write | Mint new content claim with AI verification |
| `verify_derivation` | Non-deterministic | Evaluate derivation confidence |
| `resolve_dispute` | Non-deterministic | AI jury verdict |
| `deposit_royalty` | Write | Deposit and auto-distribute |
| `get_provenance_chain` | View | Get full lineage |

## GenLayer-Specific Implementation

### prompt_non_comparative (3 uses)

1. **URL Verification** — Leader fetches URL, validators verify content exists
2. **Derivation Check** — Leader compares two URLs, validators verify confidence
3. **Dispute Resolution** — AI jury evaluates evidence, validators verify verdict

### Optimistic Democracy
- Leader validator executes non-deterministic function (web fetch + LLM eval)
- Other validators independently verify result
- Prevents single-LLM gaming while keeping consensus efficient

### No Placeholders, No Fakes
- Every URL fetched live via `gl.eq_principle.get_webpage()`
- Every derivation evaluated by actual LLM comparison
- Every dispute resolved by real AI jury consensus

## Testing

```bash
# Run contract tests
cd tests
pytest test_truthmint.py -v

# Run with coverage
pytest test_truthmint.py --cov=contract --cov-report=html
```

## Project Structure

```
truthmint/
├── contract/
│   └── truthmint.py              # GenLayer intelligent contract
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx        # Root layout
│   │   │   ├── page.tsx          # Main app
│   │   │   └── globals.css      # Global styles
│   │   ├── components/
│   │   │   ├── ui/              # Reusable UI components
│   │   │   └── gradient-text.tsx
│   │   ├── hooks/
│   │   │   └── useGenlayer.ts   # GenLayer integration hook
│   │   └── lib/
│   │       ├── utils.ts         # Utility functions
│   │       └── genlayer.ts      # GenLayer client setup
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── .env.example
├── tests/
│   └── test_truthmint.py        # Contract test suite
├── docs/
│   ├── ARCHITECTURE.md          # System architecture
│   └── API.md                   # API reference
├── scripts/
│   └── deploy.sh                # Deployment helper
├── README.md
└── .gitignore
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Contract | GenLayer Python (v0.2.16) |
| Frontend | Next.js 15 + React 19 + TypeScript |
| Styling | Tailwind CSS 3.4 |
| Icons | Lucide React |
| Client | genlayer-js |
| Testing | pytest + genlayer-test |

## Roadmap

- [x] Core contract with AI consensus
- [x] Frontend with provenance visualization
- [x] Demo data and interactions
- [ ] Real genlayer-js integration
- [ ] Cross-chain verdict bridging
- [ ] MCP server for agent integration
- [ ] Mobile-responsive improvements
- [ ] Batch minting support

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License — see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built for the **GenLayer Builder Challenge 2026**
- Track: **Agentic Economy Infrastructure**
- Uses GenLayer's `prompt_non_comparative` and Optimistic Democracy consensus

---

<p align="center">
  <strong>TruthMint</strong> — Prove What's Yours
  <br>
  <sub>Built with 💙 on GenLayer</sub>
</p>
