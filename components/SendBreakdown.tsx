"use client";

import { useState } from "react";

/**
 * SendBreakdown
 *
 * Secondary "email me this breakdown" capture on the result page, consistent
 * with the channel-gating rules. A known contact (email mode, or a paid
 * visitor who already passed the gate) has their address on file, so one click
 * requests the send. A net-new visitor with no email on file gets a single
 * light field. This is a secondary path, the primary CTA is always the call.
 */
export function SendBreakdown({
  onFileEmail,
  onRequest,
}: {
  onFileEmail?: string;
  onRequest: (email: string) => void;
}) {
  const hasEmailOnFile = Boolean(onFileEmail && onFileEmail.includes("@"));
  const [expanded, setExpanded] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="text-center text-sm text-btc-gray">
        Sent. Check your inbox for the itemized breakdown.
      </p>
    );
  }

  function requestWithOnFile() {
    if (onFileEmail) {
      onRequest(onFileEmail);
      setDone(true);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email and we will send the breakdown.");
      return;
    }
    setError(null);
    onRequest(trimmed);
    setDone(true);
  }

  if (hasEmailOnFile) {
    return (
      <button
        type="button"
        onClick={requestWithOnFile}
        className="block w-full rounded-md border border-btc-teal px-6 py-3 text-center text-sm font-semibold text-btc-teal hover:bg-btc-teal/5 focus-visible:outline-btc-teal"
      >
        Email me this breakdown
      </button>
    );
  }

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="block w-full rounded-md border border-btc-teal px-6 py-3 text-center text-sm font-semibold text-btc-teal hover:bg-btc-teal/5 focus-visible:outline-btc-teal"
      >
        Email me this breakdown
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="breakdown-email" className="sr-only">
        Email
      </label>
      <input
        id="breakdown-email"
        type="email"
        required
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
      />
      {error && (
        <p role="alert" className="text-sm font-medium text-btc-gray">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="block w-full rounded-md border border-btc-teal px-6 py-3 text-center text-sm font-semibold text-btc-teal hover:bg-btc-teal/5 focus-visible:outline-btc-teal"
      >
        Send it
      </button>
    </form>
  );
}
