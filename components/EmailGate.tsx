"use client";

import { useState } from "react";

export function EmailGate({
  onUnlock,
  showPhoneField = false,
}: {
  onUnlock: (email: string, phone?: string) => void;
  showPhoneField?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email to see your full result.");
      return;
    }
    setError(null);
    onUnlock(trimmed, phone.trim() || undefined);
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border-2 border-btc-teal p-6 text-center">
      <h3 className="text-lg font-semibold text-btc-teal">
        Your full breakdown is ready
      </h3>
      <p className="mt-2 text-sm text-btc-gray">
        Enter your email to see the itemized cost and the full recommendation.
      </p>
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="text-left">
          <label htmlFor="gate-email" className="sr-only">
            Email
          </label>
          <input
            id="gate-email"
            type="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
          />
        </div>
        {showPhoneField && (
          <div className="text-left">
            <label htmlFor="gate-phone" className="sr-only">
              Phone (optional)
            </label>
            <input
              id="gate-phone"
              type="tel"
              placeholder="Phone (optional, for faster follow-up)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
            />
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-btc-gray">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-md bg-btc-teal px-6 py-3 font-semibold text-white hover:opacity-90 focus-visible:outline-btc-teal"
        >
          Show my full result
        </button>
      </form>
    </div>
  );
}
