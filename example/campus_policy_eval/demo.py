"""Evaluate source selection for time- and audience-sensitive Chinese policy questions."""
import argparse
import json
import re
import sqlite3
from datetime import date
from pathlib import Path


def tokens(text):
    result = []
    for term in re.findall(r"[\u3400-\u9fff]+|[a-z0-9]+", text.lower()):
        if term[0].isascii() or len(term) == 1:
            result.append(term)
        else:
            result.extend(term[i:i + 2] for i in range(len(term) - 1))
    return result


def create_index(db, documents):
    db.execute("CREATE VIRTUAL TABLE policy USING fts5(doc_id UNINDEXED, title, body)")
    db.executemany("INSERT INTO policy VALUES (?, ?, ?)", [
        (d["id"], " ".join(tokens(d["title"])), " ".join(tokens(d["text"]))) for d in documents
    ])


def recall(db, catalog, question):
    words = list(dict.fromkeys(tokens(question)))
    if not words:
        return []
    expression = " OR ".join(f'"{word}"' for word in words)
    rows = db.execute("SELECT doc_id FROM policy WHERE policy MATCH ? "
                      "ORDER BY bm25(policy, 0, 2, 1), doc_id", (expression,))
    return [{"id": catalog[key]["chunk_id"], "document_id": key, "content": catalog[key]["text"]}
            for (key,) in rows]


def applicable(chunks, catalog, audience, as_of):
    selected = []
    for chunk in chunks:
        doc = catalog.get(chunk["document_id"])
        if doc is None or doc["audience"] != audience:
            continue
        if date.fromisoformat(doc["from"]) > as_of:
            continue
        if doc["until"] and as_of >= date.fromisoformat(doc["until"]):
            continue
        selected.append(chunk)
    return selected


def first_id(chunks):
    return chunks[0]["id"] if chunks else None


def evaluate(db, catalog, cases):
    records = []
    for case in cases:
        candidates = recall(db, catalog, case["question"])
        selected = applicable(candidates, catalog, case["audience"], date.fromisoformat(case["as_of"]))
        records.append({"id": case["id"], "expected": case["expected"],
                        "baseline": first_id(candidates), "filtered": first_id(selected)})
    totals = {}
    for label, rows in (("answerable", [r for r in records if r["expected"]]),
                        ("no_evidence", [r for r in records if r["expected"] is None])):
        totals[label] = {"total": len(rows), **{
            key: sum(r[key] == r["expected"] for r in rows) for key in ("baseline", "filtered")}}
    return {"counts": totals, "cases": records}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fixture", type=Path, default=Path(__file__).with_name("fixture.json"))
    parser.add_argument("--question", help="Query the local Chinese BM25 index")
    parser.add_argument("--response", type=Path, help="Replay a saved /retrieval JSON response")
    parser.add_argument("--audience")
    parser.add_argument("--as-of", type=date.fromisoformat)
    args = parser.parse_args()
    probe = args.question is not None or args.response is not None
    if args.response and args.question:
        parser.error("use either --response or --question")
    if probe and (not args.audience or not args.as_of):
        parser.error("supply --audience and --as-of")
    if not probe and (args.audience or args.as_of):
        parser.error("supply --question or --response")
    fixture = json.loads(args.fixture.read_text(encoding="utf-8"))
    catalog = {d["id"]: d for d in fixture["documents"]}
    with sqlite3.connect(":memory:") as db:
        if args.response:
            payload = json.loads(args.response.read_text(encoding="utf-8-sig"))
            if payload.get("code") != 0:
                parser.error("retrieval response was unsuccessful")
            chunks = payload["data"]["chunks"]
        else:
            create_index(db, fixture["documents"])
            if not probe:
                result = evaluate(db, catalog, fixture["cases"])
                print(json.dumps(result, ensure_ascii=False, indent=2))
                return int(any(r["expected"] != r["filtered"] for r in result["cases"]))
            chunks = recall(db, catalog, args.question)
        selected = applicable(chunks, catalog, args.audience, args.as_of)
        result = {"top_evidence": selected[0] if selected else None}
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
