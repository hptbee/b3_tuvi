#!/usr/bin/env python3
"""Reconcile private R39 read evidence with a full checkout. Never grants admission."""
import argparse
import collections
import csv
import hashlib
import json
import pathlib
import re
import subprocess
import sys


def require(condition, explanation):
    if not condition:
        raise ValueError(explanation)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args]).decode().strip()


def safe_path(repo, name):
    path = pathlib.PurePosixPath(name)
    require(not path.is_absolute() and path.parts and ".." not in path.parts
            and path.as_posix() == name and "\\" not in name, "invalid repository-relative path")
    target = repo.joinpath(*path.parts)
    require(target.resolve() == target and target.is_file(), "missing/nonregular or aliased dependency path")
    return target


def indexed(rows):
    result = {}
    for row in rows:
        name = row["path"]
        require(name not in result, "duplicate dependency path")
        result[name] = row
    return result


def runtime_copy_sources(dockerfile):
    """Match only the exact shell-form COPY subset used by this Dockerfile.
    This is a static declaration check, not a Docker build or .dockerignore analysis.
    """
    stages = 0
    active = False
    sources = []
    for line in dockerfile.replace("\\\n", " ").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if re.match(r"^FROM\s", line, re.I):
            active = bool(re.search(r"\sAS\s+runtime$", line, re.I))
            stages += active
        require(not (active and re.match(r"^ADD\s", line, re.I)), "runtime ADD not covered by static COPY audit")
        if active and re.match(r"^COPY\s", line, re.I):
            tokens = line.split()[1:]
            if tokens[0].startswith("--from="):
                continue
            require(len(tokens) >= 2 and all(re.fullmatch(r"[A-Za-z0-9_./*:-]+", t) for t in tokens),
                    "unsupported static COPY declaration; manual review needed")
            require(all("**" not in t for t in tokens[:-1]), "recursive glob unsupported by static COPY audit")
            sources.extend(t.removeprefix("./").rstrip("/") for t in tokens[:-1])
    require(stages == 1 and "backend/src" in sources, "runtime stage ambiguous")
    return sources


def copy_covers(source, target):
    if source in (".", target) or target.startswith(source + "/"):
        return True
    if "*" not in source:
        return False
    prefix = "/".join(target.split("/")[:len(source.split("/"))])
    return re.fullmatch(re.escape(source).replace(r"\*", "[^/]*"), prefix) is not None


# Required evidence is deliberately a blocker for all rows in this inventory;
# no hint, inference or absence in a trace is a source-rights grant.
CLASS_REQUIREMENTS = {
    "candidate_or_release_batch": "Separate reviewed executable projection from authored/unpublished prose; per-field rights and complete packet/peer parity",
    "source_unit_relation": "Rights-admitted typed unit/relation projection and complete graph parity including withheld blockers, peers and negative controls",
    "governance": "Accepted trusted-base contract for the exact decision/pin/ancestry information; separate independent trust anchor",
    "source_text": "Exact edition/span authentication and explicit human-recorded redistribution/admission basis, or a permitted independently verified replacement",
    "controlled_project_general_basis_jsonl": "Accepted rights/admission and separately pinned deterministic projection; actual loader without the original path; complete parity",
    "explicitly_private_proposals": "Keep wholly private; accepted separately reviewed typed minimal projection only if explicitly admitted, with contention/peer controls",
    "source_metadata_research": "Review metadata field-by-field for rights/provenance; complete source/input binding and parity",
    "planning": "Separate accepted governing decisions from planning evidence; independent trusted anchor with exact policy pins",
    "review": "Keep private review contents out; accepted digest-bound review-verification projection and independent trust anchor",
}


def reconcile(repo, inventory, intersection, trace):
    require(inventory["schema"] == "b3.packaging-blocker-disposition/1"
            and trace["schema"] == "private-executor-warm-trace/1", "unsupported evidence schema")
    head, tree = git(repo, "rev-parse", "HEAD"), git(repo, "rev-parse", "HEAD^{tree}")
    for ancestor in (inventory["head"], trace["head"]):
        require(subprocess.call(["git", "-C", str(repo), "merge-base", "--is-ancestor", ancestor, head]) == 0,
                "evidence head not ancestor of checkout")
    require(intersection["head"] == trace["head"] and intersection["tree"] == trace["tree"]
            and git(repo, "rev-parse", trace["head"] + "^{tree}") == trace["tree"],
            "trace/intersection binding mismatch")
    require(inventory["all471BlobIdsIdenticalBaseHeadTrace"] is True
            and inventory["actualDistinctReads"] == 471 and inventory["copyAdmittedReads"] == 207,
            "historical trace census mismatch")
    inputs = indexed(inventory["rows"])
    observed = indexed(intersection["rows"])
    events = indexed(trace["events"])
    scope = trace["summary"]["constructionAndWarm"]
    scope_paths = set(scope["paths"])
    require(len(scope_paths) == scope["distinctPaths"] == intersection["distinctExecutorConstructionAndWarm"]
            and scope_paths <= events.keys(), "executor scope census mismatch")
    require(inputs.keys() & scope_paths == observed.keys()
            and set(scope["priorOmittedIntersection"]) == observed.keys()
            and len(observed) == intersection["priorOmittedActualIntersection"]
            and len(inputs) - len(observed) == intersection["priorOmittedNotObserved"],
            "intersection membership mismatch")
    for path_key, digest_key in (("sourceRegistryPath", "sourceRegistryRawSha256"),
                                 ("rightsMatrixPath", "rightsMatrixRawSha256")):
        actual = safe_path(repo, inventory[path_key]).read_bytes()
        require(sha256(actual) == inventory[digest_key], "governing source/rights evidence drift")
    require(inventory["rightsMatrixReleaseAuthorized"] == "NO", "rights matrix disposition changed")
    # Working-tree COPY or dependency edits are not accepted as HEAD evidence.
    docker_path = "deploy/backend.Dockerfile"
    docker_bytes = safe_path(repo, docker_path).read_bytes()
    require(git(repo, "hash-object", docker_path) == git(repo, "rev-parse", "HEAD:" + docker_path),
            "COPY declaration differs from HEAD")
    sources = runtime_copy_sources(docker_bytes.decode())
    tracked = {}
    for item in subprocess.check_output(["git", "-C", str(repo), "ls-tree", "-rz", "HEAD"]).split(b"\0"):
        if item:
            meta, name = item.decode().split("\t", 1)
            mode, typ, blob = meta.split(" ")
            tracked[name] = (mode, typ, blob)
    rows = []
    groups = collections.defaultdict(collections.Counter)
    for path, r in sorted(inputs.items()):
        local = safe_path(repo, path).read_bytes()
        require(sha256(local) == r["sha256"] and len(local) == r["byteLength"],
                "historical dependency byte drift; fresh audit required")
        require(tracked.get(path) == ("100644", "blob", r["headBlobId"])
                and r["baseBlobId"] == r["headBlobId"] and r["historicalTraceBlobIdentical"] is True,
                "dependency Git blob drift")
        require(r["actualReadEvidence"]["missingFromRuntimeCopy"] is True
                and r["actualReadEvidence"]["exists"] is True
                and not any(copy_covers(source, path) for source in sources),
                "static COPY disposition changed; fresh audit required")
        rights = r["admission_rights_status"]
        require(rights in ("UNRESOLVED", "NO_EXPLICIT_POSITIVE_RIGHTS")
                and r["admissionDisposition"] == "NO_NEW_COPY_AUTHORIZED",
                "rights/admission disposition changed; do not reuse prior result")
        observed_row = observed.get(path)
        e = events[path] if observed_row else None
        if observed_row:
            require(observed_row["sha256"] == r["sha256"] and observed_row["byteLength"] == r["byteLength"]
                    and observed_row["classification"] == r["refinedClassification"]
                    and observed_row["admissionRightsStatus"] == rights,
                    "executor intersection evidence mismatch")
        kind = r["refinedClassification"]
        needed = CLASS_REQUIREMENTS[kind]
        withheld = "WITHHELD" in r["private_status"]
        observed_status = "OBSERVED_EXECUTOR_CONSTRUCTION_OR_WARM" if e else "NOT_OBSERVED_IN_THIS_EXECUTOR_SCOPE"
        # Literal-reference locations are historical metadata, not a complete consumer graph.
        # The actual trace is separate evidence; lack of a literal/trace edge never implies absence.
        row = {
            "path": path,
            "sha256": r["sha256"],
            "byteLength": r["byteLength"],
            "classification": kind,
            "purpose": r["role"],
            "sourceFamily": {"group": r.get("sourceGroup"), "registryIds": r["sourceRegistryIds"],
                             "witnessFamilies": r["witnessFamilies"], "sourceKinds": r["sourceKinds"]},
            "rightsStatus": rights,
            "rightsEvidence": r["rightsMatrixEvidence"],
            "sourceAuthentication": r["source_authentication"],
            "withheldMarker": withheld,
            "consumer": {"builder": r["actualReadEvidence"], "historicalLiteralReferences": r["literalReferenceLocations"],
                         "executor": {"phases": e["phases"], "methods": e["methods"], "callers": e["callers"]} if e else None},
            "buildRuntimeTestScope": {"canonicalBuilderRead": True, "executorObservation": observed_status,
                                      "staticCopyDeclared": False,
                                      "testRefs": ["backend/test/starRuntimePackaging.test.mjs: every registered V3 identity derives from only the image-admitted files",
                                                   "backend/test/v3PublicGateway.test.mjs: declared production image data supports canonical checks and real released-fixture execution; missing input withholds"]},
            "disposition": "NO_NEW_COPY_AUTHORIZED; NO_REMOVAL_PROVEN",
            "minimumUnblockEvidence": needed,
        }
        rows.append(row)
        g = groups[kind]
        g["paths"] += 1
        g["bytes"] += r["byteLength"]
        g[rights] += 1
        g["executorObserved"] += bool(e)
        g["executorNotObserved"] += not bool(e)
        g["withheldMarkedSubset"] += withheld
    counts = collections.Counter(row["rightsStatus"] for row in rows)
    require(len(rows) == inventory["uniqueMissingCopyPaths"] == 264
            and dict(counts) == inventory["rightsStatusCounts"] == {"UNRESOLVED": 164, "NO_EXPLICIT_POSITIVE_RIGHTS": 100},
            "historical rights census mismatch")
    require(sum(row["withheldMarker"] for row in rows) == inventory["withheldFlaggedPathCount"] == 38,
            "withheld subset census mismatch")
    require(len(observed) == 114 and len(rows) - len(observed) == 150
            and sum(row["byteLength"] for row in rows if row["consumer"]["executor"]) == intersection["bytesOfObservedOmittedInputs"],
            "actual executor intersection census mismatch")
    require(dict(collections.Counter(row["classification"] for row in rows)) == inventory["refinedClassCounts"],
            "refined classification census mismatch")
    summary = {
        "schema": "b3.r39-dependency-summary/1",
        "checkoutCommit": head, "checkoutTree": tree, "historicalInventoryHead": inventory["head"],
        "executorTraceHead": trace["head"], "historicalCanonicalReads": 471, "missingCopyDeclarations": 264,
        "currentOmittedPathsByteAndBlobVerified": len(rows), "executorObserved": len(observed),
        "executorNotObserved": len(rows) - len(observed), "withheldMarkedSubset": 38,
        "rightsStatusCounts": dict(counts), "groups": [
            {"classification": kind, **dict(sorted(group.items())), "minimumUnblockEvidence": CLASS_REQUIREMENTS[kind]}
            for kind, group in sorted(groups.items())
        ],
        "realRuntimePathRemovalsProven": 0, "newAdmissionsProven": 0,
        "staticCopyClosure": "INCOMPLETE",
        "independentRealLoaderAndTrustParity": "BLOCKED_UNACCEPTED_TRUST_OR_RIGHTS_PROJECTION",
        "docker": "NOT_RUN_DOCKER_DEFERRED",
        "scope": "Historical private read evidence rechecked against exact checkout, not new complete tracing, rights adjudication, package admission or runtime proof. Unobserved does not mean removable.",
    }
    return rows, summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", required=True, type=pathlib.Path)
    parser.add_argument("--inventory", required=True, type=pathlib.Path)
    parser.add_argument("--intersection", required=True, type=pathlib.Path)
    parser.add_argument("--trace", required=True, type=pathlib.Path)
    parser.add_argument("--private-out", required=True, type=pathlib.Path,
                        help="New non-symlink directory outside repository. Contains private graph, CSV and safe aggregate summary.")
    args = parser.parse_args()
    repo, output = args.repo.resolve(), args.private_out.resolve()
    require(not output.is_relative_to(repo) and not args.private_out.exists()
            and not args.private_out.is_symlink() and output.parent.is_dir(),
            "private output must be a new directory outside checkout")
    require(subprocess.run(["git", "-C", str(output.parent), "rev-parse", "--is-inside-work-tree"],
                           capture_output=True).returncode != 0,
            "private evidence output may not be inside another Git worktree")
    paths = [args.inventory, args.intersection, args.trace]
    raw = [p.read_bytes() for p in paths]
    rows, summary = reconcile(repo, *(json.loads(data) for data in raw))
    summary["privateEvidenceSha256"] = {name: sha256(data) for name, data in zip(("inventory", "intersection", "trace"), raw)}
    output.mkdir(mode=0o700)
    (output / "dependency-graph.private.json").write_text(json.dumps({
        "schema": "b3.r39-dependency-graph/1", "summary": summary, "rows": rows
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with (output / "dependency-graph.private.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows({k: json.dumps(v, ensure_ascii=False, sort_keys=True) if isinstance(v, (dict, list)) else v
                          for k, v in row.items()} for row in rows)
    (output / "summary.json").write_text(json.dumps(summary, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print("R39 dependency graph: 264 verified omitted paths, 114 observed, 150 unobserved; zero admissions/removals; static COPY closure INCOMPLETE.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as exc:
        print(f"R39 dependency audit invalid: {type(exc).__name__}: {exc}", file=sys.stderr)
        sys.exit(1)
