"use client";

import { useRouter } from "next/navigation";

interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Inactive";
}

interface DataTableProps {
  data: User[];
  onEdit?: (user: User) => void;
  onDelete?: (id?: number) => void;
}

export default function DataTable({ data, onEdit, onDelete }: DataTableProps) {
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Inactive":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left bg-white shadow rounded-xl overflow-hidden">
        <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
          <tr>
            <th className="py-3 px-4">Name</th>
            <th className="py-3 px-4">Email</th>
            <th className="py-3 px-4">Role</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((user, idx) => (
            <tr
              key={user.id || idx}
              className="border-b last:border-none hover:bg-gray-50 transition"
            >
              <td
                className="py-3 px-4 flex items-center gap-3 cursor-pointer hover:text-[--color-primary] transition"
                onClick={() => router.push(`/users/${user.id}`)} // ✅ فتح صفحة تفاصيل المستخدم
              >
                <img
                  src={`https://i.pravatar.cc/40?img=${idx + 1}`}
                  alt={user.name}
                  className="w-10 h-10 rounded-full object-cover border"
                />
                <span className="font-medium text-gray-800">{user.name}</span>
              </td>
              <td className="py-3 px-4 text-gray-600">{user.email}</td>
              <td className="py-3 px-4 font-medium text-[--color-primary]">{user.role}</td>
              <td className="py-3 px-4">
                <span
                  className={`px-3 py-1 rounded-full font-medium text-sm ${getStatusColor(
                    user.status
                  )}`}
                >
                  {user.status}
                </span>
              </td>
              <td className="py-3 px-4 text-right space-x-4">
                <button
                  onClick={() =>
                    onEdit
                      ? onEdit(user)
                      : router.push(`/users/${user.id}/edit`) // ✅ فتح صفحة تعديل المستخدم
                  }
                  className="text-[--color-primary] font-medium hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete && onDelete(user.id)}
                  className="text-red-500 font-medium hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
