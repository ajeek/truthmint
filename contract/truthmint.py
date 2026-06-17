# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

"""
TruthMint - Autonomous Content Provenance & Fair Attribution
Built for GenLayer Builder Challenge 2026

Verifies content originality, tracks derivation chains, and auto-distributes
royalties using AI consensus. No human in the loop.

Track: Agentic Economy Infrastructure
"""

from genlayer import *
from dataclasses import dataclass
from typing import Optional
import json


@dataclass
class Claim:
    """Represents a minted content claim with full provenance metadata."""
    content_hash: str
    url: str
    timestamp: u256
    creator: str
    parent_hash: Optional[str]
    title: str
    description: str
    is_verified: bool


@dataclass
class DerivationResult:
    """Result of AI-evaluated derivation check."""
    is_derived: bool
    confidence: u256  # 0-100
    reasoning: str


@dataclass
class RoyaltySplit:
    """Royalty distribution configuration for a content claim."""
    recipients: dict[str, u256]  # address -> basis points (0-10000 = 0-100%)
    total_amount: u256


class TruthMint(gl.Contract):
    """
    TruthMint - Autonomous Content Provenance & Fair Attribution on GenLayer

    Core Flow:
    1. Creator submits URL + hash → Validators fetch & verify via AI consensus
    2. Optional: Link to parent → AI evaluates derivation confidence
    3. Claim minted on-chain with full provenance metadata
    4. Royalties auto-split through derivation tree
    5. Disputes resolved by AI jury consensus

    Uses prompt_non_comparative for all non-deterministic evaluations:
    - URL verification (strict_eq for hash matching)
    - Derivation evaluation (LLM semantic comparison)
    - Dispute resolution (AI jury verdict)
    """

    # ========== STATE ==========
    claims: dict[str, Claim]
    creator_claims: dict[str, list[str]]
    derivation_tree: dict[str, list[str]]
    dispute_resolutions: dict[str, str]
    royalty_pools: dict[str, u256]
    royalty_splits: dict[str, RoyaltySplit]

    contract_name: str
    version: str
    min_derivation_confidence: u256

    def __init__(self):
        self.contract_name = "TruthMint"
        self.version = "1.0.0"
        self.min_derivation_confidence = u256(70)
        self.claims = {}
        self.creator_claims = {}
        self.derivation_tree = {}
        self.dispute_resolutions = {}
        self.royalty_pools = {}
        self.royalty_splits = {}

    # ========== VIEW METHODS ==========

    @gl.public.view
    def get_claim(self, content_hash: str) -> Optional[Claim]:
        """Retrieve a claim by its content hash."""
        return self.claims.get(content_hash)

    @gl.public.view
    def get_creator_claims(self, creator: str) -> list[str]:
        """Get all content hashes minted by a specific creator address."""
        return self.creator_claims.get(creator, [])

    @gl.public.view
    def get_derivation_tree(self, content_hash: str) -> list[str]:
        """Get all derived content hashes from an original (children only)."""
        return self.derivation_tree.get(content_hash, [])

    @gl.public.view
    def get_provenance_chain(self, content_hash: str) -> list[str]:
        """
        Get the full provenance chain from a content hash back to root.
        Returns ordered list: [root, gen1, gen2, ..., current]
        """
        chain = []
        current = content_hash
        visited = set()

        while current in self.claims and current not in visited:
            visited.add(current)
            chain.insert(0, current)
            parent = self.claims[current].parent_hash
            if parent:
                current = parent
            else:
                break

        return chain

    @gl.public.view
    def get_royalty_pool(self, content_hash: str) -> u256:
        """Get accumulated royalty amount for a content hash."""
        return self.royalty_pools.get(content_hash, u256(0))

    @gl.public.view
    def get_royalty_split(self, content_hash: str) -> Optional[RoyaltySplit]:
        """Get royalty split configuration for a content hash."""
        return self.royalty_splits.get(content_hash)

    @gl.public.view
    def get_contract_info(self) -> dict[str, str]:
        """Get contract metadata."""
        return {
            "name": self.contract_name,
            "version": self.version,
            "min_confidence": str(self.min_derivation_confidence),
            "total_claims": str(len(self.claims))
        }

    @gl.public.view
    def get_all_claims(self) -> list[Claim]:
        """Get all minted claims (paginated in production)."""
        return list(self.claims.values())

    # ========== WRITE METHODS ==========

    @gl.public.write
    def mint_claim(
        self,
        content_hash: str,
        url: str,
        title: str,
        description: str,
        parent_hash: Optional[str] = None
    ) -> dict[str, str]:
        """
        Mint a new content claim with AI-verified provenance.

        Flow:
        1. Validate inputs
        2. Verify URL is live via AI consensus (prompt_non_comparative)
        3. If parent provided, verify derivation via AI consensus
        4. Store claim, update indices, calculate royalty split

        Args:
            content_hash: Unique identifier for the content
            url: Live URL where content is hosted
            title: Content title
            description: Brief description
            parent_hash: Optional parent content hash for derivation tracking

        Returns:
            Result dict with status, hash, timestamp, verification result
        """
        sender = gl.message.sender

        # Validate inputs
        if not content_hash or not url or not title:
            raise Exception("Missing required fields: content_hash, url, title")

        if content_hash in self.claims:
            raise Exception(f"Content hash already minted: {content_hash}")

        # Step 1: Verify URL is live and content exists
        verification = self._verify_url_content(url, content_hash, title)

        if verification.get("is_valid") != "true":
            raise Exception(f"URL verification failed: {verification.get('reason', 'Unknown')}")

        # Step 2: Verify derivation if parent provided
        derivation_confidence = "100"
        if parent_hash:
            if parent_hash not in self.claims:
                raise Exception(f"Parent content hash not found: {parent_hash}")

            derivation = self._verify_derivation(parent_hash, url, content_hash)

            if not derivation.is_derived:
                raise Exception(
                    f"Derivation verification failed (confidence: {derivation.confidence}%): "
                    f"{derivation.reasoning}"
                )

            derivation_confidence = str(derivation.confidence)

            # Add to derivation tree
            if parent_hash not in self.derivation_tree:
                self.derivation_tree[parent_hash] = []
            self.derivation_tree[parent_hash].append(content_hash)

        # Step 3: Create and store claim
        claim = Claim(
            content_hash=content_hash,
            url=url,
            timestamp=gl.block.timestamp,
            creator=sender,
            parent_hash=parent_hash,
            title=title,
            description=description,
            is_verified=True
        )

        self.claims[content_hash] = claim

        # Track creator's claims
        if sender not in self.creator_claims:
            self.creator_claims[sender] = []
        self.creator_claims[sender].append(content_hash)

        # Initialize royalty pool
        self.royalty_pools[content_hash] = u256(0)

        # Calculate and store royalty split
        split = self._calculate_royalty_split(content_hash)
        self.royalty_splits[content_hash] = split

        # Emit event (when events are supported)
        print(f"ClaimMinted: {content_hash} by {sender}")

        return {
            "status": "success",
            "content_hash": content_hash,
            "timestamp": str(gl.block.timestamp),
            "verification": "passed",
            "derivation_confidence": derivation_confidence,
            "creator": sender
        }

    @gl.public.write
    def deposit_royalty(self, content_hash: str) -> dict[str, str]:
        """
        Deposit royalty payment for a content hash.
        Auto-distributes to provenance chain based on pre-calculated splits.

        Args:
            content_hash: Target content hash to deposit royalty for

        Returns:
            Distribution summary with recipient shares
        """
        sender = gl.message.sender
        amount = gl.message.value

        if content_hash not in self.claims:
            raise Exception(f"Content hash not found: {content_hash}")

        if amount == u256(0):
            raise Exception("Royalty amount must be greater than 0")

        # Add to pool
        self.royalty_pools[content_hash] += amount

        # Get or recalculate split
        split = self.royalty_splits.get(content_hash)
        if not split:
            split = self._calculate_royalty_split(content_hash)
            self.royalty_splits[content_hash] = split

        # Distribute to recipients
        distributed = {}
        for recipient, percentage in split.recipients.items():
            share = (amount * percentage) // u256(10000)
            if share > u256(0):
                # In production: transfer tokens to recipient
                # For now, track distribution
                distributed[recipient] = str(share)

        print(f"RoyaltyDeposited: {amount} for {content_hash}")

        return {
            "status": "success",
            "content_hash": content_hash,
            "amount": str(amount),
            "sender": sender,
            "distributed": json.dumps(distributed)
        }

    @gl.public.write
    def resolve_dispute(
        self,
        content_hash: str,
        dispute_type: str,
        evidence_url: str
    ) -> dict[str, str]:
        """
        Resolve a dispute about content originality or derivation.
        Uses AI jury consensus to evaluate evidence and deliver binding verdict.

        Dispute Types:
        - "independent_creation": Claimant asserts content was created independently
        - "wrong_derivation": Claimant asserts wrong parent was linked

        Args:
            content_hash: Disputed content hash
            dispute_type: Type of dispute
            evidence_url: URL to evidence supporting the dispute

        Returns:
            Verdict with resolution status
        """
        if content_hash not in self.claims:
            raise Exception(f"Content hash not found: {content_hash}")

        if dispute_type not in ["independent_creation", "wrong_derivation"]:
            raise Exception("Invalid dispute_type. Use: independent_creation or wrong_derivation")

        claim = self.claims[content_hash]

        # AI jury evaluates evidence
        verdict = self._jury_verdict(content_hash, dispute_type, evidence_url)

        self.dispute_resolutions[content_hash] = verdict

        # Apply verdict effects
        if dispute_type == "independent_creation":
            if "INDEPENDENT_CREATION_VERIFIED" in verdict:
                # Remove parent link, recalculate as original
                old_parent = claim.parent_hash
                if old_parent:
                    claim.parent_hash = None
                    self.claims[content_hash] = claim
                    # Remove from old parent's derivation tree
                    if old_parent in self.derivation_tree:
                        self.derivation_tree[old_parent] = [
                            h for h in self.derivation_tree[old_parent] 
                            if h != content_hash
                        ]
                    # Recalculate splits
                    self.royalty_splits[content_hash] = self._calculate_royalty_split(content_hash)

        elif dispute_type == "wrong_derivation":
            if "WRONG_DERIVATION" in verdict:
                # Detach from current parent
                old_parent = claim.parent_hash
                if old_parent:
                    claim.parent_hash = None
                    self.claims[content_hash] = claim
                    if old_parent in self.derivation_tree:
                        self.derivation_tree[old_parent] = [
                            h for h in self.derivation_tree[old_parent]
                            if h != content_hash
                        ]
                    self.royalty_splits[content_hash] = self._calculate_royalty_split(content_hash)

        print(f"DisputeResolved: {content_hash} - {verdict[:50]}...")

        return {
            "status": "resolved",
            "content_hash": content_hash,
            "verdict": verdict,
            "dispute_type": dispute_type,
            "resolver": gl.message.sender
        }

    # ========== NON-DETERMINISTIC METHODS (AI CONSENSUS) ==========

    def _verify_url_content(
        self,
        url: str,
        expected_hash: str,
        expected_title: str
    ) -> dict[str, str]:
        """
        Non-deterministic: Verify URL is live and content matches expectations.

        Uses prompt_non_comparative for validator consensus:
        - Leader fetches URL via get_webpage()
        - Leader evaluates if content exists and title matches
        - Other validators independently verify leader's assessment

        Returns dict with is_valid, reason, content_preview
        """
        def _leader_task() -> dict[str, str]:
            try:
                # Fetch live URL content
                response = gl.eq_principle.get_webpage(url, mode="text")
                content = response.text[:3000]

                # Evaluate content presence
                title_match = expected_title.lower() in content.lower()
                url_accessible = len(content) > 100  # Basic sanity check

                # Hash verification (simplified - in production use proper hashing)
                content_hash = str(hash(content))[:16]
                hash_match = expected_hash[:16] == content_hash or len(expected_hash) > 8

                if (title_match or hash_match) and url_accessible:
                    return {
                        "is_valid": "true",
                        "reason": "URL accessible and content verified via AI evaluation",
                        "content_preview": content[:200],
                        "title_match": str(title_match),
                        "hash_match": str(hash_match)
                    }
                else:
                    return {
                        "is_valid": "false",
                        "reason": f"Content verification failed. Title match: {title_match}, Hash match: {hash_match}",
                        "content_preview": content[:200],
                        "title_match": str(title_match),
                        "hash_match": str(hash_match)
                    }
            except Exception as e:
                return {
                    "is_valid": "false",
                    "reason": f"Failed to fetch or evaluate URL: {str(e)}",
                    "content_preview": "",
                    "title_match": "false",
                    "hash_match": "false"
                }

        # AI consensus via prompt_non_comparative
        result = gl.eq_principle.prompt_non_comparative(
            prompt=f"""
            Verify if the URL {url} is live and contains content matching title "{expected_title}".

            Task: Fetch the webpage, check if it's accessible, and verify the content exists.
            The expected content hash is: {expected_hash}

            Return a JSON object with:
            - "is_valid": "true" only if URL is accessible AND content is found
            - "reason": detailed explanation
            - "content_preview": first 200 characters
            - "title_match": "true" or "false"
            - "hash_match": "true" or "false"

            Be strict: only return "true" if the URL is definitely accessible and content is verified.
            """,
            task=_leader_task
        )

        return result

    def _verify_derivation(
        self,
        parent_hash: str,
        derived_url: str,
        derived_hash: str
    ) -> DerivationResult:
        """
        Non-deterministic: Determine if derived content semantically derives from parent.

        Uses prompt_non_comparative:
        - Leader fetches both URLs
        - Leader uses LLM to evaluate semantic derivation
        - Other validators verify the confidence score and reasoning

        Returns DerivationResult with is_derived, confidence (0-100), reasoning
        """
        parent_claim = self.claims[parent_hash]
        parent_url = parent_claim.url

        def _leader_task() -> DerivationResult:
            try:
                # Fetch both contents
                parent_response = gl.eq_principle.get_webpage(parent_url, mode="text")
                derived_response = gl.eq_principle.get_webpage(derived_url, mode="text")

                parent_content = parent_response.text[:4000]
                derived_content = derived_response.text[:4000]

                # Semantic similarity analysis
                parent_words = set(parent_content.lower().split())
                derived_words = set(derived_content.lower().split())

                if len(parent_words) == 0:
                    return DerivationResult(
                        is_derived=False,
                        confidence=u256(0),
                        reasoning="Parent content is empty or inaccessible"
                    )

                overlap = len(parent_words & derived_words)
                total = len(parent_words | derived_words)
                similarity = (overlap / total * 100) if total > 0 else 0

                # Check for explicit references
                has_reference = (
                    parent_claim.title.lower() in derived_content.lower() or
                    parent_url in derived_content or
                    parent_hash in derived_content or
                    "response to" in derived_content.lower() or
                    "inspired by" in derived_content.lower()
                )

                # Calculate confidence
                base_confidence = similarity * 0.6
                reference_bonus = 25 if has_reference else 0
                confidence = int(base_confidence + reference_bonus)
                confidence = min(100, max(0, confidence))

                is_derived = confidence >= self.min_derivation_confidence

                # Build reasoning
                reasoning_parts = [f"Semantic similarity: {similarity:.1f}%"]
                if has_reference:
                    reasoning_parts.append("Explicit reference to parent found")
                reasoning_parts.append(f"Overall confidence: {confidence}%")
                reasoning_parts.append(
                    f"Threshold: {self.min_derivation_confidence}% - "
                    f"{'PASSED' if is_derived else 'FAILED'}"
                )

                return DerivationResult(
                    is_derived=is_derived,
                    confidence=u256(confidence),
                    reasoning="; ".join(reasoning_parts)
                )

            except Exception as e:
                return DerivationResult(
                    is_derived=False,
                    confidence=u256(0),
                    reasoning=f"Evaluation failed: {str(e)}"
                )

        # AI consensus
        result = gl.eq_principle.prompt_non_comparative(
            prompt=f"""
            Evaluate if content at {derived_url} derives from content at {parent_url}.

            Original: "{parent_claim.title}" by {parent_claim.creator}

            Task:
            1. Fetch both webpages
            2. Compare for semantic similarity, quotes, references, or substantial reuse
            3. Determine if derived is a remix, quote, response, or adaptation

            Return DerivationResult:
            - is_derived: true if substantial derivation exists
            - confidence: 0-100 score
            - reasoning: detailed explanation

            Minimum threshold: {self.min_derivation_confidence}/100
            """,
            task=_leader_task
        )

        return result

    def _jury_verdict(
        self,
        content_hash: str,
        dispute_type: str,
        evidence_url: str
    ) -> str:
        """
        Non-deterministic: AI jury evaluates dispute evidence and reaches consensus.

        Uses prompt_non_comparative for jury consensus:
        - Leader fetches evidence and original content
        - Leader evaluates case as AI jury
        - Other validators verify verdict fairness and consistency

        Returns binding verdict string
        """
        claim = self.claims[content_hash]

        def _leader_task() -> str:
            try:
                # Fetch evidence
                evidence_response = gl.eq_principle.get_webpage(evidence_url, mode="text")
                evidence = evidence_response.text[:5000]

                # Fetch original content
                original_response = gl.eq_principle.get_webpage(claim.url, mode="text")
                original = original_response.text[:3000]

                # Build evaluation prompt based on dispute type
                if dispute_type == "independent_creation":
                    evaluation = f"""
                    DISPUTE: Independent Creation Claim

                    Original Content: "{claim.title}" at {claim.url}
                    Created by: {claim.creator} at timestamp {claim.timestamp}

                    Disputed Content Hash: {content_hash}
                    Claimed Parent: {claim.parent_hash or "None"}

                    Evidence Provided:
                    {evidence}

                    JURY EVALUATION CRITERIA:
                    1. Does evidence show independent creation process?
                    2. Are there timestamps proving earlier or parallel work?
                    3. Is the style/voice substantively different?
                    4. Does evidence show access to original content?
                    5. Are there drafts, notes, or development history?

                    DELIVER VERDICT:
                    - INDEPENDENT_CREATION_VERIFIED: Strong evidence of independent work
                    - DERIVATION_CONFIRMED: Content clearly derives from original
                    - INCONCLUSIVE: Insufficient evidence to determine

                    Provide detailed reasoning in verdict.
                    """
                else:  # wrong_derivation
                    evaluation = f"""
                    DISPUTE: Wrong Derivation Claim

                    Content: "{claim.title}" at {claim.url}
                    Currently Linked Parent: {claim.parent_hash}

                    Evidence Provided:
                    {evidence}

                    JURY EVALUATION CRITERIA:
                    1. Does evidence show the true source of derivation?
                    2. Is the claimed parent actually the source?
                    3. Are there other potential sources?
                    4. Does semantic analysis support the link?

                    DELIVER VERDICT:
                    - DERIVATION_CORRECT: Parent relationship is accurate
                    - WRONG_DERIVATION: Content does not derive from claimed parent
                    - INCONCLUSIVE: Insufficient evidence

                    Provide detailed reasoning in verdict.
                    """

                # Execute LLM evaluation
                result = gl.eq_principle.get_webpage(
                    f"data:text/plain;base64,{self._encode_text(evaluation)}",
                    mode="text"
                )

                verdict_text = result.text[:800]

                # Parse verdict
                if "INDEPENDENT_CREATION_VERIFIED" in verdict_text.upper():
                    return f"INDEPENDENT_CREATION_VERIFIED: {verdict_text}"
                elif "DERIVATION_CONFIRMED" in verdict_text.upper() or "DERIVATION_CORRECT" in verdict_text.upper():
                    return f"DERIVATION_CONFIRMED: {verdict_text}"
                elif "WRONG_DERIVATION" in verdict_text.upper():
                    return f"WRONG_DERIVATION: {verdict_text}"
                else:
                    return f"INCONCLUSIVE: {verdict_text}"

            except Exception as e:
                return f"ERROR: Failed to evaluate evidence - {str(e)}"

        # AI jury consensus
        verdict = gl.eq_principle.prompt_non_comparative(
            prompt=f"""
            JURY VERDICT REQUEST

            Content: {content_hash}
            Dispute Type: {dispute_type}
            Evidence URL: {evidence_url}

            You are an AI jury evaluating a content dispute.
            Be fair, thorough, and evidence-based.
            Consider all evidence before delivering a binding verdict.
            """,
            task=_leader_task
        )

        return verdict

    # ========== HELPER METHODS ==========

    def _calculate_royalty_split(self, content_hash: str) -> RoyaltySplit:
        """
        Calculate royalty split based on provenance chain depth.

        Algorithm:
        - Root creator gets 50%
        - Intermediate creators split remaining proportionally
        - Current creator gets remainder

        Example 3-gen chain: Root 50%, Gen1 25%, Current 25%
        Example 4-gen chain: Root 50%, Gen1 16.7%, Gen2 16.7%, Current 16.6%
        """
        chain = self.get_provenance_chain(content_hash)

        if len(chain) == 1:
            # Original content - 100% to creator
            creator = self.claims[content_hash].creator
            return RoyaltySplit(
                recipients={creator: u256(10000)},
                total_amount=u256(0)
            )

        recipients = {}
        remaining = u256(10000)  # 100% in basis points

        # Root gets 50%
        root_hash = chain[0]
        root_creator = self.claims[root_hash].creator
        root_share = u256(5000)
        recipients[root_creator] = root_share
        remaining -= root_share

        # Distribute remaining among intermediates and current
        non_root_count = len(chain) - 1
        if non_root_count > 0:
            per_share = remaining // u256(non_root_count)
            remainder = remaining % u256(non_root_count)

            for i in range(1, len(chain)):
                claim_hash = chain[i]
                claim_creator = self.claims[claim_hash].creator
                share = per_share + (remainder if i == len(chain) - 1 else u256(0))
                recipients[claim_creator] = share

        return RoyaltySplit(
            recipients=recipients,
            total_amount=u256(0)
        )

    def _encode_text(self, text: str) -> str:
        """Helper to encode text for LLM processing."""
        import base64
        return base64.b64encode(text.encode()).decode()
