"""
ChromaDB 降级测试

测试场景：
1. vector_store.enabled=false 时，应用能正常启动，聊天正常工作
2. ChromaDB 运行时异常（模拟 insert/search/delete 抛异常），各接口不崩溃
3. confirm_and_store 在 ChromaDB 不可用时的行为（当前最大风险点）

运行方式：
    cd backend
    python -m pytest tests/test_chromadb_degradation.py -v
    或
    python tests/test_chromadb_degradation.py
"""

import asyncio
import sys
import os
import unittest
from unittest.mock import patch, AsyncMock, MagicMock

# 确保 backend 目录在 sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))


class TestChromaDBDegradation(unittest.TestCase):
    """ChromaDB 降级测试套件"""

    def setUp(self):
        """每个测试前重置全局状态"""
        # 重置 vector_store 的单例
        import rag.vector_store as vs
        vs._client = None
        vs._collection = None

    # ================================================================
    # Test 1: 长期记忆检索在 ChromaDB 不可用时降级为空列表
    # ================================================================
    def test_long_term_memory_chromadb_failure(self):
        """get_long_term_memory 在 ChromaDB 异常时应返回空列表，不崩溃"""
        from memory.engine import get_long_term_memory

        async def run():
            # mock embed_text 正常返回
            with patch("models.embedding.embed_text", new_callable=AsyncMock) as mock_embed:
                mock_embed.return_value = [0.1] * 512

                # mock vector_store.search 抛出异常（模拟 ChromaDB 不可用）
                with patch("rag.vector_store.search", new_callable=AsyncMock) as mock_search:
                    mock_search.side_effect = Exception("ChromaDB connection refused")

                    result = await get_long_term_memory("测试查询")
                    return result

        result = asyncio.get_event_loop().run_until_complete(run())
        self.assertEqual(result, [], "ChromaDB 失败时应返回空列表")
        print("[PASS] Test 1: 长期记忆检索降级 → 返回空列表")

    # ================================================================
    # Test 2: Embedding 模型不可用时，长期记忆检索降级
    # ================================================================
    def test_long_term_memory_embedding_failure(self):
        """embed_text 抛异常时，get_long_term_memory 应返回空列表"""
        from memory.engine import get_long_term_memory

        async def run():
            with patch("models.embedding.embed_text", new_callable=AsyncMock) as mock_embed:
                mock_embed.side_effect = Exception("Model not loaded")
                result = await get_long_term_memory("测试查询")
                return result

        result = asyncio.get_event_loop().run_until_complete(run())
        self.assertEqual(result, [], "Embedding 失败时应返回空列表")
        print("[PASS] Test 2: Embedding 不可用时降级 → 返回空列表")

    # ================================================================
    # Test 3: confirm_and_store 在 ChromaDB 写入失败时的行为
    # ================================================================
    def test_confirm_and_store_chromadb_failure(self):
        """
        ChromaDB insert 失败时，confirm_and_store 应降级：
        - SQLite 记录已写入（memory_id 返回）
        - 会话标记为已归档
        - 仅 warning 日志，不抛异常

        ⚠️ 2026-10-31 修复（J6 回归发现存量坏测）：archiver 早在 7d4aa05 就不再用
        `get_db`（SQL 集中到 db/ 模块），本用例原先 patch `memory.archiver.get_db`
        会直接 AttributeError；且 conftest 默认 vector_store.enabled=false 会在
        Chroma 写入前提前返回，根本走不到 insert 失败分支。改为显式开启开关 +
        断言 mark_archived 仍被调用（判据不放松：SQLite 侧继续执行）。
        """
        from config import get_config
        from memory.archiver import confirm_and_store

        cfg = get_config()
        original_enabled = cfg.vector_store.enabled
        cfg.vector_store.enabled = True
        try:
            async def run():
                with patch("memory.archiver.create_memory", new_callable=AsyncMock) as mock_create, \
                     patch("memory.archiver.get_active_memory_by_conversation_id",
                           new_callable=AsyncMock) as mock_existing, \
                     patch("memory.archiver.chunk_text") as mock_chunk, \
                     patch("memory.archiver.embed_batch", new_callable=AsyncMock) as mock_embed, \
                     patch("memory.archiver.insert", new_callable=AsyncMock) as mock_insert, \
                     patch("memory.archiver.mark_archived", new_callable=AsyncMock) as mock_mark:
                    mock_create.return_value = 999  # 模拟 memory_id
                    mock_existing.return_value = None
                    mock_chunk.return_value = ["chunk1", "chunk2"]
                    mock_embed.return_value = [[0.1] * 512, [0.2] * 512]
                    mock_insert.side_effect = Exception("ChromaDB disk full")

                    result = await confirm_and_store(
                        conversation_id=1,
                        summary="测试摘要",
                        source_role="default",
                    )
                    mock_insert.assert_awaited_once()
                    # 验证归档标记仍写入（SQLite 侧未被 Chroma 失败拖垮）
                    mock_mark.assert_awaited_once_with(1)
                    return result

            memory_id = asyncio.get_event_loop().run_until_complete(run())
        finally:
            cfg.vector_store.enabled = original_enabled

        self.assertEqual(memory_id, 999, "ChromaDB 失败时应仍返回 memory_id")
        print("[PASS] Test 3: confirm_and_store 降级成功 → SQLite 保留, 返回 memory_id=999")

    # ================================================================
    # Test 4: build_memory_context 在无长期记忆时正常工作
    # ================================================================
    def test_build_memory_context_no_long_term(self):
        """没有长期记忆时，build_memory_context 应正常构建消息"""
        from memory.engine import build_memory_context

        short_term = [
            {"role": "user", "content": "你好"},
            {"role": "assistant", "content": "你好！"},
        ]
        result = build_memory_context(short_term, long_term=[], system_prompt="你是助手")

        self.assertEqual(len(result), 3)  # system + user + assistant
        self.assertEqual(result[0]["role"], "system")
        self.assertEqual(result[0]["content"], "你是助手")
        self.assertNotIn("相关历史记忆", result[0]["content"])
        print("[PASS] Test 4: 无长期记忆时 context 构建正常")

    # ================================================================
    # Test 5: vector_store 底层函数在客户端创建失败时的行为
    # ================================================================
    def test_vector_store_client_creation_failure(self):
        """
        ChromaDB PersistentClient 创建失败时，ensure_collection 应把异常抛给调用方
        （main.py lifespan 负责捕获并降级），且不留下半初始化的客户端/集合单例。
        """
        import rag.vector_store as vs

        async def run():
            with patch("chromadb.PersistentClient") as mock_client:
                mock_client.side_effect = Exception("Permission denied: data/chroma")
                with self.assertRaises(Exception) as ctx:
                    await vs.ensure_collection(512)
                return str(ctx.exception)

        detail = asyncio.get_event_loop().run_until_complete(run())
        self.assertIn("Permission denied", detail)
        self.assertIsNone(vs._client, "客户端创建失败后不应留下半初始化单例")
        self.assertIsNone(vs._collection, "集合创建失败后不应留下半初始化单例")
        print("[PASS] Test 5: 客户端创建失败 → 异常上抛，由 lifespan 降级")

    # ================================================================
    # Test 6: delete_by_memory_id 在 ChromaDB 不可用时的行为
    # ================================================================
    def test_delete_by_memory_id_chromadb_failure(self):
        """
        ChromaDB delete 失败时，DELETE /api/memory/{id} 应记录 warning 并继续删除 SQLite，
        接口返回 deleted，不向调用方抛异常。
        """
        from config import get_config
        import api.memory as memory_api

        cfg = get_config()
        original_enabled = cfg.vector_store.enabled
        cfg.vector_store.enabled = True
        try:
            async def run():
                with patch.object(memory_api, "delete_by_memory_id", new_callable=AsyncMock) as mock_del, \
                     patch.object(memory_api, "db_delete_memory", new_callable=AsyncMock) as mock_db_del:
                    mock_del.side_effect = Exception("ChromaDB unavailable")
                    result = await memory_api.delete_memory(999)
                    mock_del.assert_awaited_once_with(999)
                    mock_db_del.assert_awaited_once_with(999)
                    return result

            result = asyncio.get_event_loop().run_until_complete(run())
        finally:
            cfg.vector_store.enabled = original_enabled

        self.assertEqual(result, {"status": "deleted", "memory_id": 999})
        print("[PASS] Test 6: ChromaDB 删除失败 → SQLite 继续删，接口返回 deleted")

    # ================================================================
    # Test 7: 空 collection 时的搜索行为
    # ================================================================
    def test_search_empty_collection(self):
        """ChromaDB collection 为空时，search 应返回空列表"""
        import rag.vector_store as vs

        async def run():
            mock_collection = MagicMock()
            mock_collection.name = "test"
            mock_collection.query.return_value = {
                "ids": [[]],
                "distances": [[]],
                "metadatas": [[]],
            }

            with patch.object(vs, "_get_collection", return_value=mock_collection):
                result = await vs.search(
                    query_vector=[0.1] * 512,
                    limit=5,
                    score_threshold=0.3,
                )
                return result

        result = asyncio.get_event_loop().run_until_complete(run())
        self.assertEqual(result, [], "空 collection 时应返回空列表")
        print("[PASS] Test 7: 空 collection 搜索返回空列表")


def run_tests():
    """运行所有测试"""
    print("=" * 60)
    print("ChromaDB 降级测试")
    print("=" * 60)
    print()

    suite = unittest.TestLoader().loadTestsFromTestCase(TestChromaDBDegradation)
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)

    print()
    print("=" * 60)
    print("降级保护现状总结")
    print("=" * 60)
    print()
    print("已保护（优雅降级）：")
    print("  - main.py lifespan: ChromaDB 初始化失败 → warning, 应用继续启动")
    print("  - get_long_term_memory: 任何异常 → 返回空列表, 聊天不受影响")
    print("  - confirm_and_store: ChromaDB insert 失败 → warning, SQLite 记录保留, 会话标记已归档")
    print("  - delete_memory API: ChromaDB 删除失败 → warning, SQLite 继续删除")
    print()
    print("后续优化：")
    print("  - 向量同步补偿机制：ChromaDB 恢复后，自动补写缺失的向量数据")
    print()

    return result.wasSuccessful()


if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
