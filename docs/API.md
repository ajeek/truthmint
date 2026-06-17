# TruthMint API Reference

## Contract Methods

### View Methods

#### `get_claim(content_hash: str) -> Optional[Claim]`
Retrieve a claim by its content hash.

**Parameters:**
- `content_hash` (str): The content hash to look up

**Returns:** `Claim` object or `None`

---

#### `get_creator_claims(creator: str) -> list[str]`
Get all content hashes minted by a specific creator.

**Parameters:**
- `creator` (str): Creator wallet address

**Returns:** List of content hashes

---

#### `get_provenance_chain(content_hash: str) -> list[str]`
Get the full provenance chain from content hash back to root.

**Parameters:**
- `content_hash` (str): Starting content hash

**Returns:** Ordered list `[root, gen1, gen2, ..., current]`

---

#### `get_derivation_tree(content_hash: str) -> list[str]`
Get all direct children of a content hash.

**Parameters:**
- `content_hash` (str): Parent content hash

**Returns:** List of child content hashes

---

#### `get_royalty_pool(content_hash: str) -> u256`
Get accumulated royalty amount.

**Parameters:**
- `content_hash` (str): Target content hash

**Returns:** Accumulated amount in wei

---

#### `get_royalty_split(content_hash: str) -> Optional[RoyaltySplit]`
Get royalty split configuration.

**Parameters:**
- `content_hash` (str): Target content hash

**Returns:** `RoyaltySplit` object or `None`

---

#### `get_contract_info() -> dict[str, str]`
Get contract metadata.

**Returns:**
```python
{
    "name": "TruthMint",
    "version": "1.0.0",
    "min_confidence": "70",
    "total_claims": "42"
}
```

---

### Write Methods

#### `mint_claim(content_hash, url, title, description, parent_hash=None)`
Mint a new content claim with AI verification.

**Parameters:**
- `content_hash` (str, required): Unique content identifier
- `url` (str, required): Live content URL
- `title` (str, required): Content title
- `description` (str, required): Content description
- `parent_hash` (str, optional): Parent content hash for derivation

**Returns:**
```python
{
    "status": "success",
    "content_hash": "0x...",
    "timestamp": "1718582400",
    "verification": "passed",
    "derivation_confidence": "87",
    "creator": "0x..."
}
```

**Errors:**
- `Missing required fields`
- `Content hash already minted`
- `URL verification failed`
- `Parent content hash not found`
- `Derivation verification failed`

---

#### `deposit_royalty(content_hash: str)`
Deposit royalty payment (send value with transaction).

**Parameters:**
- `content_hash` (str): Target content hash

**Returns:**
```python
{
    "status": "success",
    "content_hash": "0x...",
    "amount": "1000000000000000000",
    "sender": "0x...",
    "distributed": "{"0x...": "500000000000000000"}"
}
```

---

#### `resolve_dispute(content_hash, dispute_type, evidence_url)`
Resolve a content dispute via AI jury.

**Parameters:**
- `content_hash` (str): Disputed content hash
- `dispute_type` (str): `"independent_creation"` or `"wrong_derivation"`
- `evidence_url` (str): URL to supporting evidence

**Returns:**
```python
{
    "status": "resolved",
    "content_hash": "0x...",
    "verdict": "INDEPENDENT_CREATION_VERIFIED: ...",
    "dispute_type": "independent_creation",
    "resolver": "0x..."
}
```

## Frontend Integration

### React Hook
```typescript
const { mintClaim, getClaim, getProvenanceChain } = useGenlayer()

// Mint original content
const result = await mintClaim(
  "0xmyhash",
  "https://example.com/my-post",
  "My Title",
  "My description"
)

// Mint remix
const result = await mintClaim(
  "0xmyremix",
  "https://example.com/my-response",
  "My Response",
  "A response to...",
  "0xparenthash"
)
```

### Direct Contract Call
```typescript
import { writeContractMethod } from "@/lib/genlayer"

await writeContractMethod("mint_claim", [
  "0xhash",
  "https://url.com",
  "Title",
  "Description",
  null  // or parent hash
])
```
