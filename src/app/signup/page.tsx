import { redirect } from "next/navigation";
import { Container } from "@mui/material";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/supabase/auth";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (user) {
    redirect("/");
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 2, sm: 6 } }}>
      <AuthForm
        mode="signup"
        nextPath={params.next}
        authError={params.error}
      />
    </Container>
  );
}
