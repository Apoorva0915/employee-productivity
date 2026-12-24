"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AccessContext, AdvisorDraft, AdvisorRunView, MatcherResult } from "@/lib/forecaster/types";
import { ConfirmationDialog, FeedbackBanner, formatMonth } from "./shared";

type MatcherState = "loading" | "ready" | "empty" | "error";
type DraftUiState = "idle" | "drafting" | "review" | "unavailable";

function labelText(label: string): string {
  return label.charAt(0) + label.slice(1).toLowerCase();
}

export function AdvisorScreen({ access }: { access: AccessContext }) {
  const [matcher, setMatcher] = useState<MatcherResult | null>(null);
  const [matcherState, setMatcherState] = useState<MatcherState>("loading");
  const [draftState, setDraftState] = useState<DraftUiState>("idle");
  const [run, setRun] = useState<AdvisorRunView | null>(null);
  const [editing, setEditing] = useState(false);
  const [editedDraft, setEditedDraft] = useState<AdvisorDraft | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const [rateLimitMessage, setRateLimitMessage] = useState<string | null>(null);
  const [decisionError, setDecisionError] = useState<string | null>(null);

  const windowMonths = access.forecastWindow.months;

  const loadMatcher = useCallback(async () => {
    setMatcherState("loading");
    try {
      const res = await fetch("/api/forecaster/matcher");
      if (res.status === 401) {
        window.location.href = "/login?next=%2Fadvisor";
        return;
      }
      if (!res.ok) {
        setMatcherState("error");
        return;
      }
      const body = (await res.json()) as MatcherResult;
      setMatcher(body);
      const empty =
        body.pairs.length === 0 &&
        body.leftoverReleases.length === 0;
      setMatcherState(empty ? "empty" : "ready");
    } catch {
      setMatcherState("error");
    }
  }, []);

  useEffect(() => {
    void loadMatcher();
  }, [loadMatcher]);

  const allAllocated = useMemo(() => {
    if (!matcher) return false;
    return matcher.pairs.length > 0 && matcher.leftoverReleases.length === 0;
  }, [matcher]);

  const startDraft = useCallback(async () => {
    setRateLimitMessage(null);
    setDraftState("drafting");
    setDecisionError(null);
    try {
      const res = await fetch("/api/forecaster/advisor/runs", { method: "POST" });
      if (res.status === 429) {
        const problem = (await res.json()) as { detail?: string };
        setRateLimitMessage(
          problem.detail ?? "You can start 5 advisor runs in 10 minutes. Try again later.",
        );
        setDraftState("idle");
        return;
      }
      if (!res.ok) {
        setDraftState("unavailable");
        setRun(null);
        return;
      }
      const body = (await res.json()) as AdvisorRunView;
      setRun(body);
      setEditedDraft(body.draft);
      setEditing(false);
      setDraftState(body.status === "PENDING_REVIEW" && body.draft ? "review" : "unavailable");
    } catch {
      setDraftState("unavailable");
    }
  }, []);

  const postDecision = useCallback(
    async (decision: "ACCEPTED" | "ACCEPTED_WITH_EDITS" | "REJECTED") => {
      if (!run) return;
      setDecisionError(null);
      const res = await fetch(`/api/forecaster/advisor/runs/${run.id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          ...(decision === "ACCEPTED_WITH_EDITS" ? { editedDraft } : {}),
        }),
      });
      if (res.status === 400) {
        const problem = (await res.json()) as { detail?: string };
        setDecisionError(problem.detail ?? "Draft contains personal data");
        return;
      }
      if (!res.ok) {
        setDecisionError("Decision could not be recorded");
        return;
      }
      const body = (await res.json()) as AdvisorRunView;
      setRun(body);
      setEditing(false);
      setDraftState("idle");
    },
    [run, editedDraft],
  );

  const draftDirty =
    editing &&
    editedDraft &&
    run?.draft &&
    JSON.stringify(editedDraft) !== JSON.stringify(run.draft);

  return (
    <div className="forecaster-screen" data-testid="advisor-screen">
      <header className="forecaster-screen-header">
        <h1>Reskill vs hire advisor</h1>
        <p className="forecaster-lead">
          Skill matcher for submitted forecasts and an AI draft recommendation for review.
        </p>
      </header>

      {matcherState === "loading" ? <FeedbackBanner kind="loading" message="Loading matcher…" /> : null}
      {matcherState === "error" ? (
        <FeedbackBanner
          kind="error"
          message="The matcher could not be loaded."
          onRetry={() => void loadMatcher()}
          retryTestId="advisor-matcher-retry"
        />
      ) : null}
      {matcherState === "empty" ? (
        <FeedbackBanner kind="empty" message="There is no submitted data." testId="advisor-empty" />
      ) : null}

      {matcherState === "ready" && matcher ? (
        <section data-testid="advisor-matcher-data" aria-labelledby="matcher-heading">
          <h2 id="matcher-heading">Matcher result</h2>
          {windowMonths.map((month) => (
            <div key={month} data-testid={`advisor-month-${month}`}>
              <h3>{formatMonth(month)}</h3>
              <ul>
                {matcher.pairs
                  .filter((pair) => pair.demand.month === month)
                  .map((pair, index) => (
                    <li key={`${pair.demand.projectId}-${index}`} data-testid="advisor-pair">
                      {pair.demand.role} · {pair.demand.technologyId} · qty {pair.quantity} ·{" "}
                      {labelText(pair.label)}
                      {pair.source ? ` · from ${pair.source.technologyId}` : ""}
                      {pair.effortDays != null ? ` · ${pair.effortDays}d` : ""}
                      {pair.difficulty ? ` · ${pair.difficulty}` : ""}
                      <div data-testid="advisor-skills">{pair.demand.skills}</div>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {matcher.leftoverReleases.length > 0 ? (
            <div data-testid="advisor-leftovers">
              <h3>Leftover releases</h3>
              <ul>
                {matcher.leftoverReleases.map((entry, index) => (
                  <li key={`${entry.projectId}-${index}`}>
                    {entry.role} · {entry.technologyId} · qty {entry.quantity}
                    <div data-testid="advisor-leftover-skills">{entry.skills}</div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {allAllocated ? (
            <p data-testid="advisor-all-allocated">Every released person is allocated.</p>
          ) : null}
        </section>
      ) : null}

      <section className="forecaster-advisor-actions" aria-labelledby="advisor-draft-heading">
        <h2 id="advisor-draft-heading">Advisor draft</h2>
        {draftState === "drafting" ? (
          <FeedbackBanner kind="loading" message="Preparing advisor draft…" testId="advisor-drafting" />
        ) : null}
        {rateLimitMessage ? (
          <FeedbackBanner kind="error" message={rateLimitMessage} testId="advisor-rate-limit" />
        ) : null}
        {draftState === "unavailable" ? (
          <FeedbackBanner
            kind="error"
            message="The advisor draft is unavailable."
            onRetry={() => void startDraft()}
            retryLabel="Try again"
            retryTestId="advisor-draft-retry"
          />
        ) : null}

        {draftState === "review" && run?.draft ? (
          <div data-testid="advisor-draft-review">
            <p>{run.label}</p>
            <p>Pending review. This draft is not used until it is accepted.</p>
            {!editing ? (
              <>
                <p data-testid="advisor-draft-summary">{run.draft.summary}</p>
                <ul>
                  {run.draft.recommendations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <ul>
                  {run.draft.trainingOutline.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            ) : (
              <div data-testid="advisor-draft-edit">
                <p>Do not include personal data in the edited draft.</p>
                <label>
                  Summary
                  <textarea
                    data-testid="advisor-edit-summary"
                    value={editedDraft?.summary ?? ""}
                    onChange={(event) =>
                      setEditedDraft((current) =>
                        current ? { ...current, summary: event.target.value } : current,
                      )
                    }
                  />
                </label>
                <label>
                  Recommendations
                  <textarea
                    data-testid="advisor-edit-recommendations"
                    value={(editedDraft?.recommendations ?? []).join("\n")}
                    onChange={(event) =>
                      setEditedDraft((current) =>
                        current
                          ? {
                              ...current,
                              recommendations: event.target.value
                                .split("\n")
                                .map((item) => item.trim())
                                .filter(Boolean),
                            }
                          : current,
                      )
                    }
                  />
                </label>
                <label>
                  Training outline
                  <textarea
                    data-testid="advisor-edit-training"
                    value={(editedDraft?.trainingOutline ?? []).join("\n")}
                    onChange={(event) =>
                      setEditedDraft((current) =>
                        current
                          ? {
                              ...current,
                              trainingOutline: event.target.value
                                .split("\n")
                                .map((item) => item.trim())
                                .filter(Boolean),
                            }
                          : current,
                      )
                    }
                  />
                </label>
              </div>
            )}
            {decisionError ? <p role="alert">{decisionError}</p> : null}
            <div className="forecaster-actions">
              <button
                type="button"
                data-testid="advisor-draft-recommendation"
                onClick={() => void startDraft()}
              >
                Draft recommendation
              </button>
              <button
                type="button"
                data-testid="advisor-edit-draft"
                onClick={() => {
                  setEditing(true);
                  setEditedDraft(run.draft);
                }}
                disabled={editing}
              >
                Edit draft
              </button>
              <button
                type="button"
                data-testid="advisor-accept"
                disabled={editing || Boolean(draftDirty)}
                onClick={() => void postDecision("ACCEPTED")}
              >
                Accept
              </button>
              <button
                type="button"
                data-testid="advisor-accept-edits"
                disabled={!draftDirty}
                onClick={() => void postDecision("ACCEPTED_WITH_EDITS")}
              >
                Accept with edits
              </button>
              <button type="button" data-testid="advisor-reject" onClick={() => setConfirmReject(true)}>
                Reject
              </button>
            </div>
          </div>
        ) : (
          <div className="forecaster-actions">
            <button
              type="button"
              data-testid="advisor-draft-recommendation"
              onClick={() => void startDraft()}
              disabled={draftState === "drafting" || matcherState !== "ready"}
            >
              Draft recommendation
            </button>
          </div>
        )}
      </section>

      <ConfirmationDialog
        open={confirmReject}
        title="Reject advisor draft"
        body="Reject this draft? It will not be used as a recommendation."
        confirmLabel="Reject"
        onCancel={() => setConfirmReject(false)}
        onConfirm={() => {
          setConfirmReject(false);
          void postDecision("REJECTED");
        }}
      />
    </div>
  );
}