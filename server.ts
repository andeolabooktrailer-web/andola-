import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';

type ReviewStatus = 'pending' | 'approved' | 'rejected';

interface StoredReview {
  id: string;
  clientName: string;
  email: string;
  projectCategory: string;
  rating: number;
  formattedHeadline?: string;
  reviewText: string;
  testimonialVideoUrl?: string;
  consentGiven: boolean;
  status: ReviewStatus;
  createdAt: string;
  approvedAt?: string;
}

interface StoredQuote {
  id: string;
  clientName: string;
  email: string;
  videoType: string;
  duration: string;
  scriptRequirement: string;
  budgetRange: string;
  deadline: string;
  requirements: string;
  createdAt: string;
}

interface StoredContact {
  id: string;
  name: string;
  email: string;
  projectInterest: string;
  message: string;
  createdAt: string;
}

interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface StudioStore {
  adminCredential: AdminCredential | null;
  reviews: StoredReview[];
  quotes: StoredQuote[];
  contacts: StoredContact[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const EPHEMERAL_SESSION_KEY = crypto.randomBytes(32);

function getSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return EPHEMERAL_SESSION_KEY;
}

function readStore(): StudioStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return {adminCredential: null, reviews: [], quotes: [], contacts: []};
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioStore>;
    return {
      adminCredential: parsed.adminCredential ?? null,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    };
  } catch {
    return {adminCredential: null, reviews: [], quotes: [], contacts: []};
  }
}

function writeStore(store: StudioStore): void {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  const tmpPath = path.resolve(DATA_DIR, `studio-store.${crypto.randomUUID()}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, saltHex?: string): {salt: string; hash: string} {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return {salt, hash: derived};
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasswordAgainstConfigured(password: string, store: StudioStore): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return constantTimeEquals(password, envPass);
  }
  if (!store.adminCredential) {
    return false;
  }
  const {hash} = hashPassword(password, store.adminCredential.salt);
  return constantTimeEquals(hash, store.adminCredential.hash);
}

function issueAdminToken(): {token: string; expiresAt: string} {
  const expMs = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({sub: 'studio-admin', exp: expMs, jti: crypto.randomUUID()}),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(expMs).toISOString(),
  };
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  if (!constantTimeEquals(sigB64, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === 'studio-admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({error: 'Admin authorization required.'});
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({error: 'Session expired or invalid.'});
    return;
  }
  next();
}

const rateBuckets = new Map<string, {count: number; resetAt: number}>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, {count: 1, resetAt: now + windowMs});
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 500) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function toPublicReview(review: StoredReview) {
  return {
    id: review.id,
    clientName: review.clientName,
    projectCategory: review.projectCategory,
    rating: review.rating,
    formattedHeadline: review.formattedHeadline,
    reviewText: review.reviewText,
    testimonialVideoUrl: review.testimonialVideoUrl,
    createdAt: review.createdAt,
    approvedAt: review.approvedAt,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '100kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  // Public reviews (strictly approved only, no private email leaked)
  app.get('/api/reviews', (_req, res) => {
    const store = readStore();
    const approved = store.reviews
      .filter((r) => r.status === 'approved')
      .sort((a, b) => (b.approvedAt ?? b.createdAt).localeCompare(a.approvedAt ?? a.createdAt))
      .map(toPublicReview);
    res.json({reviews: approved});
  });

  // Public review submission (always starts as 'pending')
  app.post('/api/reviews', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`review:${ip}`, 5, 15 * 60 * 1000)) {
      res.status(429).json({error: 'Too many submissions. Please wait a few minutes and try again.'});
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    // Honeypot & timing spam check
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({error: 'Submission rejected by spam protection.'});
      return;
    }
    if (typeof body.formDurationMs === 'number' && body.formDurationMs < 1500) {
      res.status(400).json({error: 'Please take a moment to complete the review form.'});
      return;
    }

    const clientName = cleanText(body.clientName, 80);
    const email = cleanText(body.email, 160).toLowerCase();
    const projectCategory = cleanText(body.projectCategory, 80);
    const reviewText = cleanText(body.reviewText, 1800);
    const rating = Number(body.rating);
    const consentGiven = body.consentGiven === true;

    const rawVideoUrl = typeof body.testimonialVideoUrl === 'string' ? body.testimonialVideoUrl.trim() : '';
    const testimonialVideoUrl = rawVideoUrl ? sanitizeHttpUrl(rawVideoUrl) : undefined;

    if (clientName.length < 2) {
      res.status(400).json({error: 'Please enter your name (at least 2 characters).'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please provide a valid email address.'});
      return;
    }
    if (!projectCategory) {
      res.status(400).json({error: 'Please select a project type.'});
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({error: 'Please select a star rating from 1 to 5.'});
      return;
    }
    if (reviewText.length < 15) {
      res.status(400).json({error: 'Please write a review of at least 15 characters.'});
      return;
    }
    if (rawVideoUrl && !testimonialVideoUrl) {
      res.status(400).json({error: 'Testimonial video URL must be a valid http:// or https:// link.'});
      return;
    }
    if (!consentGiven) {
      res.status(400).json({error: 'Consent is required before submitting a review.'});
      return;
    }

    const store = readStore();
    const newReview: StoredReview = {
      id: `rev_${crypto.randomUUID().slice(0, 12)}`,
      clientName,
      email,
      projectCategory,
      rating,
      reviewText,
      ...(testimonialVideoUrl ? {testimonialVideoUrl} : {}),
      consentGiven: true,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    store.reviews.unshift(newReview);
    writeStore(store);

    res.status(201).json({
      id: newReview.id,
      status: newReview.status,
      message: 'Thank you. Your review has been submitted and is pending studio approval.',
    });
  });

  // Public quote request submission
  app.post('/api/quotes', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`quote:${ip}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({error: 'Too many requests. Please wait a few minutes.'});
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const clientName = cleanText(body.clientName, 80);
    const email = cleanText(body.email, 160).toLowerCase();
    const videoType = cleanText(body.videoType, 100);
    const duration = cleanText(body.duration, 60);
    const scriptRequirement = cleanText(body.scriptRequirement, 100);
    const budgetRange = cleanText(body.budgetRange, 80);
    const deadline = cleanText(body.deadline, 80);
    const requirements = cleanText(body.requirements, 2500);

    if (clientName.length < 2 || !isValidEmail(email)) {
      res.status(400).json({error: 'Please provide your name and a valid email address.'});
      return;
    }
    if (!videoType || !duration || !scriptRequirement || !budgetRange || requirements.length < 10) {
      res.status(400).json({error: 'Please complete all project specification fields.'});
      return;
    }

    const store = readStore();
    const quote: StoredQuote = {
      id: `quo_${crypto.randomUUID().slice(0, 12)}`,
      clientName,
      email,
      videoType,
      duration,
      scriptRequirement,
      budgetRange,
      deadline: deadline || 'Flexible timeline',
      requirements,
      createdAt: new Date().toISOString(),
    };
    store.quotes.unshift(quote);
    writeStore(store);

    res.status(201).json({id: quote.id, message: 'Quote request received.'});
  });

  // Public contact message submission
  app.post('/api/contact', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`contact:${ip}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({error: 'Too many messages. Please wait a few minutes.'});
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = cleanText(body.name, 80);
    const email = cleanText(body.email, 160).toLowerCase();
    const projectInterest = cleanText(body.projectInterest, 100) || 'General Inquiry';
    const message = cleanText(body.message, 2500);

    if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
      res.status(400).json({error: 'Please fill in your name, a valid email, and a short message.'});
      return;
    }

    const store = readStore();
    const contact: StoredContact = {
      id: `msg_${crypto.randomUUID().slice(0, 12)}`,
      name,
      email,
      projectInterest,
      message,
      createdAt: new Date().toISOString(),
    };
    store.contacts.unshift(contact);
    writeStore(store);

    res.status(201).json({id: contact.id, message: 'Message delivered to ANDEOLA Studio.'});
  });

  // Admin status & first-run claim / login
  app.get('/api/admin/status', (req, res) => {
    const store = readStore();
    const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
    const configured = envConfigured || Boolean(store.adminCredential);
    const authHeader = req.headers.authorization;
    const authenticated = Boolean(
      authHeader?.startsWith('Bearer ') && verifyAdminToken(authHeader.slice(7).trim()),
    );
    res.json({
      configured,
      mode: envConfigured ? 'env' : store.adminCredential ? 'claimed' : 'claim_required',
      authenticated,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`admin-claim:${ip}`, 5, 15 * 60 * 1000)) {
      res.status(429).json({error: 'Too many attempts. Please wait a few minutes.'});
      return;
    }
    const store = readStore();
    if (process.env.ADMIN_PASSWORD?.trim() || store.adminCredential) {
      res.status(409).json({error: 'Admin password is already configured.'});
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({error: 'Choose a password between 8 and 128 characters.'});
      return;
    }
    const {salt, hash} = hashPassword(password);
    store.adminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);
    const session = issueAdminToken();
    res.status(201).json(session);
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({error: 'Too many login attempts. Please wait 15 minutes.'});
      return;
    }
    const store = readStore();
    if (!process.env.ADMIN_PASSWORD?.trim() && !store.adminCredential) {
      res.status(409).json({error: 'No admin password claimed yet. Set up your admin password first.'});
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !verifyPasswordAgainstConfigured(password, store)) {
      res.status(401).json({error: 'Invalid studio admin password.'});
      return;
    }
    const session = issueAdminToken();
    res.json(session);
  });

  // Admin review moderation endpoints
  app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({reviews: store.reviews});
  });

  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({quotes: store.quotes, contacts: store.contacts});
  });

  app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const {id} = req.params;
    const store = readStore();
    const index = store.reviews.findIndex((r) => r.id === id);
    if (index === -1) {
      res.status(404).json({error: 'Review not found.'});
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const current = store.reviews[index];

    let nextStatus = current.status;
    if (body.status !== undefined) {
      if (body.status !== 'pending' && body.status !== 'approved' && body.status !== 'rejected') {
        res.status(400).json({error: 'Invalid status value.'});
        return;
      }
      nextStatus = body.status;
    }

    const nextClientName =
      body.clientName !== undefined ? cleanText(body.clientName, 80) : current.clientName;
    const nextCategory =
      body.projectCategory !== undefined
        ? cleanText(body.projectCategory, 80)
        : current.projectCategory;
    const nextReviewText =
      body.reviewText !== undefined ? cleanText(body.reviewText, 1800) : current.reviewText;
    const nextHeadline =
      body.formattedHeadline !== undefined
        ? cleanText(body.formattedHeadline, 140) || undefined
        : current.formattedHeadline;

    let nextVideoUrl = current.testimonialVideoUrl;
    if (body.testimonialVideoUrl !== undefined) {
      const rawUrl = typeof body.testimonialVideoUrl === 'string' ? body.testimonialVideoUrl.trim() : '';
      if (!rawUrl) {
        nextVideoUrl = undefined;
      } else {
        const safeUrl = sanitizeHttpUrl(rawUrl);
        if (!safeUrl) {
          res.status(400).json({error: 'Video URL must be a valid http:// or https:// link.'});
          return;
        }
        nextVideoUrl = safeUrl;
      }
    }

    if (nextClientName.length < 2 || !nextCategory || nextReviewText.length < 15) {
      res.status(400).json({error: 'Name, category, and review text (min 15 chars) are required.'});
      return;
    }

    const updated: StoredReview = {
      ...current,
      clientName: nextClientName,
      projectCategory: nextCategory,
      reviewText: nextReviewText,
      formattedHeadline: nextHeadline,
      testimonialVideoUrl: nextVideoUrl,
      status: nextStatus,
      approvedAt:
        nextStatus === 'approved'
          ? current.approvedAt ?? new Date().toISOString()
          : nextStatus === 'pending'
            ? undefined
            : current.approvedAt,
    };

    store.reviews[index] = updated;
    writeStore(store);
    res.json({review: updated});
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const {id} = req.params;
    const store = readStore();
    const initialLen = store.reviews.length;
    store.reviews = store.reviews.filter((r) => r.id !== id);
    if (store.reviews.length === initialLen) {
      res.status(404).json({error: 'Review not found.'});
      return;
    }
    writeStore(store);
    res.json({deleted: true, id});
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ANDEOLA Studio server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
