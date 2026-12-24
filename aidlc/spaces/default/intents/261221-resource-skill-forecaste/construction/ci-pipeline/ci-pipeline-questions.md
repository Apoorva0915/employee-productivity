# CI Pipeline Questions

## Q1. [Pipeline] Which CI tool should run the checks for this repository?

No CI pipeline is present. The repository remote is GitHub. Delivery stays manual and local, and this question is only about where the checks run.

A. GitHub Actions, with the workflow stored in `.github/workflows/ci.yml`.
B. AWS CodePipeline with CodeBuild.
C. Jenkins.
D. No CI tool. Keep only the local commands.
X. Other (please specify)

[Answer]: A. GitHub Actions, with the workflow stored in `.github/workflows/ci.yml`.

## Q2. [Pipeline] Which branch strategy should the CI checks follow?

The team integrates on `main`. Finished work reaches `main` by pull request.

A. Run the checks on pull requests into `main` and on pushes to `main`.
B. Use GitFlow, with a long-lived `develop` branch and checks only on `develop`.
C. Run the checks only after a direct push to `main`, with no pull-request checks.
X. Other (please specify)

[Answer]: A. Run the checks on pull requests into `main` and on pushes to `main`.

## Q3. [Pipeline] Which quality gates must pass before a change can merge?

Build and Test recorded `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run db:migrate`. The team keeps the suite green and sets no numeric coverage floor. ESLint is installed, but no ESLint configuration file is present, and `next lint` stops to ask how to configure ESLint.

A. Require the type check, the full test suite, the production build, and Prisma migrations against a CI PostgreSQL service. Keep no numeric coverage floor. Do not gate on `next lint` until an ESLint configuration file exists.
B. Require those commands and also require `next lint` and 80 percent line coverage.
C. Require only `npm test`.
X. Other (please specify)

[Answer]: A. Require the type check, the full test suite, the production build, and Prisma migrations against a CI PostgreSQL service. Keep no numeric coverage floor. Do not gate on `next lint` until an ESLint configuration file exists.

## Q4. [Pipeline] Which artifact repository should store the build output?

Delivery is manual and local. There is no staging or production environment, and no container image or package is published.

A. No artifact repository. The local production build is the delivery artifact.
B. Publish a container image to Amazon ECR.
C. Publish the Next.js build output to Amazon S3.
X. Other (please specify)

[Answer]: A. No artifact repository. The local production build is the delivery artifact.
