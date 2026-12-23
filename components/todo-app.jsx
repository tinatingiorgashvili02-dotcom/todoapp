"use client";

import { SignInCard } from "@/components/sign-in-card";
import { TodoCard } from "@/components/todo-card";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";

export function TodoApp() {
  const { user, error, isSigningIn, signIn, signOut } = useAuth();

  if (user === undefined) return <Spinner className="m-auto size-10" />;
  if (!user) return <SignInCard error={error} isSigningIn={isSigningIn} onSignIn={signIn} />;
  return <TodoCard key={user.uid} user={user} onSignOut={signOut} />;
}
