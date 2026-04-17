import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "Admin Dashboard",
  description: "Control panel",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex bg-gray-50 text-gray-900 transition-colors duration-300">
        {/* ✅ Toasts  */}
        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            style: {
              borderRadius: "10px",
              background: "#fff",
              color: "#333",
              fontSize: "15px",
              padding: "12px 16px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            },
            success: {
              iconTheme: {
                primary: "#22c55e", 
                secondary: "#fff",
              },
              style: {
                background: "#ecfdf5",
                color: "#065f46",
                border: "1px solid #10b981",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444", 
                secondary: "#fff",
              },
              style: {
                background: "#fef2f2",
                color: "#7f1d1d",
                border: "1px solid #ef4444",
              },
            },
          }}
        />
        <Sidebar />
        <div className="flex-1 ml-64">
          <Navbar />
          <main className="p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
