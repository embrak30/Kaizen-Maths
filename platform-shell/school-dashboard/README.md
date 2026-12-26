# School Lens — local school-data prototype

A standalone, dependency-free dashboard. Open `index.html` directly or serve this repository with `python3 -m http.server 4173` and visit http://127.0.0.1:4173/school-dashboard/.

Includes 80 deterministic fictional pupils, Veracross-style enrolment/attendance records, MAP-style Reading and Mathematics assessments over three windows, missing assessments, searchable and sortable student lists, combined filters, student profiles, RIT charts, cohort comparisons, and CSV downloads.

All data is generated in app.js. No external libraries, network calls, storage, accounts, or real vendor connections. Source downloads are illustrative internal schemas, not actual vendor export formats. Percentiles and growth targets are synthetic and must not be interpreted as NWEA norms or projections. Current year groups are a demo snapshot, not historical enrolment records.

This is not a production system. Do not load real pupil data. Before production, implement school SSO, server-enforced permissions, approved data handling/retention, secure imports, ID crosswalks, historical enrolment, vendor metric definitions, audit trails, backup and restore, and query validation. Natural-language AI is deliberately outside this first prototype; filters and calculations are deterministic.
