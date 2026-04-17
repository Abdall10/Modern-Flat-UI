interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
}

export default function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-cardBg shadow-lg rounded-xl p-6 flex flex-col items-start">
      <div className="flex items-center mb-2">
        {icon && <div className="mr-2">{icon}</div>}
        <h3 className="text-lg font-semibold text-primary">{title}</h3>
      </div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
