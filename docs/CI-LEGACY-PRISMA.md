# Retained Prisma verification

[Retained Prisma Verification](../.github/workflows/retained-prisma-verification.yml)
complements local verification for draft pull requests targeting `develop` or a
`feat/rrhh-base-*` base branch. It leaves the existing CI workflow and `CI Success`
merge gate unchanged. It does not waive coverage or npm audit, verify E2E flows or
external providers, or deploy anything.

The job uses Node 24 and runs `npm ci`, applies the checked-in Prisma migrations
to a fresh PostgreSQL 16 service, explicitly generates Prisma Client, then runs
lint, typecheck, the full unit suite, and a production Next.js build. The migration
URL is scoped to that step and reaches only the job's disposable loopback service.
The build uses reserved `.invalid` endpoints, fake settings, and local font mocks;
it does not start a production server or use repository secrets.

A direct push to `develop` does not start this workflow. Open or update a draft
pull request targeting `develop`, then open its **Checks** tab and select
**Retained Prisma Verification / Verify retained Prisma**. Check that the run is
for the current PR head. A missing or skipped check is not a pass; check the
base branch and Actions permissions before investigating the job itself.

For local verification, use a clean checkout with no environment files or inherited
provider credentials and a **fresh disposable** PostgreSQL 16 instance bound to
loopback. Follow the workflow commands and step-scoped settings, adapting only the
migration URL to your disposable instance and using a temporary directory in place
of `RUNNER_TEMP`. If `prisma migrate deploy` fails on the empty database, report the
failing migration; do not bypass it with a schema push, seeding, or a shared database.
