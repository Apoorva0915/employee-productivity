# Reliability Design — u1-access-personas

**Upstream:** `reliability-requirements.md`, `functional-spec.md`.

## Consistency

A persona change or ownership reassignment and its audit entry run in one Prisma transaction. That transaction locks the affected user and ownership rows so a Project Manager who still owns projects cannot be cleared or changed. `createOwnership` locks the affected user row in the same way. If either write fails, the transaction rolls back. [NFR5.1]

## Failure modes

| Failure | Design |
|---|---|
| Database failure in `getAccessContext`, `authorizePage`, `authorizeProject`, `landingPath`, or `listOwnedProjectIds` on a forecaster route or forecaster page | Throw `AccessUnavailableError`. The caller returns 503 and does not grant access. [NFR5.2] |
| Failure of `landingPath` on the existing login, registration, or SSO callback | The existing sign-in still completes and lands on Tasks. |
| Failure of the access-context load on an existing productivity page | That productivity page still shows, without the forecaster header context. |
| Activity provider failure inside `authorizeProject` | Throw `AccessUnavailableError`. The caller returns 503. |
| Failed write | No automatic retry. The previous saved data remains. |
| Local data loss | Manual return to an earlier commit and a locally restored database. [NFR5.3] |
