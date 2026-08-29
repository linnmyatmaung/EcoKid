import { motion } from "motion/react";
import DiscoveryGrid from "./DiscoveryGrid";
import { formatPercent } from "@/lib/utils";

export default function DetectionResult({ result, onSelect, onRetry }) {
  const suggestions = (result?.matches ?? []).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="surface space-y-2 p-5 text-center">
        <p className="text-3xl">🤔</p>
        <h2 className="text-xl font-extrabold">Hmm, we&apos;re not completely sure!</h2>
        <p className="text-sm text-muted-foreground">Can you help us?</p>
      </div>

      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Top AI suggestions
          </h3>
          {suggestions.map((match) => (
            <button
              key={match.item.id}
              type="button"
              onClick={() => onSelect(match.item)}
              className="surface flex w-full items-center gap-4 p-4 text-left transition-shadow hover:shadow-pop"
            >
              <span className="text-3xl">{match.item.emoji}</span>
              <span className="flex-1 font-extrabold">{match.item.name}</span>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                {formatPercent(match.confidence)} match
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-center text-lg font-extrabold">Choose what you scanned</h3>
        <DiscoveryGrid onSelect={onSelect} />
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="w-full rounded-full bg-primary px-6 py-4 font-extrabold text-primary-foreground shadow-pop"
        >
          📷 Try Scanning Again
        </button>
      )}
    </motion.div>
  );
}
