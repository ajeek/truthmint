"""
TruthMint Contract Tests
Run with: pytest tests/test_truthmint.py
"""

import pytest
from genlayer.pytest import *
from contract.truthmint import TruthMint, Claim, DerivationResult


@pytest.fixture
def contract():
    """Deploy fresh contract instance."""
    return TruthMint()


class TestContractInfo:
    def test_initial_state(self, contract):
        info = contract.get_contract_info()
        assert info["name"] == "TruthMint"
        assert info["version"] == "1.0.0"
        assert info["min_confidence"] == "70"
        assert info["total_claims"] == "0"


class TestMintClaim:
    def test_mint_original_success(self, contract):
        result = contract.mint_claim(
            content_hash="0xabc123",
            url="https://example.com/test",
            title="Test Content",
            description="A test description"
        )

        assert result["status"] == "success"
        assert result["content_hash"] == "0xabc123"
        assert result["verification"] == "passed"
        assert result["derivation_confidence"] == "100"

        # Verify claim stored
        claim = contract.get_claim("0xabc123")
        assert claim is not None
        assert claim.title == "Test Content"
        assert claim.parent_hash is None
        assert claim.is_verified is True

    def test_mint_duplicate_fails(self, contract):
        contract.mint_claim(
            content_hash="0xabc123",
            url="https://example.com/test",
            title="Test Content",
            description="A test description"
        )

        with pytest.raises(Exception, match="already minted"):
            contract.mint_claim(
                content_hash="0xabc123",
                url="https://example.com/test2",
                title="Test Content 2",
                description="Another test"
            )

    def test_mint_with_parent(self, contract):
        # First mint parent
        contract.mint_claim(
            content_hash="0xparent001",
            url="https://example.com/parent",
            title="Parent Content",
            description="Original content"
        )

        # Then mint child
        result = contract.mint_claim(
            content_hash="0xchild001",
            url="https://example.com/child",
            title="Child Content",
            description="Derived content",
            parent_hash="0xparent001"
        )

        assert result["status"] == "success"
        assert result["derivation_confidence"] != "100"

    def test_mint_invalid_parent_fails(self, contract):
        with pytest.raises(Exception, match="Parent content hash not found"):
            contract.mint_claim(
                content_hash="0xchild001",
                url="https://example.com/child",
                title="Child Content",
                description="Derived content",
                parent_hash="0xnonexistent"
            )

    def test_mint_missing_fields_fails(self, contract):
        with pytest.raises(Exception, match="Missing required fields"):
            contract.mint_claim(
                content_hash="",
                url="https://example.com/test",
                title="Test",
                description="Test"
            )


class ProvenanceChain:
    def test_single_claim_chain(self, contract):
        contract.mint_claim(
            content_hash="0xsingle",
            url="https://example.com/single",
            title="Single",
            description="Single content"
        )

        chain = contract.get_provenance_chain("0xsingle")
        assert len(chain) == 1
        assert chain[0] == "0xsingle"

    def test_multi_generation_chain(self, contract):
        # Root
        contract.mint_claim("0xroot", "https://example.com/root", "Root", "Root content")
        # Gen 1
        contract.mint_claim("0xgen1", "https://example.com/gen1", "Gen 1", "Gen 1 content", "0xroot")
        # Gen 2
        contract.mint_claim("0xgen2", "https://example.com/gen2", "Gen 2", "Gen 2 content", "0xgen1")

        chain = contract.get_provenance_chain("0xgen2")
        assert len(chain) == 3
        assert chain[0] == "0xroot"
        assert chain[1] == "0xgen1"
        assert chain[2] == "0xgen2"


class TestRoyaltySplit:
    def test_original_100_percent(self, contract):
        contract.mint_claim("0xoriginal", "https://example.com/orig", "Original", "Original content")
        split = contract.get_royalty_split("0xoriginal")

        assert split is not None
        assert len(split.recipients) == 1
        # Creator gets 100% (10000 basis points)
        for addr, share in split.recipients.items():
            assert share == 10000

    def test_remix_split(self, contract):
        contract.mint_claim("0xroot", "https://example.com/root", "Root", "Root content")
        contract.mint_claim("0xremix", "https://example.com/remix", "Remix", "Remix content", "0xroot")

        split = contract.get_royalty_split("0xremix")
        assert split is not None
        # Root gets 50%, remixer gets 50%
        assert len(split.recipients) == 2


class TestCreatorClaims:
    def test_get_creator_claims(self, contract):
        creator = "0x742d35Cc6b14A8b3C7b2e4E8F5d6C7a8B9C0D1E2"

        contract.mint_claim("0xclaim1", "https://example.com/1", "Claim 1", "Desc 1")
        contract.mint_claim("0xclaim2", "https://example.com/2", "Claim 2", "Desc 2")

        claims = contract.get_creator_claims(creator)
        assert len(claims) == 2
        assert "0xclaim1" in claims
        assert "0xclaim2" in claims


class TestDerivationTree:
    def test_get_derivation_tree(self, contract):
        contract.mint_claim("0xroot", "https://example.com/root", "Root", "Root content")
        contract.mint_claim("0xchild1", "https://example.com/child1", "Child 1", "Child 1", "0xroot")
        contract.mint_claim("0xchild2", "https://example.com/child2", "Child 2", "Child 2", "0xroot")

        children = contract.get_derivation_tree("0xroot")
        assert len(children) == 2
        assert "0xchild1" in children
        assert "0xchild2" in children


class TestEdgeCases:
    def test_empty_description_allowed(self, contract):
        result = contract.mint_claim(
            content_hash="0xemptydesc",
            url="https://example.com/test",
            title="Test",
            description=""
        )
        assert result["status"] == "success"

    def test_very_long_hash(self, contract):
        long_hash = "0x" + "a" * 1000
        result = contract.mint_claim(
            content_hash=long_hash,
            url="https://example.com/test",
            title="Test",
            description="Test"
        )
        assert result["status"] == "success"

    def test_special_characters_in_title(self, contract):
        result = contract.mint_claim(
            content_hash="0xspecial",
            url="https://example.com/test",
            title="Test: Special & Characters! 🚀",
            description="Test"
        )
        assert result["status"] == "success"
