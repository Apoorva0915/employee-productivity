# External Dependency Map

A **Bolt** is one build pass over a piece of the work that ends in something that runs.

| Dependency | Owner | Lead time | Blocks | Slip mitigation |
|---|---|---|---|---|
| Local PostgreSQL through Docker Compose | This project | Minutes | B1 through B5 | Use the existing Compose database on host port 5440 |
| Existing Gemini credential | This project's existing configuration | Already configured | B5 advisor draft | Tests mock Gemini. If Gemini is unavailable, the advisor says the draft is unavailable and the matcher stays usable |

No other outside team hand-off blocks this delivery. [Q5]

## Assumptions & Open Questions

None.
