import { getCategoryMeta } from '../utils/categories';

export default function CategoryTabs({ categories, active, onChange }) {
  const tabs = [
    { value: '', label: 'All events', emoji: '✨' },
    ...categories.map((c) => ({ value: c, label: c, emoji: getCategoryMeta(c).emoji })),
  ];

  return (
    <div className="category-tabs" role="group" aria-label="Event types">
      {tabs.map((tab) => {
        const isActive = active === tab.value;
        return (
          <button
            key={tab.value || 'all'}
            type="button"
            className={`category-tab${isActive ? ' active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onChange(tab.value)}
          >
            <span className="category-tab-emoji" aria-hidden="true">
              {tab.emoji}
            </span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
