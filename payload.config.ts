import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import sharp from 'sharp';
import { Users } from './src/collections/Users';
import { Media } from './src/collections/Media';
import { Markets } from './src/collections/Markets';
import { Cities } from './src/collections/Cities';
import { Properties } from './src/collections/Properties';
import { Categories, Services, JourneySteps, Resources, FormDefinitions } from './src/collections/Content';
import { News } from './src/collections/News';
import { Pages } from './src/collections/Pages';
import { FormSubmissions } from './src/collections/FormSubmissions';
import { ChatLeads } from './src/collections/ChatLeads';
import { Settings } from './src/collections/Settings';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Media storage is local disk (MEDIA_DIR volume) — see src/collections/Media.ts.
// No S3/MinIO/R2 adapter is enabled in production.

const smtpHost = process.env.SMTP_HOST;
const fromAddress = process.env.SMTP_FROM || 'no-reply@example.invalid';

/** Minimal Payload email adapter backed by nodemailer (SMTP_* env). No-op log transport when SMTP is unset (local dev). */
const emailAdapter = () => ({
  name: 'smtp',
  defaultFromAddress: fromAddress,
  defaultFromName: 'Overseas Property & Business Consultants',
  sendEmail: async (message: {
    to?: string | string[] | { address: string; name?: string } | Array<string | { address: string; name?: string }>;
    subject: string;
    text?: string | null;
    html?: string | null;
    from?: string | { address: string; name?: string };
    replyTo?: string | { address: string };
  }) => {
    if (!smtpHost) {
      // Dev only: never pretend an email was delivered in production logs without SMTP.
      console.info(`[email:dev-noop] to=${message.to} subject=${message.subject}`);
      return;
    }
    const nodemailer = (await import('nodemailer')).default;
    const transport = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
        : undefined,
    });
    await transport.sendMail({
      from: message.from || fromAddress,
      to: message.to,
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text || undefined,
      html: message.html || undefined,
    });
  },
});

const maxUploadMb = Number(process.env.MAX_UPLOAD_MB || 25);
const maxUploadBytesValue = (Number.isFinite(maxUploadMb) && maxUploadMb > 0 ? maxUploadMb : 25) * 1024 * 1024;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
// Only honour serverURL for a real deployment URL. With the placeholder
// https://example.com, Payload seeds its CSRF allowlist with that origin and
// then rejects the auth cookie on the actual host (admin login appears to do
// nothing / refresh returns to login). Unset serverURL -> empty CSRF list.
const realServerUrl =
  siteUrl.startsWith('http') && !siteUrl.includes('example.com') && !siteUrl.includes('localhost')
    ? siteUrl
    : undefined;

export default buildConfig({
  serverURL: realServerUrl,
  // Raise Payload's default 20MB multipart file limit so MAX_UPLOAD_MB governs.
  bodyParser: {
    limits: { fileSize: maxUploadBytesValue },
  },
  secret: process.env.PAYLOAD_SECRET || 'dev-only-change-me-in-production',
  db: mongooseAdapter({
    url: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/overseas-property',
    // Single-node MongoDB in Coolify has no replica set => no transactions.
    // Payload 3 runs without them; writes here are single-document by design.
  }),
  collections: [
    Users,
    Media,
    Markets,
    Cities,
    Properties,
    Categories,
    Services,
    JourneySteps,
    Resources,
    News,
    Pages,
    FormDefinitions,
    FormSubmissions,
    ChatLeads,
  ],
  globals: [Settings],
  editor: lexicalEditor(),
  email: emailAdapter as never,
  sharp,
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      graphics: {
        Logo: './components/admin/AdminLogo',
        Icon: './components/admin/AdminIcon',
      },
      views: {
        FormSubmissions: {
          Component: './components/admin/FormSubmissionsView',
          path: '/form-submissions',
        },
        PropertyManager: {
          Component: './components/admin/PropertyManagerView',
          path: '/property-manager',
        },
      },
      afterNavLinks: ['./components/admin/FormSubmissionsNavLink', './components/admin/PropertyManagerNavLink'],
    },
  },
  typescript: {
    outputFile: path.resolve(dirname, 'src/payload-types.ts'),
  },
});
