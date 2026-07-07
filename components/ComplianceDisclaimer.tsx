export function ComplianceDisclaimer({ text }: { text: string }) {
  return (
    <p
      role="note"
      className="rounded-md border border-btc-gray/20 bg-btc-gray/5 px-4 py-3 text-sm text-btc-gray"
    >
      {text}
    </p>
  );
}
