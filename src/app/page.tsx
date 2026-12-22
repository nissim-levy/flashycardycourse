import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
          FlashyCardy
        </h1>
        <p className="text-lg text-muted-foreground sm:text-xl">
          Your personal flashcard platform
        </p>
        <div className="mt-4 flex items-center gap-3">
          <SignInButton mode="modal">
            <Button variant="outline" size="lg">
              Sign in
            </Button>
          </SignInButton>
          <SignUpButton mode="modal">
            <Button size="lg">Sign up</Button>
          </SignUpButton>
        </div>
      </div>
    </main>
  );
}
