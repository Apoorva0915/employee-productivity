# Reliability Design — u2-projects-baseline

**Upstream:** `reliability-requirements.md`, `functional-spec.md`.

## Consistency

The demo seed creates technologies, skill suggestions, adjacency pairs, Phoenix, and its baseline in the seed transaction. If that write fails, those new records roll back. An existing record is left unchanged. The seed does not move the demo submission. [NFR5.1]

This unit performs no forecast write and writes no audit entry. [NFR5.7]

## Failure modes

| Failure | Design |
|---|---|
| Database failure on a project read | Return 503 and no project data. Do not show an empty list. [NFR5.2] |
| Month-status contribution absent | Show each forecast-window month as Not started and still load the page. [NFR5.3] |
| Activity provider failure | Access treats the failure as unavailable. The project route returns 503. |
| Local data loss | Manual return to an earlier commit and a locally restored database. [NFR5.4] |
