"use client";

import { FormEvent, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert, Button, Card } from "@/components/ui";

interface Props {
  token: string;
  onSuccess: () => void;
}

export function StepUpload({ token, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select a file");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.uploadSlip(token, file);
      onSuccess();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">Upload salary slip</h2>
      <p className="mt-1 text-sm text-slate-500">
        PDF, JPG, or PNG — maximum 5 MB
      </p>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {error && <Alert>{error}</Alert>}
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="block w-full text-sm"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        <Button type="submit" disabled={loading || !file}>
          {loading ? "Uploading..." : "Upload & continue"}
        </Button>
      </form>
    </Card>
  );
}
