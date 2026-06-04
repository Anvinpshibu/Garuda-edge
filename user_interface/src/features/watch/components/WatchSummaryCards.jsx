import { DashboardMetricCard } from '@/components/layout';

export default function WatchSummaryCards({ cards }) {
  if (!cards?.length) return null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <DashboardMetricCard key={card.label} {...card} />
      ))}
    </div>
  );
}
