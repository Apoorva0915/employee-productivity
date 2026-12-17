# Risk and Sequencing Rationale

## Heuristic

**Mix [Q1 D]** + **light WSJF [Q2 B]** (Reinertsen / SAFe-style: value, time criticality, and risk reduction against job size, scored High/Med/Low rather than full numeric).

- Early Bolts reduce **auth/RBAC risk** (biggest worry [Q6 A]) before feature depth.
- After the security spine and tasks, **reminders/digests** and **summaries** compete on value; light WSJF puts digests slightly ahead when email is the sharper product gap vs narrative fallback, but they may run **in parallel** [Q4 B].
- **Ops** is small and independent — schedule early in parallel with B1 so health exists for demos.

Walking skeleton ceremony is **off**; we do not claim B1 is a Cockburn walking skeleton checkpoint.

## Light WSJF (H/M/L)

| Bolt | Biz value | Time criticality | Risk reduction | Size | Priority read |
|------|-----------|------------------|----------------|------|---------------|
| B1 Security spine | H | H | H | L–M (bundled) | Highest — ship first |
| B2 Tasks | H | H | M | M | Next — core daily value |
| B3 Reminders & digests | H | M | H (blast radius) | M | High — after tasks; ∥ B4 |
| B4 Summaries | M | M | M (Bedrock) | M | High — after tasks; ∥ B3 |
| B5 Ops | M | M | L–M | S | Parallel with B1 |

## DAG respect

| Bolt | Depends on (Units ready) | Deviation from pure topo? |
|------|--------------------------|---------------------------|
| B1 | none (u1,u2) | None |
| B2 | B1 (u2,u1) | None |
| B3 | B2 (u3) + B1 | None; u5 after u4 inside Bolt |
| B4 | B2 + B1 | None |
| B5 | none | None — parallel with B1 is DAG-legal |

No Bolt requires a Unit before its DAG predecessors exist.

## Risks addressed early

1. Soft auth / open POC visibility → B1 first  
2. Digest blast → B3 with privileged job contract  
3. Bedrock outage → B4 fallback acceptance  
4. External lag (IdP, SMTP, Bedrock) → mapped in `external-dependency-map.md`
