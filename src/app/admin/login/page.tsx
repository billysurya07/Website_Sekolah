"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/browser";
import { Brand } from "../../../components/Brand";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/admin/dashboard");
    });
  }, [router, supabase]);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }
    router.replace("/admin/dashboard");
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Brand />
        <h1>Dashboard Admin</h1>
        <form className="contact-form" onSubmit={login}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required/>
          <label htmlFor="password">Kata sandi</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required/>
          <button className="button button-primary" type="submit" disabled={loading}>{loading ? "Memproses..." : "Masuk"}</button>
          {message && <p style={{color:"#b42318"}}>{message}</p>}
        </form>
      </section>
    </main>
  );
}
