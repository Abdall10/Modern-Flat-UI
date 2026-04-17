import ResetPasswordClient from "@/components/ResetPasswordClient";

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params; // ✅ استخراج التوكن بأمان من Promise
  return <ResetPasswordClient token={token} />;
}