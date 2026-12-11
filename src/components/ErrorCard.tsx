import Icon from "./Icon";

export default function ErrorCard({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-red/30 bg-red-soft p-5">
      <p className="flex items-center gap-2 text-lg font-bold text-red">
        <Icon name="warn" /> We could not finish
      </p>
      <p className="mt-1 text-ink">{message}</p>
      <p className="mt-1 text-sm text-muted">You can try again below, or open a sample to see how it works.</p>
    </div>
  );
}
