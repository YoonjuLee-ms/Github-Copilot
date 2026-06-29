This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Security Controls

The dashboard API now includes the following protections:

- Entra ID JWT validation for bearer tokens
- Role-based access control (RBAC)
- Correlation ID propagation for request tracing
- Central audit logging with structured JSON events
- Optional Azure Key Vault secret resolution with environment fallback
- API rate limiting with retry headers
- Prompt injection risk detection for untrusted text input

## Environment Setup

Copy `.env.example` and configure values for your environment.

Production recommendation:

- Set `ENABLE_AUTH_BYPASS=false`
- Provide `ENTRA_TENANT_ID` and `ENTRA_CLIENT_ID`
- Optionally set `KEY_VAULT_URL` and move secrets to Key Vault
- Tune `API_RATE_LIMIT_MAX` and `API_RATE_LIMIT_WINDOW_SEC` based on traffic profile

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
