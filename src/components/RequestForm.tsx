"use client";

import { useState, type FormEvent } from "react";
import { createRequestSchema } from "../lib/validation";

interface RequestFormProps {
  saving: boolean;
  onCancel: () => void;
  onCreate: (input: { title: string; description: string }) => Promise<void>;
}

export function RequestForm({ saving, onCancel, onCreate }: RequestFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = createRequestSchema.safeParse({ title, description });
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      setErrors({ title: fields.title?.[0], description: fields.description?.[0] });
      return;
    }

    setErrors({});
    await onCreate(result.data);
  }

  return (
    <form className="request-form" onSubmit={submit} noValidate>
      <div className="detail-heading">
        <div>
          <h2>new request</h2>
        </div>
        <button className="quiet-button" type="button" onClick={onCancel}>
          close
        </button>
      </div>

      <label className="field-label" htmlFor="request-title">title</label>
      <input
        id="request-title"
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={120}
        aria-invalid={Boolean(errors.title)}
        aria-describedby={errors.title ? "title-error" : undefined}
        placeholder="for example, replace the meeting room display"
        required
      />
      {errors.title && <p className="field-error" id="title-error">{errors.title}</p>}

      <label className="field-label" htmlFor="request-description">description</label>
      <textarea
        id="request-description"
        name="description"
        rows={5}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={2000}
        aria-invalid={Boolean(errors.description)}
        aria-describedby={errors.description ? "description-error" : undefined}
        placeholder="what is needed, and why?"
        required
      />
      {errors.description && (
        <p className="field-error" id="description-error">{errors.description}</p>
      )}

      <div className="form-footer">
        <span className="form-note">you can submit it for review later</span>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? "saving…" : "save draft"}
        </button>
      </div>
    </form>
  );
}
