# Implementation Matrix

| Area | Canonical owner | Key invariant | Skills |
|---|---|---|---|
| Product scope | Product brief | Testable acceptance criteria | product-planning, project-orchestration |
| Current exam facts | Exam profile registry | Source + effective date + last verified | evidence-based-research, usmle-interface-audit, exam-profile-configuration |
| Active exam UX | Exam screen components | Question-first, no premature feedback | exam-center-ux-design, interaction-design |
| Question data | Canonical bank schema | Preserve raw + normalized + reviewed variants | question-bank-schema, question-bank-ingestion, question-bank-data-quality |
| Session state | Exam engine | Deterministic transitions and timer | exam-session-engine |
| Grading | Grading policy | No guessing; denominator explicit | grading-review-engine |
| Reports | Derived analytics | Attempts immutable, sample sizes shown | performance-analytics |
| Persistence | IndexedDB repository | Backup/restore and recovery | persistence-backup, browser-storage-sync |
| Platform | Capability matrix | Feature detect; actual device test | pwa-ios-compatibility, responsive-ui |
| Release | CI/deploy pipeline | Test + backup + rollback | test-engineering, replit-deployment, release-migration |
