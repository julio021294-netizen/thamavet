# ThamaVet — Guia de instalação na nuvem (login + acesso online)

Por padrão, o ThamaVet roda em **modo demonstração** (dados só no navegador).
Para usar de verdade — com login e dados acessíveis de qualquer dispositivo —
siga os passos abaixo. Tudo no plano gratuito.

## Parte 1 — Banco de dados e login (Supabase)

1. Crie uma conta em **https://supabase.com** e clique em **New project**.
   - Dê um nome (ex.: `thamavet`), defina uma senha de banco e a região mais próxima.
2. Aguarde o projeto criar (1–2 min).
3. No menu, vá em **SQL Editor** → **New query**, cole todo o conteúdo do arquivo
   `schema.sql` (que está nesta pasta) e clique em **Run**. Isso cria a tabela e a
   segurança por conta.
4. (Para facilitar os testes) Em **Authentication → Providers → Email**, você pode
   **desativar** a opção *Confirm email*. Assim, ao criar uma conta já dá para entrar
   sem confirmar e-mail. (Em produção, o ideal é deixar ligado.)
5. Vá em **Project Settings → API** e copie dois valores:
   - **Project URL** (ex.: `https://abcdwxyz.supabase.co`)
   - **anon public** (a chave pública)

## Parte 2 — Ligar o app à sua conta

1. Abra o arquivo `js/config.js` (com o Bloco de Notas ou VS Code).
2. Cole os dois valores entre as aspas:
   ```js
   window.THAMAVET_CONFIG = {
     SUPABASE_URL: 'https://abcdwxyz.supabase.co',
     SUPABASE_ANON_KEY: 'cole-aqui-a-chave-anon-public'
   };
   ```
3. Salve. Pronto: ao abrir o app, agora aparece a **tela de login**. Crie sua conta,
   entre, e os dados passam a ser salvos na nuvem (e isolados por conta).

## Parte 3 — Publicar online (para acessar por um link)

Opção mais simples (sem instalar nada): **Netlify Drop**.

1. Acesse **https://app.netlify.com/drop**.
2. Arraste a pasta `thamavet` inteira para a área indicada.
3. Em segundos você recebe um link público (ex.: `https://thamavet-xxxx.netlify.app`).
   É esse link que sua esposa e os colegas podem abrir no celular ou no computador.

> Depois dá para conectar um domínio próprio (ex.: `thamavet.com.br`) nas configurações
> do Netlify.

## Observações

- **LGPD:** a segurança por linha (RLS) já garante que cada clínica veja só os próprios
  dados. Para uso real, inclua um aviso de privacidade aos tutores.
- **Backup:** o Supabase mantém os dados no banco; ainda assim, vale exportar
  periodicamente.
- Qualquer erro que aparecer na tela de login, me mande a mensagem exata que eu ajusto.
