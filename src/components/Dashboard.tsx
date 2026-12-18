"use client";

import { useCallback, useEffect, useState } from "react";
import { RequestCard } from "./RequestCard";
import { RequestForm } from "./RequestForm";
import { StatusBadge } from "./StatusBadge";
import type { RequestRecord, RequestStatus, User } from "../types";

type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const currentUser = users.find((user) => user.id === userId);
  const visibleRequests = currentUser?.role === "Reviewer"
    ? requests.filter((request) => request.status === "Submitted")
    : requests;
  const selectedRequest = visibleRequests.find((request) => request.id === selectedId);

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
      const actorRole = users.find((user) => user.id === actorId)?.role;
      const availableRequests = actorRole === "Reviewer"
        ? result.data.filter((request) => request.status === "Submitted")
        : result.data;
      setSelectedId((previous) =>
        previous && availableRequests.some((request) => request.id === previous)
          ? previous
          : availableRequests[0]?.id ?? null,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load requests.");
    } finally {
      setLoading(false);
    }
  }, [users]);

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
    setShowForm(false);
    setMobileDetailOpen(false);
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
      setMobileDetailOpen(true);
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
      if (currentUser?.role === "Reviewer") {
        const nextRequest = requests.find(
          (request) => request.id !== result.data.id && request.status === "Submitted",
        );
        setSelectedId(nextRequest?.id ?? null);
        if (!nextRequest) setMobileDetailOpen(false);
      } else {
        setSelectedId(result.data.id);
      }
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
          <label htmlFor="demo-account">demo account</label>
          <select
            id="demo-account"
            value={currentUser ? userId : "creator-1"}
            onChange={(event) => changeUser(event.target.value)}
            aria-label="choose demo account"
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.label.toLowerCase()}</option>
            ))}
          </select>
        </div>
      </header>

      <section className="page-intro">
        <div>
          <h1>Requests</h1>
          <p>{currentUser?.role === "Reviewer" ? "Review submitted requests." : "Create and track your requests."}</p>
        </div>
        {currentUser?.role === "Creator" && (
          <button
            className="primary-button"
            type="button"
            onClick={() => { setShowForm(true); setMobileDetailOpen(true); setError(""); setNotice(""); }}
          >
            new request
          </button>
        )}
      </section>

      <section className={`request-workspace${mobileDetailOpen ? " show-detail" : ""}`} aria-label="request workspace">
        <aside className="request-list-panel">
          <div className="list-panel-heading">
            <h2>{currentUser?.role === "Reviewer" ? "Review queue" : "Your requests"}</h2>
            <span className="item-count">{visibleRequests.length}</span>
          </div>

          <div className="request-list" aria-live="polite">
            {loading ? (
              <p className="list-message">loading requests…</p>
            ) : visibleRequests.length ? visibleRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                creator={users.find((user) => user.id === request.createdBy)}
                selected={request.id === selectedId}
                onSelect={() => { setSelectedId(request.id); setShowForm(false); setMobileDetailOpen(true); setNotice(""); }}
              />
            )) : (
              <div className="list-message">
                <p>{currentUser?.role === "Reviewer" ? "Nothing to review yet." : "You haven’t created a request yet."}</p>
                {currentUser?.role === "Creator" && (
                  <button className="text-button" type="button" onClick={() => { setShowForm(true); setMobileDetailOpen(true); }}>
                    create your first request
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>

      <section className="detail-panel" aria-label="selected request">
          <button
            className="mobile-back"
            type="button"
            onClick={() => { setMobileDetailOpen(false); setShowForm(false); }}
          >
            back to requests
          </button>
          {error && (
            <div className="notice notice-error" role="alert">
              <span>{error}</span>
              <button type="button" className="notice-dismiss" onClick={() => setError("")} aria-label="dismiss error">×</button>
            </div>
          )}
          {notice && <p className="notice notice-success" role="status">{notice}</p>}

          {showForm && currentUser?.role === "Creator" ? (
            <RequestForm saving={saving} onCancel={() => { setShowForm(false); setMobileDetailOpen(false); }} onCreate={createRequest} />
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
              </dl>

              {(canEdit && (selectedRequest.status === "Draft" || selectedRequest.status === "Submitted")) ||
              (currentUser?.role === "Reviewer" && selectedRequest.status === "Submitted") ? (
                <div className="action-area">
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
              ) : null}
            </article>
          ) : (
            <div className="detail-empty">
              <span className="empty-rule" aria-hidden="true" />
              <h2>{loading ? "Getting things ready" : "Choose a request"}</h2>
              <p>{loading ? "Your request list will appear here." : "Select a request to see its details."}</p>
            </div>
          )}
        </section>
      </section>

    </main>
  );
}
