# Adult Site (Next.js 14)

Site de venda de conteúdos (modelo simplificado tipo membros/pack), com PIX (EMV real) e Stripe Checkout.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Prisma + PostgreSQL (recomendado para produção)
- NextAuth (Credentials: email/senha)
- Stripe Checkout + Webhook
- Upload local em `public/uploads` (apenas desenvolvimento)

## Setup local

1. Instale dependências:
```bash
npm install
```

2. Configure ambiente:
```bash
copy .env.example .env
```
Edite `.env` (principalmente `NEXTAUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DATABASE_URL`, chaves Stripe).

3. Banco de dados (Postgres). Exemplo com Neon: crie um projeto em https://neon.tech e copie a connection string para `DATABASE_URL`.
```bash
npx prisma migrate dev --name init
```

4. Rode o projeto:
```bash
npm run dev
```

Acesse: http://localhost:3000

## Admin
- Login em `/login` com `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`.
- Painel em `/admin`: criar conteúdos (upload), listar pedidos, marcar pedido como pago manualmente.

## PIX
- Geração real de payload EMV (BR Code) usando CPF configurado em `PIX_CPF_KEY`.
- Nome/cidade do recebedor são genéricos via `PIX_MERCHANT_NAME` / `PIX_MERCHANT_CITY`.

## Stripe
- Configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
- Webhook: `POST /api/webhooks/stripe` (evento `checkout.session.completed`).
- Exemplo local com Stripe CLI:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Deploy (Vercel) — passo a passo

**Links úteis (criar conta se precisar):**
- Vercel: https://vercel.com/signup
- Neon (Postgres grátis): https://neon.tech
- Stripe Dashboard: https://dashboard.stripe.com/register
- Cloudinary (opcional, uploads): https://cloudinary.com/users/register_free

### 1) Subir o código
Publique o projeto em um repositório GitHub/GitLab e importe na Vercel.

### 2) Banco no Neon
Crie um projeto no Neon e copie a connection string (use a URL com `sslmode=require`). Defina como `DATABASE_URL`.

### 3) Variáveis na Vercel
Em Environment Variables, configure:
- `DATABASE_URL`
- `NEXTAUTH_URL` = `https://SEU-PROJETO.vercel.app` (ajuste após o domínio final)
- `NEXTAUTH_SECRET` (ex.: https://generate-secret.vercel.app/32)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- `PIX_CPF_KEY`, `PIX_MERCHANT_NAME`, `PIX_MERCHANT_CITY`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

### 4) Migrations em produção
Com `DATABASE_URL` do Neon apontando no seu `.env` local, rode:
```bash
npx prisma migrate dev --name init
```
Isso cria as tabelas no Neon (e gera a pasta de migrations no repo). Faça commit das migrations e dê deploy na Vercel.

### 5) Uploads
Na Vercel o disco é efêmero (`public/uploads` não persiste). Para produção use storage externo (Cloudinary/R2/S3) e salve URLs em `fileUrl`/`thumbnail`. Para teste rápido, você pode enviar arquivos em um serviço externo e colar as URLs manualmente (via Prisma Studio) ou ajustar o admin depois.

### 6) Webhook Stripe
No Stripe Dashboard adicione endpoint: `https://SEU-DOMINIO.vercel.app/api/webhooks/stripe` (evento `checkout.session.completed`) e copie o signing secret para `STRIPE_WEBHOOK_SECRET`.

## Notas
- Para desenvolvimento local rápido com SQLite, altere `prisma/schema.prisma` para `provider = "sqlite"` e use `DATABASE_URL="file:./dev.db"`, depois rode `npx prisma generate`.
- Em produção, prefira Postgres + storage externo para uploads.
