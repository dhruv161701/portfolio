-- SQL Migration Schema for Dhruv Javiya Portfolio Backend

-- 1. Create portfolio_stats table
CREATE TABLE IF NOT EXISTS portfolio_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL,
    value NUMERIC NOT NULL,
    suffix TEXT DEFAULT '',
    label TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Create portfolio_milestones table
CREATE TABLE IF NOT EXISTS portfolio_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    year TEXT NOT NULL,
    title TEXT NOT NULL,
    role TEXT NOT NULL,
    description TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Create portfolio_projects table
CREATE TABLE IF NOT EXISTS portfolio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT NOT NULL,
    long_description TEXT NOT NULL,
    project_url TEXT NOT NULL,
    backend_api_url TEXT DEFAULT '',
    github_url TEXT DEFAULT '',
    demo_url TEXT DEFAULT '',
    thumbnail_url TEXT DEFAULT '',
    gallery_images TEXT[] DEFAULT '{}',
    tech_stack TEXT[] DEFAULT '{}',
    category TEXT NOT NULL,
    featured BOOLEAN DEFAULT false,
    status TEXT NOT NULL CHECK (status IN ('Draft', 'Published', 'Archived')),
    published BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Clean existing seed data to prevent duplicate keys on re-runs
TRUNCATE TABLE portfolio_stats CASCADE;
TRUNCATE TABLE portfolio_milestones CASCADE;
TRUNCATE TABLE portfolio_projects CASCADE;

-- Seed portfolio_stats
INSERT INTO portfolio_stats (key, value, suffix, label) VALUES
('years_code', 5, '+', 'YEARS WRITING CODE'),
('projects_shipped', 24, '+', 'SHIPPED PROJECTS'),
('uptime', 99, '%', 'SYSTEM UP-TIME'),
('active_users', 150, 'k+', 'ACTIVE USER BASE');

-- Seed portfolio_milestones
INSERT INTO portfolio_milestones (year, title, role, description, order_index) VALUES
('2024 — PRESENT', 'Senior Systems Architect', 'Scale & Performance', 'Leading engineering on collaborative platforms, designing real-time synchronization pipelines using Socket.io and Redis, and architecting microservices that handle high throughput.', 1),
('2022 — 2024', 'Full Stack Engineer', 'Product Development', 'Developed production-grade React interfaces and robust Node/Express servers. Implemented complex authentication, containerized deployments with Docker, and optimized asset pipelines.', 2),
('2020 — 2022', 'Software Developer', 'Creative Interfaces', 'Focused on UI excellence, responsive layouts, and interactive experiences. Mastered CSS frameworks, layout engineering, and introductory WebGL layers.', 3);

-- Seed portfolio_projects
INSERT INTO portfolio_projects (name, slug, short_description, long_description, project_url, github_url, demo_url, thumbnail_url, tech_stack, category, featured, status, published, display_order) VALUES
('PROJEX', 'projex', 'A real-time co-authoring space connecting developers instantly. Team members can co-build repository files, chat via instant channels, and draft architectures within a canvas.', 'A real-time co-authoring space connecting developers instantly. Team members can co-build repository files, chat via instant channels, and draft architectures within a unified canvas. Features operational transformation algorithms, load balanced socket channels, and redis pub/sub adapters.', '/projects/projex', 'https://github.com', 'https://github.com', '/images/projex.png', ARRAY['REACT', 'SOCKET.IO', 'REDIS', 'EXPRESS', 'MONGODB'], 'REAL-TIME COLLABORATION', true, 'Published', true, 1),
('PROJAM', 'projam', 'An integrated hub managing engineering pipelines, visual sprints, and team velocity. Aggregates GitHub issues, deployment metrics, and team scheduling in one single elegant pane.', 'An integrated hub managing engineering pipelines, visual sprints, and team velocity. Aggregates GitHub issues, deployment metrics, and team scheduling in one single elegant pane. Provides automated kanban boards, live progress bars, and Postgres datastores.', '/projects/projam', 'https://github.com', 'https://github.com', '/images/projam.png', ARRAY['REACT', 'TYPESCRIPT', 'SUPABASE', 'PRISMA', 'POSTGRES'], 'WORKSPACE COLLABORATION', false, 'Published', true, 2),
('CUSTOM DEPLOY', 'custom-deploy', 'An isolated, high-performance hosting pipeline built to automate workspace deployment. Instantly package, build, and deploy project assets under custom server domains.', 'An isolated, high-performance hosting pipeline built to automate workspace deployment. Instantly package, build, and deploy project assets under custom server domains. Built with Docker, Nginx load balancing, and Linux servers.', '/projects/custom-deploy', '', '', '/images/deploy.png', ARRAY['NODE', 'DOCKER', 'NGINX', 'LINUX'], 'INFRASTRUCTURE & DEPLOYMENT', false, 'Published', true, 3);
