# U.S. High-School Geometry one-pagers

Route: `#/us-geometry`, linked from Ready-Made Resources and Teacher Guide. Forty static topic sheets, 264 questions, across seven sections. Each student PDF is exactly one US Letter page at 11pt question prose. Four-question diagram sheets allow larger figures; text-based sheets contain eight questions. Students work on separate paper. Teacher packs include answers, explicit working and advisory points. The Complete PDF contains all student sheets followed by all teacher solutions, with bookmarks.

The collection uses Common Core HSG as a scope reference, not a claim of exhaustive state-specific or exam-board alignment. Optional Extensions are labelled in the page and data; teachers choose their local course topics. These include non-right-triangle trigonometry, parabolas, additional circle construction practice and probability/counting. No official textbook/exam material was copied. Content is original Kaizen authoring or adapted from our own topic banks, with provenance per pack and worksheet-generator selections recorded.

The source contains conceptual reasoning, direct/reverse numerical work, counterexamples, proof, constructions, coordinate arguments and modeling. Existing topic banks and current diagram generators are reused. The set does not create accounts, record student work, or add database tables.

Build using the established bundled Python runtime with ReportLab/pypdf/pdfplumber/Pillow, and Node with jsdom/MathJax. Set `KAIZEN_PACK_NODE_MODULES` to the shared dependency directory.

1. `python scripts/us-geometry/author.py`
2. `node scripts/us-geometry/export.cjs`
3. Set `KAIZEN_PACK_SOURCE=data/us-geometry/library.json`, `KAIZEN_PACK_ASSETS=tmp/pdfs/us-geometry-assets`, `KAIZEN_PACK_OUTPUT=tmp/pdfs/us-geometry-prepared.json`, `KAIZEN_PACK_ERRORS=tmp/pdfs/us-geometry-errors.json`, `KAIZEN_PACK_STRICT_TEX=1`; run `node scripts/pack-library/prepare.cjs`.
4. `python scripts/us-geometry/build.py`
5. `python scripts/us-geometry/qa.py`
6. `python scripts/ready-made-resources/build-complete.py us-geometry`
7. `node tests/us-geometry.test.cjs`
8. `node scripts/marketing/build.cjs`

QA verifies all 80 individual PDFs (160 pages): page sizes/counts, hashes, question numbering, text bounds, unsupported notation, permission footer and point totals. All pages are rendered, with contact sheets for student review. Mathematical checks cover representative newly authored calculations and existing generator regression tests; this does not replace independent editorial review of every proof rubric. Each teacher question retains its complete worked explanation.
