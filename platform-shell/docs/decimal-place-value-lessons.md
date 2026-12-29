# Decimals: place-value calculation lessons

Three linked sequences appear in **Ready-to-Teach Lessons → Decimals · Place-value Lessons** and the Numbers catalogue, under the existing trial/membership access arrangements.

## Routes and coverage

- `#/classroom/decimal-lesson`: decimal addition and subtraction, aligned place values, placeholder zeros, column exchanges and exchanges across zero. Includes one-, two- and three-decimal-place inputs, mixed practice and a comparison addressing last-digit alignment.
- `#/classroom/decimal-product-lesson`: multiplying by a whole number, two decimal factors, products below one, additional place-value parts and a rectangular-area application. A partial-products table connects each digit's actual value to an exact sum and the scaled integer product.
- `#/classroom/decimal-division-lesson`: decimal dividends, decimal divisors, common scaling, long division, a remainder carried into tenths and whole quantities divided by a decimal length. Examples have exact terminating quotients; recurring decimals and rounding are outside this first unit.

## Student-facing delivery

The written question appears before a diagram. Addition/subtraction reveal the chart, first operand, aligned second operand, placeholders and unknown result separately. Each column focus, exchange and result digit has its own click. Subtraction follows every exchange through intervening zero columns. Original digits remain visible with changed values above; a purple arrow and counters identify the exchange.

Multiplication partitions each factor by actual digit value. The place-value products table reveals a prediction, a product unit count (such as 18 tenths), and its renamed value (1.8) on separate clicks, then combines partial products one at a time. This is a multiplication table, not a geometrically scaled area diagram. The integer product and its renaming provide a final place-value connection.

Division scales both numbers by the same power of ten when the divisor is decimal. The place-value boundary stays fixed while digits change columns. Long division separates reading a partial dividend, choosing a quotient digit, multiplying back and subtracting. A separate reveal aligns the quotient's decimal point, and placeholder zeros are added only as needed. Remainders are not revealed by the earlier quotient-choice step.

Teacher notes, notebook key ideas, lesson map, Start/Back/Next, diagram enlargement and full screen are retained through the established lesson shell. Guidance is separate from the projected explanation. Students reason and work on paper; no online grading, pupil response collection, database or payment changes are introduced.

## Fresh practice

Each activity provides three reproducible problems, with separate hidden diagrams and answers. New questions generates fresh values; Original questions restores the selected set. Place-value working opens the exact generated problem in a dialog with Next, Back, Replay and Problem first. The third question uses a length, capacity, area or grouping context. Inputs vary between one, two and three decimal places. Division cases are constructed from a known terminating quotient, so generated working does not silently round or truncate an answer.

## Safeguards and verification

- Decimal inputs are represented as integer digits plus a decimal-place count.
- Addition/subtraction align exact scaled integers; products retain exact decimal scales.
- Division checks that the reduced denominator has only factors 2 and 5, then generates all needed quotient digits.
- Quotient/operand scaling is exact; only common scaling preserves a quotient.
- No negative subtraction results or division by zero are generated.
- Local KaTeX renders mathematical expressions; diagrams use the local mathematical font.
- Reduced-motion preferences are respected. Lesson-specific styles preserve existing tools.

`tests/decimal-lessons.test.cjs` independently cross-checks arithmetic using BigInt rational identities, checks individual exchanges and unrevealed division remainders, verifies 240 seeded mixed sets and their diagrams, and traverses each selected lesson. Browser checks cover every reveal, SVG label bounds, hidden answers/models, exact working dialogs, fresh/original controls and desktop/mobile layouts. Deployment is separate from the local build.

## Context pictures

The selected addition starter uses ribbon lengths and the selected subtraction exchange example uses a water quantity, with their original operands and calculations preserved. The rectangular-mat multiplication and ribbon-division examples also have matching pictures. In fresh practice, only the real-world third question receives a ribbon, water tank or mat illustration; the two abstract calculations remain picture-free.

Images are compact beside the question during working, with a larger version on the initial question. They do not replace or resize the place-value chart, products table or division algorithm. Measurements and answers remain live mathematics. Shared assets and their full generation prompts are documented in `tools/_shared/lesson-pictures/assets/README.md`; no remote image hosting is required.
