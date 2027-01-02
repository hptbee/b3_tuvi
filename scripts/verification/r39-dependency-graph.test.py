"""Focused input-boundary tests for the R39 private graph report utility."""
import importlib.util
import pathlib
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("r39_graph", pathlib.Path(__file__).with_name("r39-dependency-graph.py"))
graph = importlib.util.module_from_spec(spec)
spec.loader.exec_module(graph)


class GraphBoundaryTests(unittest.TestCase):
    def test_static_copy_handles_only_runtime_context_and_path_segment_glob(self):
        dockerfile = """FROM node AS deps
COPY docs/ .
FROM node AS runtime
COPY --from=deps /app/package.json .
COPY backend/src ./src
COPY docs/knowledge/*.json /app/docs/
FROM node AS unrelated
COPY . .
"""
        copied = graph.runtime_copy_sources(dockerfile)
        self.assertEqual(copied, ["backend/src", "docs/knowledge/*.json"])
        self.assertTrue(graph.copy_covers(copied[0], "backend/src/knowledge/index.js"))
        self.assertFalse(graph.copy_covers(copied[0], "backend/src-private/index.js"))
        self.assertTrue(graph.copy_covers(copied[1], "docs/knowledge/sources.json"))
        self.assertFalse(graph.copy_covers(copied[1], "docs/knowledge/private/sources.json"))

    def test_unrecognized_runtime_copy_grammar_fails_not_false_allow_or_omit(self):
        prefix = "FROM node AS runtime\nCOPY backend/src ./src\n"
        for invalid in ['COPY ["docs/", "/app/docs"]', "COPY --chown=1 docs /app/docs",
                        "COPY docs/**/a.json /app/docs", "ADD docs /app/docs"]:
            with self.subTest(invalid=invalid):
                with self.assertRaises(ValueError):
                    graph.runtime_copy_sources(prefix + invalid)

    def test_duplicate_path_is_not_collapsed(self):
        with self.assertRaises(ValueError):
            graph.indexed([{"path": "a"}, {"path": "a"}])

    def test_repository_input_path_does_not_allow_escape_or_symlink(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp).resolve()
            source = repo / "safe.txt"
            source.write_text("safe")
            self.assertEqual(graph.safe_path(repo, "safe.txt"), source)
            invalid_paths = ["../safe.txt", str(source), "./safe.txt"]
            try:
                (repo / "alias.txt").symlink_to(source)
                invalid_paths.append("alias.txt")
            except OSError as exc:
                if getattr(exc, "winerror", None) != 1314:
                    raise
            for invalid in invalid_paths:
                with self.subTest(invalid=invalid):
                    with self.assertRaises(ValueError):
                        graph.safe_path(repo, invalid)


if __name__ == "__main__":
    unittest.main()
