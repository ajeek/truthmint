#!/bin/bash
# TruthMint Deployment Script
# Usage: ./scripts/deploy.sh

set -e

echo "🚀 TruthMint Deployment"
echo "========================"

# Check if contract file exists
if [ ! -f "contract/truthmint.py" ]; then
    echo "❌ Contract file not found: contract/truthmint.py"
    exit 1
fi

echo ""
echo "📋 Deployment Steps:"
echo "1. Open GenLayer Studio: https://studio.genlayer.com"
echo "2. Create new contract"
echo "3. Paste contents of contract/truthmint.py"
echo "4. Deploy to Bradbury Testnet"
echo "5. Copy contract address"
echo "6. Update .env.local with contract address"
echo ""
echo "📦 Frontend Build:"
echo "cd frontend && npm install && npm run build"
echo ""
echo "✅ Done!"
