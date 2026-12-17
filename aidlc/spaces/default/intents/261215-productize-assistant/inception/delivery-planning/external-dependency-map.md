# External Dependency Map

Items outside the Construction codebase that can hold up a Bolt [Q5 A,B,C].

| Dependency | Owner / source | Lead time (pilot guess) | Blocks Bolt | Slip mitigation |
|------------|----------------|-------------------------|-------------|-----------------|
| SSO IdP app registration (Cognito or OIDC) | Pilot AWS / IdP admin | Days | B1 SSO stories (US1.3) | Ship local auth + lockout first; feature-flag SSO until creds exist |
| Real email SMTP or SES | Pilot ops / AWS | Hours–days | B3 live digest AC | Keep injectable sender; accept job+ReminderRun with test injector until SMTP ready |
| AWS Bedrock model access / region | AWS account | Hours–days | B4 narrative | Counts + `bedrockError` banner already in AC; mock invoker in tests |
| PostgreSQL via Docker Compose | Local / pilot host | Minutes | All data Bolts | Document port 5440; health check in B5 |

No other gated external team hand-offs identified for this release.
