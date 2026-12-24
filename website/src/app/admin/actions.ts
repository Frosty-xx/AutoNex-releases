"use server";

import { redirect } from "next/navigation";
import { closeSession, openSession } from "@/lib/admin-session";

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  if (!(await openSession(String(form.get("token") ?? "")))) {
    // Slows down guessing.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return "Ce jeton n’est pas le bon. Vérifiez qu’il est copié en entier.";
  }
  redirect("/admin");
}

export async function signOut() {
  await closeSession();
  redirect("/admin");
}
