// Portfolio Backend Server & Project Publishing System
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Load environment variables from backend/.env regardless of working directory
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');

// Validate required environment variables at startup (never log secret values)
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SECRET_KEY',
  'JWT_SECRET',
  'ADMIN_PASSWORD',
];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key] || !String(process.env[key]).trim());
if (missingEnvVars.length > 0) {
  console.error(`[Startup] Missing required environment variables: ${missingEnvVars.join(', ')}`);
  console.error('[Startup] Configure them in backend/.env (local) or your hosting environment (Render) and restart.');
  process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;

// Initialize Supabase Client with WebSocket transport option for Node environment compatibility
const ws = require('ws');
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: { persistSession: false },
    realtime: {
      transport: ws
    }
  }
);

// Initialize Cloudflare R2 Client (S3-compatible) for files exceeding Supabase Storage limit
const R2_ENDPOINT = process.env.ENDPOINT_R2 || process.env.R2_ENDPOINT;
const R2_ACCESS_KEY_ID = process.env.ACCESSKEY_ID || process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.SECRETE_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY;
const R2_PUBLIC_URL = (process.env.COUDFLARE_PUBLIC_DEVELOPMENT_URL || process.env.CLOUDFLARE_PUBLIC_DEVELOPMENT_URL || '').replace(/\/+$/, '');
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || '';
const SUPABASE_MAX_FILE_SIZE = 45 * 1024 * 1024; // 45MB safe threshold under Supabase Free 50MB limit

const r2Missing = [
  !R2_ENDPOINT && 'ENDPOINT_R2',
  !R2_ACCESS_KEY_ID && 'ACCESSKEY_ID',
  !R2_SECRET_ACCESS_KEY && 'SECRETE_ACCESS_KEY',
  !R2_PUBLIC_URL && 'COUDFLARE_PUBLIC_DEVELOPMENT_URL',
  !R2_BUCKET_NAME && 'R2_BUCKET_NAME',
].filter(Boolean);

if (r2Missing.length === 0) {
  console.log(`[Storage] Cloudflare R2 ready (bucket: ${R2_BUCKET_NAME}).`);
} else {
  console.warn(`[Storage] Cloudflare R2 missing env vars: ${r2Missing.join(', ')}`);
}

const r2Client = (R2_ENDPOINT && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY)
  ? new S3Client({
      region: 'auto',
      endpoint: R2_ENDPOINT,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    })
  : null;

const isSizeLimitError = (err) => {
  const status = String(err?.statusCode || err?.status || '');
  const msg = String(err?.message || '').toLowerCase();
  return status === '413' || msg.includes('exceed') || msg.includes('too large') || msg.includes('payload size');
};

const uploadToR2 = async (storagePath, buffer, contentType) => {
  if (!r2Client || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    throw new Error(`Cloudflare R2 is not fully configured. Missing env vars: ${r2Missing.join(', ')}.`);
  }

  await r2Client.send(new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: storagePath,
    Body: buffer,
    ContentType: contentType || 'application/octet-stream',
  }));

  console.log(`[Storage] Uploaded "${storagePath}" (${(buffer.length / (1024 * 1024)).toFixed(2)} MB) to Cloudflare R2.`);
  return `${R2_PUBLIC_URL}/${storagePath}`;
};

const uploadAsset = async (storagePath, buffer, contentType) => {
  // Store files above Supabase's limit directly in Cloudflare R2
  if (buffer.length > SUPABASE_MAX_FILE_SIZE) {
    return uploadToR2(storagePath, buffer, contentType);
  }

  const { error: uploadError } = await supabase.storage
    .from('portfolio-assets')
    .upload(storagePath, buffer, {
      contentType: contentType || 'application/octet-stream',
      upsert: true
    });

  if (uploadError) {
    // Fall back to R2 if Supabase still rejects due to file size limit
    if (isSizeLimitError(uploadError) && r2Client && R2_BUCKET_NAME && R2_PUBLIC_URL) {
      console.warn(`[Storage] Supabase rejected "${storagePath}" due to size limit; falling back to Cloudflare R2.`);
      return uploadToR2(storagePath, buffer, contentType);
    }
    throw uploadError;
  }

  return supabase.storage.from('portfolio-assets').getPublicUrl(storagePath).data.publicUrl;
};

// Helper to return safe error responses without leaking internals in production
const handleServerError = (res, err, context = 'Server') => {
  console.error(`[${context}] Error:`, err?.message || err);
  const message = IS_PRODUCTION ? 'Internal server error' : (err?.message || 'Internal server error');
  return res.status(500).json({ error: message });
};

// Slug validation to prevent path traversal on public/projects/
const SLUG_REGEX = /^[a-z0-9][a-z0-9-_]*$/i;
const isValidSlug = (slug) => typeof slug === 'string' && SLUG_REGEX.test(slug);

// CORS configuration: restrict browser origins in production while allowing local dev and non-browser health checks
const defaultAllowedOrigins = [
  'https://dhruvjaviya.dev',
  'https://www.dhruvjaviya.dev',
  ...(IS_PRODUCTION ? [] : [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://localhost:5000',
  ]),
];
const envAllowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = new Set([...defaultAllowedOrigins, ...envAllowedOrigins]);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header (curl, Render health checks, server-to-server)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalized)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS policy'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Keep JSON/URL-encoded body limits reasonable; large binaries go through Multer multipart/form-data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Validate uploaded file extensions/types while preserving all supported formats
const ALLOWED_UPLOAD_EXTENSIONS = {
  thumbnail: new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif']),
  resume_file: new Set(['.pdf']),
  download_file: new Set(['.apk', '.aab', '.exe', '.msi', '.dmg', '.deb', '.zip']),
};

const uploadFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const allowed = ALLOWED_UPLOAD_EXTENSIONS[file.fieldname];
  if (!allowed) return cb(null, true);
  if (file.fieldname === 'thumbnail' && file.mimetype && file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }
  if (allowed.has(ext)) {
    return cb(null, true);
  }
  return cb(new Error(`Invalid file type "${ext || file.mimetype}" for ${file.fieldname}.`));
};

// Set up Multer memory storage with 500MB limit per file (supports APK / EXE binaries)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 500 }, // 500MB per file
  fileFilter: uploadFileFilter,
});

// Admin Password Hashing Setup
let adminPasswordHash = '';
const initAuth = async () => {
  const rawPass = process.env.ADMIN_PASSWORD;
  adminPasswordHash = await bcrypt.hash(rawPass, 10);
  console.log('[Auth] Admin password hashed successfully.');
};

// Initialize Supabase Storage Bucket if needed
const initBucket = async () => {
  try {
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    if (listError) throw listError;

    const exists = buckets.some(b => b.name === 'portfolio-assets');
    if (!exists) {
      const { error: createError } = await supabase.storage.createBucket('portfolio-assets', {
        public: true,
        fileSizeLimit: 1024 * 1024 * 50,
      });
      if (createError) throw createError;
      console.log('[Storage] Public bucket "portfolio-assets" created successfully.');
    } else {
      // Ensure existing bucket is set to public accessibility
      await supabase.storage.updateBucket('portfolio-assets', { public: true });
      console.log('[Storage] Public bucket "portfolio-assets" is ready.');
    }
  } catch (err) {
    console.log('[Storage] Info/Warning on bucket init (usually safe if already exists):', err.message);
  }
};

// Ensure public/projects/ exists in workspace root
const projectsDir = path.join(__dirname, '../public/projects');
if (!fs.existsSync(projectsDir)) {
  fs.mkdirSync(projectsDir, { recursive: true });
}
app.use('/projects', express.static(projectsDir));

// SPA Fallback Router for nested projects client-side routing
app.get('/projects/:slug/*', (req, res, next) => {
  const { slug } = req.params;
  if (!isValidSlug(slug)) {
    return res.status(400).json({ error: 'Invalid project slug.' });
  }
  const projectIndex = path.resolve(projectsDir, slug, 'index.html');
  if (!projectIndex.startsWith(path.resolve(projectsDir) + path.sep)) {
    return res.status(400).json({ error: 'Invalid project path.' });
  }
  if (fs.existsSync(projectIndex)) {
    res.sendFile(projectIndex);
  } else {
    next();
  }
});

// Health Check Endpoint (for Render and uptime monitoring)
app.get('/api/health', (req, res) => {
  return res.json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Authentication Middleware
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. Missing authentication token.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('[Auth] Token validation error:', err.message);
    return res.status(401).json({ error: 'Unauthorized. Invalid or expired token.' });
  }
};

// --- AUTH ENDPOINTS ---

// Admin Login
app.post('/api/auth/login', async (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  try {
    const match = await bcrypt.compare(password, adminPasswordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid password credentials' });
    }

    const token = jwt.sign({ user: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Verify Session Token
app.get('/api/auth/verify', requireAuth, (req, res) => {
  return res.json({ status: 'valid', user: req.user });
});

// --- FOLDER SCANNER ENDPOINT ---

// Scan public/projects/ directory and validate builds
app.get('/api/projects/detect-folders', requireAuth, async (req, res) => {
  try {
    if (!fs.existsSync(projectsDir)) {
      return res.json([]);
    }

    const entries = fs.readdirSync(projectsDir, { withFileTypes: true });
    const folders = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const folderPath = path.join(projectsDir, entry.name);
        
        let hasIndex = fs.existsSync(path.join(folderPath, 'index.html'));
        let assetsPath = path.join(folderPath, 'assets');
        let hasAssets = fs.existsSync(assetsPath) && fs.statSync(assetsPath).isDirectory();
        let isNestedDist = false;

        // If not found in root, check if nested inside a dist/ folder
        if (!hasIndex || !hasAssets) {
          const distPath = path.join(folderPath, 'dist');
          if (fs.existsSync(distPath) && fs.statSync(distPath).isDirectory()) {
            const nestedIndex = fs.existsSync(path.join(distPath, 'index.html'));
            const nestedAssetsPath = path.join(distPath, 'assets');
            const nestedAssets = fs.existsSync(nestedAssetsPath) && fs.statSync(nestedAssetsPath).isDirectory();

            if (nestedIndex && nestedAssets) {
              hasIndex = true;
              hasAssets = true;
              isNestedDist = true;
            }
          }
        }

        folders.push({
          name: entry.name,
          isValid: hasIndex && hasAssets,
          isNestedDist,
          missing: [
            !hasIndex && 'index.html',
            !hasAssets && 'assets/ folder'
          ].filter(Boolean)
        });
      }
    }

    return res.json(folders);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- PORTFOLIO STATS ENDPOINTS ---

// Get Stats
app.get('/api/stats', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolio_stats')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Stat
app.put('/api/stats/:id', requireAuth, async (req, res) => {
  const { value, suffix, label } = req.body;
  try {
    const { data, error } = await supabase
      .from('portfolio_stats')
      .update({ value: parseFloat(value), suffix, label })
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    return res.json(data[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- PORTFOLIO MILESTONES ENDPOINTS ---

// Get Milestones (optional ?type=milestone|experience filter)
app.get('/api/milestones', async (req, res) => {
  try {
    let query = supabase
      .from('portfolio_milestones')
      .select('*')
      .order('order_index', { ascending: true });
    if (req.query.type) {
      query = query.eq('entry_type', req.query.type);
    }
    const { data, error } = await query;
    if (error) throw error;
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Add Milestone
app.post('/api/milestones', requireAuth, async (req, res) => {
  const { year, title, role, description, order_index, entry_type } = req.body;
  try {
    const { data, error } = await supabase
      .from('portfolio_milestones')
      .insert([{
        year,
        title,
        role,
        description,
        order_index: parseInt(order_index || '0', 10),
        entry_type: entry_type || 'milestone'
      }])
      .select();

    if (error) throw error;
    return res.status(201).json(data[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Milestone
app.put('/api/milestones/:id', requireAuth, async (req, res) => {
  const { year, title, role, description, order_index, entry_type } = req.body;
  try {
    const { data, error } = await supabase
      .from('portfolio_milestones')
      .update({
        year,
        title,
        role,
        description,
        order_index: parseInt(order_index || '0', 10),
        entry_type: entry_type || 'milestone'
      })
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    return res.json(data[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Delete Milestone
app.delete('/api/milestones/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('portfolio_milestones')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    return res.json({ success: true, message: 'Milestone removed from database.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- PORTFOLIO SOCIALS ENDPOINTS ---

app.get('/api/socials', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolio_socials')
      .select('*');
    if (error) throw error;
    
    const socials = {};
    (data || []).forEach(row => {
      socials[row.key] = row.value;
    });
    
    return res.json({
      github: socials.github || 'https://github.com',
      linkedin: socials.linkedin || 'https://linkedin.com',
      phone: socials.phone || '',
      email: socials.email || 'dhruv@dhruvjaviya.dev',
      resume: socials.resume || ''
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/socials', requireAuth, upload.single('resume_file'), async (req, res) => {
  const { github, linkedin, phone, email, resume } = req.body;
  try {
    let resumeUrl = resume || '';

    if (req.file) {
      const fileExt = path.extname(req.file.originalname);
      const fileName = `${Date.now()}_resume${fileExt}`;
      const storagePath = `resumes/${fileName}`;

      resumeUrl = await uploadAsset(storagePath, req.file.buffer, req.file.mimetype);
    }

    const updates = [
      { key: 'github', value: github || '' },
      { key: 'linkedin', value: linkedin || '' },
      { key: 'phone', value: phone || '' },
      { key: 'email', value: email || '' },
      { key: 'resume', value: resumeUrl || '' }
    ];

    for (const item of updates) {
      const { error } = await supabase
        .from('portfolio_socials')
        .upsert([item], { onConflict: 'key' });
      if (error) throw error;
    }

    return res.json({ success: true, resumeUrl });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- PORTFOLIO PROJECTS ENDPOINTS ---

// Get Projects
app.get('/api/projects', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolio_projects')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw error;
    
    const mapped = (data || []).map(p => ({
      ...p,
      project_type: p.project_type || p.backend_api_url || 'website',
      download_url: p.download_url || p.demo_url || ''
    }));

    return res.json(mapped);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Create/Publish Project
app.post(
  '/api/projects',
  requireAuth,
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'download_file', maxCount: 1 }
  ]),
  async (req, res) => {
    const {
      name,
      slug,
      short_description,
      long_description,
      github_url,
      tech_stack,
      category,
      featured,
      status,
      published,
      display_order,
      project_type // 'website' | 'app' | 'software'
    } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: 'Project name and slug are required.' });
    }
    if (!isValidSlug(slug)) {
      return res.status(400).json({ error: 'Invalid project slug. Use letters, numbers, hyphens, or underscores only.' });
    }

    try {
      // Ensure build folder exists in public/projects/ for website type
      const isWebsite = !project_type || project_type === 'website';
      if (isWebsite && slug) {
        const folderPath = path.resolve(projectsDir, slug);
        if (!folderPath.startsWith(path.resolve(projectsDir) + path.sep)) {
          return res.status(400).json({ error: 'Invalid project path.' });
        }
        if (!fs.existsSync(folderPath)) {
          fs.mkdirSync(folderPath, { recursive: true });
        }
      }

      // 1. Upload Thumbnail to Supabase Storage
      let thumbnailUrl = '';
      if (req.files && req.files['thumbnail']) {
        const file = req.files['thumbnail'][0];
        const fileExt = path.extname(file.originalname);
        const fileName = `${Date.now()}_thumb${fileExt}`;
        const storagePath = `projects/${slug}/${fileName}`;

        thumbnailUrl = await uploadAsset(storagePath, file.buffer, file.mimetype || 'image/png');
      }

      // 2. Upload Download File to Supabase Storage (or Cloudflare R2 if above limit)
      let downloadUrl = '';
      if (req.files && req.files['download_file']) {
        const file = req.files['download_file'][0];
        const fileExt = path.extname(file.originalname).toLowerCase();
        const fileName = `${Date.now()}_download${fileExt}`;
        const storagePath = `projects/${slug}/${fileName}`;

        let mimeType = file.mimetype;
        if (fileExt === '.apk') {
          mimeType = 'application/vnd.android.package-archive';
        } else if (fileExt === '.aab') {
          mimeType = 'application/octet-stream';
        } else if (fileExt === '.exe') {
          mimeType = 'application/x-msdownload';
        }

        downloadUrl = await uploadAsset(storagePath, file.buffer, mimeType || 'application/octet-stream');
      }

      // Parse tech_stack tags
      let parsedTech = [];
      if (tech_stack) {
        try {
          parsedTech = Array.isArray(tech_stack) ? tech_stack : JSON.parse(tech_stack);
        } catch {
          parsedTech = tech_stack.split(',').map(s => s.trim()).filter(Boolean);
        }
      }

      // Save Project metadata in Supabase
      const isPublished = published === 'true' || published === true || status === 'Published';
      const projectUrl = `/projects/${slug}`;

      const { data, error } = await supabase
        .from('portfolio_projects')
        .insert([{
          name,
          slug,
          short_description: short_description || '',
          long_description: long_description || '',
          project_url: projectUrl,
          backend_api_url: project_type || 'website', // Store project_type here
          github_url: github_url || '',
          demo_url: downloadUrl || '', // Store download_url here
          thumbnail_url: thumbnailUrl,
          gallery_images: [],
          tech_stack: parsedTech,
          category: category || 'DEVELOPMENT',
          featured: featured === 'true' || featured === true,
          status: status || 'Draft',
          published: isPublished,
          display_order: parseInt(display_order || '0', 10),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          last_updated: new Date().toISOString()
        }])
        .select();

      if (error) throw error;
      return res.status(201).json(data[0]);
    } catch (err) {
      console.error('[Projects] Error publishing project:', err);
      return res.status(500).json({ error: err.message });
    }
  }
);// Edit/Update Project Metadata
app.put(
  '/api/projects/:id',
  requireAuth,
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'download_file', maxCount: 1 }
  ]),
  async (req, res) => {
    const {
      name,
      slug,
      short_description,
      long_description,
      github_url,
      tech_stack,
      category,
      featured,
      status,
      published,
      display_order,
      project_type
    } = req.body;

    try {
      // 1. Fetch current project to obtain existing assets
      const { data: project, error: getError } = await supabase
        .from('portfolio_projects')
        .select('*')
        .eq('id', req.params.id)
        .single();

      if (getError || !project) {
        return res.status(404).json({ error: 'Project record not found.' });
      }

      // Ensure build folder exists if it was modified for website type
      const currentSlug = slug || project.slug;
      if (!isValidSlug(currentSlug)) {
        return res.status(400).json({ error: 'Invalid project slug. Use letters, numbers, hyphens, or underscores only.' });
      }
      const currentType = project_type || project.backend_api_url || 'website';
      const isWebsite = currentType === 'website';
      
      if (isWebsite && currentSlug) {
        const folderPath = path.resolve(projectsDir, currentSlug);
        if (!folderPath.startsWith(path.resolve(projectsDir) + path.sep)) {
          return res.status(400).json({ error: 'Invalid project path.' });
        }
        if (!fs.existsSync(folderPath)) {
          fs.mkdirSync(folderPath, { recursive: true });
        }
      }

      // 2. Process Thumbnail Update
      let thumbnailUrl = project.thumbnail_url;
      if (req.files && req.files['thumbnail']) {
        const file = req.files['thumbnail'][0];
        const fileExt = path.extname(file.originalname);
        const fileName = `${Date.now()}_thumb${fileExt}`;
        const storagePath = `projects/${currentSlug}/${fileName}`;

        thumbnailUrl = await uploadAsset(storagePath, file.buffer, file.mimetype || 'image/png');
      }

      // 3. Process Download File Update (APK/EXE - Supabase or Cloudflare R2 if above limit)
      let downloadUrl = project.demo_url; // demo_url acts as download_url mapping
      if (req.files && req.files['download_file']) {
        const file = req.files['download_file'][0];
        const fileExt = path.extname(file.originalname).toLowerCase();
        const fileName = `${Date.now()}_download${fileExt}`;
        const storagePath = `projects/${currentSlug}/${fileName}`;

        let mimeType = file.mimetype;
        if (fileExt === '.apk') {
          mimeType = 'application/vnd.android.package-archive';
        } else if (fileExt === '.aab') {
          mimeType = 'application/octet-stream';
        } else if (fileExt === '.exe') {
          mimeType = 'application/x-msdownload';
        }

        downloadUrl = await uploadAsset(storagePath, file.buffer, mimeType || 'application/octet-stream');
      }

      // Parse tech_stack tags
      let parsedTech = project.tech_stack;
      if (tech_stack) {
        try {
          parsedTech = Array.isArray(tech_stack) ? tech_stack : JSON.parse(tech_stack);
        } catch {
          parsedTech = tech_stack.split(',').map(s => s.trim()).filter(Boolean);
        }
      }

      const isPublished = published !== undefined 
        ? (published === 'true' || published === true) 
        : (status === 'Published');

      // 4. Save updates into Supabase
      const { data: updatedProject, error: updateError } = await supabase
        .from('portfolio_projects')
        .update({
          name: name || project.name,
          slug: currentSlug,
          short_description: short_description !== undefined ? short_description : project.short_description,
          long_description: long_description !== undefined ? long_description : project.long_description,
          project_url: `/projects/${currentSlug}`,
          backend_api_url: currentType, // project_type is mapped to backend_api_url
          github_url: github_url !== undefined ? github_url : project.github_url,
          demo_url: downloadUrl, // download_url is mapped to demo_url
          thumbnail_url: thumbnailUrl,
          gallery_images: [],
          tech_stack: parsedTech,
          category: category || project.category,
          featured: featured !== undefined ? (featured === 'true' || featured === true) : project.featured,
          status: status || project.status,
          published: isPublished,
          display_order: display_order !== undefined ? parseInt(display_order, 10) : project.display_order,
          updated_at: new Date().toISOString(),
          last_updated: new Date().toISOString()
        })
        .eq('id', req.params.id)
        .select();

      if (updateError) throw updateError;
      return res.json(updatedProject[0]);
    } catch (err) {
      console.error('[Projects] Error updating project:', err);
      return res.status(500).json({ error: err.message });
    }
  }
);



// Delete Project record from Supabase ONLY (keeps local frontend builds untouched)
app.delete('/api/projects/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('portfolio_projects')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    return res.json({ success: true, message: 'Project metadata successfully removed from Supabase.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ============================================================
// LIVE APPS ENDPOINTS
// ============================================================

// GET all live apps (public)
app.get('/api/live-apps', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolio_live_apps')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return res.json(data || []);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST create live app (auth required)
app.post('/api/live-apps', requireAuth, async (req, res) => {
  const { name, description, type, url, tech_stack, display_order } = req.body;
  if (!name || !url) {
    return res.status(400).json({ error: 'name and url are required' });
  }
  try {
    const { data, error } = await supabase
      .from('portfolio_live_apps')
      .insert([{ name, description: description || '', type: type || 'website', url, tech_stack: tech_stack || '', display_order: display_order || 0 }])
      .select()
      .single();
    if (error) throw error;
    return res.status(201).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PUT update live app (auth required)
app.put('/api/live-apps/:id', requireAuth, async (req, res) => {
  const { name, description, type, url, tech_stack, display_order } = req.body;
  try {
    const { data, error } = await supabase
      .from('portfolio_live_apps')
      .update({ name, description, type, url, tech_stack, display_order })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE live app (auth required)
app.delete('/api/live-apps/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('portfolio_live_apps')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ============================================================
// TECHNOLOGIES ENDPOINTS
// ============================================================

const defaultTechnologies = [
  { name: 'React', category: 'Frontend', display_order: 1 },
  { name: 'Node.js', category: 'Backend', display_order: 2 },
  { name: 'MongoDB', category: 'Database', display_order: 3 },
  { name: 'Socket.io', category: 'Realtime', display_order: 4 },
  { name: 'TypeScript', category: 'Language', display_order: 5 },
  { name: 'Docker', category: 'Devops', display_order: 6 },
  { name: 'Git', category: 'VCS', display_order: 7 },
  { name: 'Firebase', category: 'Backend', display_order: 8 },
  { name: 'Render', category: 'Devops', display_order: 9 },
  { name: 'Cloudinary', category: 'Assets', display_order: 10 },
  { name: 'Supabase', category: 'Database', display_order: 11 },
];

// GET all technologies (public)
app.get('/api/technologies', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('portfolio_technologies')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      return res.json(defaultTechnologies);
    }
    return res.json(data && data.length > 0 ? data : defaultTechnologies);
  } catch (err) {
    return res.json(defaultTechnologies);
  }
});

// POST create technology (auth required)
app.post('/api/technologies', requireAuth, async (req, res) => {
  const { name, category, display_order } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Technology name is required' });
  }
  try {
    const { data, error } = await supabase
      .from('portfolio_technologies')
      .insert([{
        name,
        category: category || 'General',
        display_order: display_order !== undefined ? parseInt(display_order, 10) : 0
      }])
      .select()
      .single();
    if (error) throw error;
    return res.status(201).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PUT update technology (auth required)
app.put('/api/technologies/:id', requireAuth, async (req, res) => {
  const { name, category, display_order } = req.body;
  try {
    const { data, error } = await supabase
      .from('portfolio_technologies')
      .update({
        name,
        category,
        display_order: display_order !== undefined ? parseInt(display_order, 10) : 0
      })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE technology (auth required)
app.delete('/api/technologies/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('portfolio_technologies')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Serve frontend build static files in production (when dist/ exists alongside backend/)
const portfolioDist = path.join(__dirname, '../dist');
if (fs.existsSync(portfolioDist)) {
  app.use(express.static(portfolioDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/projects')) {
      return next();
    }
    return res.sendFile(path.join(portfolioDist, 'index.html'));
  });
}

// 404 handler for unmatched API / route requests (prevents hanging requests)
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  return res.status(404).send('Not found');
});

// Global Express Error Handler for Multer, CORS & file upload errors
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Uploaded file size exceeds the maximum allowed limit (500MB).' });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err && err.message === 'Origin not allowed by CORS policy') {
    return res.status(403).json({ error: err.message });
  }
  if (err && typeof err.message === 'string' && err.message.startsWith('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return handleServerError(res, err, 'Express');
  }
  next();
});

// Process-level safety handlers
process.on('unhandledRejection', (reason) => {
  console.error('[Process] Unhandled Promise Rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[Process] Uncaught Exception:', err);
  process.exit(1);
});

// Initialize auth hash & storage bucket before accepting HTTP requests (avoids startup race conditions)
const startServer = async () => {
  try {
    await initAuth();
    await initBucket();

    const server = app.listen(PORT, () => {
      console.log(`[Server] Portfolio backend running on port ${PORT} (${IS_PRODUCTION ? 'production' : 'development'})`);
    });

    const shutdown = (signal) => {
      console.log(`[Server] Received ${signal}, shutting down gracefully...`);
      server.close(() => process.exit(0));
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('[Startup] Failed to start server:', err?.message || err);
    process.exit(1);
  }
};

startServer();
