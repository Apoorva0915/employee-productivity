# Reliability Requirements — u1-access-personas

| ID | Requirement |
|---|---|
| NFR5.1 | A persona change or ownership reassignment and its audit entry succeed or fail together. |
| NFR5.2 | When the database fails, `getAccessContext`, `authorizePage`, and `authorizeProject` throw `AccessUnavailableError`. Later units map that failure to 503 and do not grant access. The agreed `AccessDecision` result stays 401 or 403 for a refused decision. [Q2] |
| NFR5.3 | Local recovery is a manual return to an earlier commit and a locally restored database. |

## Assumptions & Open Questions

None.
