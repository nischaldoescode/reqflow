"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RequestCard } from "./RequestCard";
import { RequestForm } from "./RequestForm";
import { StatusBadge } from "./StatusBadge";
import type { RequestRecord, RequestStatus, User } from "../types";

type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

const filters: Array<"All" | RequestStatus> = [
  "All", "Submitted", "Draft", "Approved", "Rejected", "Cancelled",
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

export function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState("creator-1");
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const currentUser = users.find((user) => user.id === userId);
  const visibleRequests = useMemo(
    () => filter === "All" ? requests : requests.filter((request) => request.status === filter),
    [filter, requests],
  );
  const selectedRequest = requests.find((request) => request.id === selectedId);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("reqflow-demo-user");
    if (savedUser) setUserId(savedUser);
  }, []);

  const loadRequests = useCallback(async (actorId: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/requests", {
        headers: { "x-user-id": actorId },
        cache: "no-store",
      });
      const result = await response.json() as ApiResult<RequestRecord[]>;
      if (!response.ok || !result.success) {
        throw new Error(result.success ? "Could not load requests." : result.error.message);
      }
      setRequests(result.data);
      setSelectedId((previous) =>
        previous && result.data.some((request) => request.id === previous)
          ? previous
          : result.data[0]?.id ?? null,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/users", { cache: "no-store" })
      .then((response) => response.json() as Promise<ApiResult<User[]>>)
      .then((result) => {
        if (!active) return;
        if (result.success) {
          setUsers(result.data);
          const savedUser = window.localStorage.getItem("reqflow-demo-user");
          if (savedUser && result.data.some((user) => user.id === savedUser)) {
            setUserId(savedUser);
          } else if (savedUser) {
            window.localStorage.removeItem("reqflow-demo-user");
            setUserId("creator-1");
          }
        }
        else setError(result.error.message);
      })
      .catch(() => {
        if (active) setError("Could not load demo accounts.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (currentUser) void loadRequests(userId);
  }, [currentUser, loadRequests, userId]);

  function changeUser(nextId: string) {
    setUserId(nextId);
    window.localStorage.setItem("reqflow-demo-user", nextId);
    setRequests([]);
    setSelectedId(null);
    setFilter("All");
    setShowForm(false);
    setNotice("");
  }

  async function createRequest(input: { title: string; description: string }) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "content-type": "application/json", "x-user-id": userId },
        body: JSON.stringify(input),
      });
      const result = await response.json() as ApiResult<RequestRecord>;
      if (!response.ok || !result.success) {
        throw new Error(result.success ? "Could not save this draft." : result.error.message);
      }
      setRequests((current) => [result.data, ...current]);
      setSelectedId(result.data.id);
      setShowForm(false);
      setFilter("All");
      setNotice("draft saved");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save this draft.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(status: RequestStatus) {
    if (!selectedRequest) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/requests/${selectedRequest.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ status }),
      });
      const result = await response.json() as ApiResult<RequestRecord>;
      if (!response.ok || !result.success) {
        throw new Error(result.success ? "Could not update this request." : result.error.message);
      }
      setRequests((current) => current.map((request) =>
        request.id === result.data.id ? result.data : request,
      ));
      setNotice(`request ${status.toLowerCase()}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update this request.");
    } finally {
      setSaving(false);
    }
  }

  const creator = selectedRequest && users.find((user) => user.id === selectedRequest.createdBy);
  const canEdit = currentUser?.role === "Creator" && selectedRequest?.createdBy === userId;

  return (
    <main className="workspace">
      <header className="topbar">
        <a className="wordmark" href="/dashboard" aria-label="reqflow home">reqflow<span>.</span></a>
        <div className="account-switcher">
          <label htmlFor="demo-account">viewing as</label>
          <select
            id="demo-account"
            value={currentUser ? userId : "creator-1"}
            onChange={(event) => changeUser(event.target.value)}
            aria-label="choose demo account"
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.label} · {user.role.toLowerCase()}</option>
            ))}
          </select>
        </div>
      </header>

      <section className="page-intro">
        <div>
          <h1>Requests</h1>
          <p>{currentUser?.role === "Reviewer" ? "Review work waiting for a decision." : "Keep your requests moving."}</p>
        </div>
        {currentUser?.role === "Creator" && (
          <button
            className="primary-button"
            type="button"
            onClick={() => { setShowForm(true); setError(""); setNotice(""); }}
          >
            new request
          </button>
        )}
      </section>

      <section className="request-workspace" aria-label="request workspace">
        <aside className="request-list-panel">
          <div className="list-panel-heading">
            <h2>Inbox</h2>
            <span className="item-count">{requests.length}</span>
          </div>
          <nav className="filters" aria-label="filter requests">
            {filters.map((item) => (
              <button
                className={`filter-button${filter === item ? " is-active" : ""}`}
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item === "All" ? "all" : item.toLowerCase()}
              </button>
            ))}
          </nav>

          <div className="request-list" aria-live="polite">
            {loading ? (
              <p className="list-message">loading requests…</p>
            ) : visibleRequests.length ? visibleRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                creator={users.find((user) => user.id === request.createdBy)}
                selected={request.id === selectedId}
                onSelect={() => { setSelectedId(request.id); setShowForm(false); setNotice(""); }}
              />
            )) : (
              <div className="list-message">
                <p>{filter === "All" ? "Nothing here yet." : `No ${filter.toLowerCase()} requests.`}</p>
                {filter === "All" && currentUser?.role === "Creator" && (
                  <button className="text-button" type="button" onClick={() => setShowForm(true)}>
                    create your first request
                  </button>
                )}
              </div>
            )}
          </div>
          <p className="list-footnote">{currentUser?.role === "Reviewer" ? "all submitted requests are visible here" : "showing requests you created"}</p>
        </aside>

        <section className="detail-panel" aria-label="selected request">
          {error && (
            <div className="notice notice-error" role="alert">
              <span>{error}</span>
              <button type="button" className="notice-dismiss" onClick={() => setError("")} aria-label="dismiss error">×</button>
            </div>
          )}
          {notice && <p className="notice notice-success" role="status">{notice}</p>}

          {showForm && currentUser?.role === "Creator" ? (
            <RequestForm saving={saving} onCancel={() => setShowForm(false)} onCreate={createRequest} />
          ) : selectedRequest ? (
            <article className="request-detail">
              <div className="detail-heading">
                <div>
                  <h2>{selectedRequest.title}</h2>
                </div>
                <StatusBadge status={selectedRequest.status} />
              </div>
              <p className="detail-description">{selectedRequest.description}</p>
              <dl className="request-facts">
                <div><dt>created by</dt><dd>{creator?.label ?? "Creator"}</dd></div>
                <div><dt>created</dt><dd>{formatDate(selectedRequest.createdAt)}</dd></div>
                <div><dt>last updated</dt><dd>{formatDate(selectedRequest.updatedAt)}</dd></div>
              </dl>

              {(canEdit && (selectedRequest.status === "Draft" || selectedRequest.status === "Submitted")) ||
              (currentUser?.role === "Reviewer" && selectedRequest.status === "Submitted") ? (
                <div className="action-area">
                  <p className="section-label">next step</p>
                  <div className="action-buttons">
                    {canEdit && selectedRequest.status === "Draft" && (
                      <button className="primary-button" type="button" disabled={saving} onClick={() => void updateStatus("Submitted")}>
                        submit for review
                      </button>
                    )}
                    {currentUser?.role === "Reviewer" && selectedRequest.status === "Submitted" && (
                      <>
                        <button className="primary-button" type="button" disabled={saving} onClick={() => void updateStatus("Approved")}>
                          approve request
                        </button>
                        <button className="secondary-button" type="button" disabled={saving} onClick={() => void updateStatus("Rejected")}>
                          reject
                        </button>
                      </>
                    )}
                    {canEdit && (selectedRequest.status === "Draft" || selectedRequest.status === "Submitted") && (
                      <button className="quiet-button" type="button" disabled={saving} onClick={() => void updateStatus("Cancelled")}>
                        cancel request
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <p className="detail-footnote">{selectedRequest.status === "Approved" || selectedRequest.status === "Rejected" || selectedRequest.status === "Cancelled" ? "this request is closed" : "only the request owner can make changes"}</p>
              )}
            </article>
          ) : (
            <div className="detail-empty">
              <span className="empty-rule" aria-hidden="true" />
              <h2>{loading ? "Getting things ready" : "Choose a request"}</h2>
              <p>{loading ? "Your request list will appear here." : "Pick one from the list to see its details."}</p>
            </div>
          )}
        </section>
      </section>

      <footer className="page-footer">
        <span>request workflow</span>
        <span>draft <span aria-hidden="true">→</span> submitted <span aria-hidden="true">→</span> decision</span>
      </footer>
    </main>
  );
}
