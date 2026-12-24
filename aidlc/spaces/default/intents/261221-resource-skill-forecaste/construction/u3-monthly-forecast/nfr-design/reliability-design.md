# Reliability Design — u3-monthly-forecast

**Upstream:** `reliability-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Transactions

Forecast authorizes a change, then writes the forecast change and calls the audit append in the same transaction. A failed save leaves the previous draft and writes no audit entry. [NFR5.1, NFR5.7]

## Database failure

A forecast read that cannot reach the database returns 503 and no forecast data. A write returns 503, leaves the previously saved draft unchanged, and writes no audit entry. [NFR5.2]

## Idempotent submit and seed

Submitting the same draft twice returns the already submitted month and does not create a second submitted version. [NFR5.3]
Reseeding does not duplicate the demo submission and does not move it onto the new first month. [NFR5.4]

## Assumptions & Open Questions

None.
