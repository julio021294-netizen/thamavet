/* ===========================================================
   ThamaVet — camada de dados e autenticação
   Dois modos automáticos:
   - DEMONSTRAÇÃO: sem chaves no config → dados no localStorage.
   - NUVEM: com chaves do Supabase → login + dados online,
     isolados por conta (cada clínica vê só os seus dados).
   =========================================================== */
(function () {
  const cfg = window.THAMAVET_CONFIG || {};
  const temLib = typeof window.supabase !== 'undefined' && window.supabase.createClient;
  const cloud = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && temLib);
  const LS = 'thamavet_dados_v1';
  let sb = null;
  if (cloud) sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

  window.db = {
    cloud,

    /* ---- autenticação ---- */
    async session () {
      if (!cloud) return null;
      const { data } = await sb.auth.getSession();
      return data.session;
    },
    async user () {
      if (!cloud) return null;
      const { data } = await sb.auth.getUser();
      return data.user;
    },
    async signUp (email, senha) {
      const { data, error } = await sb.auth.signUp({ email, password: senha });
      if (error) throw error;
      return data;
    },
    async signIn (email, senha) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
      if (error) throw error;
      return data;
    },
    async signOut () { if (cloud) await sb.auth.signOut(); },

    /* ---- dados (um documento JSON por conta) ---- */
    async load () {
      if (!cloud) {
        try { const b = localStorage.getItem(LS); return b ? JSON.parse(b) : null; }
        catch (e) { return null; }
      }
      const u = await this.user();
      if (!u) return null;
      const { data, error } = await sb.from('app_data').select('data').eq('user_id', u.id).maybeSingle();
      if (error) throw error;
      return data ? data.data : null;
    },
    async save (blob) {
      if (!cloud) {
        try { localStorage.setItem(LS, JSON.stringify(blob)); } catch (e) {}
        return;
      }
      const u = await this.user();
      if (!u) return;
      const { error } = await sb.from('app_data').upsert({
        user_id: u.id, data: blob, updated_at: new Date().toISOString()
      });
      if (error) throw error;
    }
  };
})();
