# TruthMint Architecture

## Overview

TruthMint is an autonomous content provenance and fair attribution system built on GenLayer. It uses AI consensus to verify content originality, track derivation chains, and auto-distribute royalties.

## System Architecture

```
┌─────────────┐     ┌─────────────────┐     ┌─────────────┐
│   Creator   │────▶│  GenLayer       │────▶│  Verified   │
│   (User)    │     │  Validators     │     │  Claim      │
└─────────────┘     │  (AI Consensus) │     └─────────────┘
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
        ┌──────────┐  ┌──────────┐  ┌──────────┐
        │  URL     │  │Derivation│  │ Dispute  │
        │  Verify  │  │  Check   │  │  Jury    │
        │(strict)  │  │  (LLM)   │  │  (LLM)   │
        └──────────┘  └──────────┘  └──────────┘
```

## Data Model

### Claim
```python
@dataclass
class Claim:
    content_hash: str      # Unique content identifier
    url: str               # Live content URL
    timestamp: u256        # Block timestamp
    creator: str           # Creator address
    parent_hash: Optional[str]  # Parent content (None = original)
    title: str
    description: str
    is_verified: bool
```

### DerivationResult
```python
@dataclass
class DerivationResult:
    is_derived: bool       # Whether derivation exists
    confidence: u256         # 0-100 confidence score
    reasoning: str         # Detailed explanation
```

### RoyaltySplit
```python
@dataclass
class RoyaltySplit:
    recipients: dict[str, u256]  # address -> basis points
    total_amount: u256
```

## Consensus Mechanism

### URL Verification
- **Type**: `prompt_non_comparative`
- **Leader**: Fetches URL, checks content exists, verifies hash
- **Validators**: Verify leader's assessment independently
- **Threshold**: Strict — content must be verifiably present

### Derivation Check
- **Type**: `prompt_non_comparative`
- **Leader**: Fetches both URLs, calculates semantic similarity
- **Validators**: Verify confidence score and reasoning
- **Threshold**: 70% minimum confidence (configurable)

### Dispute Resolution
- **Type**: `prompt_non_comparative`
- **Leader**: AI jury evaluates evidence, delivers verdict
- **Validators**: Verify verdict fairness and consistency
- **Outcomes**: `INDEPENDENT_CREATION_VERIFIED`, `DERIVATION_CONFIRMED`, `INCONCLUSIVE`

## Royalty Algorithm

```
Chain Length = 1:  Creator gets 100%
Chain Length = 2:  Root 50%, Current 50%
Chain Length = 3:  Root 50%, Gen1 25%, Current 25%
Chain Length = N:  Root 50%, Others split remaining 50%
```

## State Management

| Storage | Type | Purpose |
|---------|------|---------|
| `claims` | dict | All minted claims by hash |
| `creator_claims` | dict | Claims indexed by creator |
| `derivation_tree` | dict | Parent -> children mapping |
| `royalty_pools` | dict | Accumulated royalties |
| `royalty_splits` | dict | Pre-calculated split configs |
| `dispute_resolutions` | dict | Verdict history |

## Security Considerations

1. **URL Verification**: Prevents minting non-existent content
2. **Derivation Threshold**: Prevents false derivation claims
3. **Dispute Resolution**: Allows correction of incorrect links
4. **Access Control**: Only creator can mint under their address
5. **Reentrancy**: Not applicable (no external calls in write methods)

## Gas Optimization

- Royalty splits pre-calculated at mint time
- Provenance chain traversed once per query
- Minimal storage writes per operation
