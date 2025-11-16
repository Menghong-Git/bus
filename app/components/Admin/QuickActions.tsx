"use client";

interface QuickActionsProps {
  onActionClick: (tab: string) => void;
}

export default function QuickActions({ onActionClick }: QuickActionsProps) {
  const actions = [
    {
      title: "Add Station",
      description: "Create new bus station",
      icon: "🚉",
      color: "blue",
      tab: "stations",
    },
    {
      title: "Add Bus",
      description: "Register new vehicle",
      icon: "🚌",
      color: "green",
      tab: "buses",
    },
    {
      title: "Create Route",
      description: "Plan new route",
      icon: "🛣️",
      color: "purple",
      tab: "routes",
    },
    {
      title: "Schedule Trip",
      description: "Create new trip",
      icon: "🚍",
      color: "orange",
      tab: "trips",
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-6">
        Quick Actions
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => onActionClick(action.tab)}
            className="text-left p-4 rounded-xl border-2 border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all duration-200 group"
          >
            <div
              className={`w-12 h-12 bg-${action.color}-100 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
            >
              <span className="text-2xl">{action.icon}</span>
            </div>
            <h4 className="font-semibold text-slate-900 mb-1">
              {action.title}
            </h4>
            <p className="text-sm text-slate-600">{action.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
