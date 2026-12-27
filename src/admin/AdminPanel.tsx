import React, { useState, useEffect } from 'react';
import { 
  Lock, Settings, LogOut, Trash2, Edit3, Save, 
  X, CheckCircle, AlertTriangle, Calendar, Cpu, Eye, Star,
  BookOpen, Download, Globe, Smartphone
} from 'lucide-react';
import { apiUrl } from '../config/api';

export default function AdminPanel() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'));
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'projects' | 'stats' | 'milestones' | 'live-apps' | 'socials' | 'technologies'>('projects');
  const [showChecklist, setShowChecklist] = useState(false);
  
  // Socials state
  const [socialsForm, setSocialsForm] = useState({
    github: '',
    linkedin: '',
    phone: '',
    email: '',
    resume: ''
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  
  // App states
  const [stats, setStats] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [liveApps, setLiveApps] = useState<any[]>([]);
  const [technologies, setTechnologies] = useState<any[]>([]);
  const [detectedFolders, setDetectedFolders] = useState<any[]>([]);
  
  // Loading & logs status
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Milestone form state
  const [milestoneForm, setMilestoneForm] = useState({
    id: '',
    year: '',
    title: '',
    role: '',
    description: '',
    order_index: 0,
    entry_type: 'milestone' as 'milestone' | 'experience'
  });
  const [isEditingMilestone, setIsEditingMilestone] = useState(false);

  // Project form state
  const [projectForm, setProjectForm] = useState({
    id: '',
    name: '',
    slug: '',
    short_description: '',
    long_description: '',
    github_url: '',
    tech_stack: '',
    category: '',
    project_type: 'website' as 'website' | 'app' | 'software',
    featured: false,
    status: 'Draft',
    display_order: 0
  });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [downloadFile, setDownloadFile] = useState<File | null>(null);
  const [isEditingProject, setIsEditingProject] = useState(false);

  // Live App form state
  const [liveAppForm, setLiveAppForm] = useState({
    id: '',
    name: '',
    description: '',
    type: 'website' as 'website' | 'app',
    url: '',
    tech_stack: '',
    display_order: 0
  });
  const [isEditingLiveApp, setIsEditingLiveApp] = useState(false);

  // Technology form state
  const [techForm, setTechForm] = useState({
    id: '',
    name: '',
    category: '',
    display_order: 0
  });
  const [isEditingTech, setIsEditingTech] = useState(false);

  // Verify auth on mount
  useEffect(() => {
    if (token) {
      fetch(apiUrl('/api/auth/verify'), {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => {
        if (!res.ok) {
          localStorage.removeItem('admin_token');
          setToken(null);
        } else {
          loadAllData();
        }
      })
      .catch(() => {
        localStorage.removeItem('admin_token');
        setToken(null);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const loadAllData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      // Load stats
      const statsRes = await fetch(apiUrl('/api/stats'));
      if (statsRes.ok) setStats(await statsRes.json());

      // Load milestones
      const milestonesRes = await fetch(apiUrl('/api/milestones'));
      if (milestonesRes.ok) setMilestones(await milestonesRes.json());

      // Load projects
      const projectsRes = await fetch(apiUrl('/api/projects'));
      if (projectsRes.ok) setProjects(await projectsRes.json());

      // Load live apps
      const liveAppsRes = await fetch(apiUrl('/api/live-apps'));
      if (liveAppsRes.ok) setLiveApps(await liveAppsRes.json());

      // Load technologies
      const techRes = await fetch(apiUrl('/api/technologies'));
      if (techRes.ok) setTechnologies(await techRes.json());

      // Load socials
      const socialsRes = await fetch(apiUrl('/api/socials'));
      if (socialsRes.ok) {
        const data = await socialsRes.json();
        setSocialsForm(data);
      }

      // Load detected build folders
      const foldersRes = await fetch(apiUrl('/api/projects/detect-folders'), { headers });
      if (foldersRes.ok) setDetectedFolders(await foldersRes.json());
    } catch (err) {
      console.error('Error loading admin dashboard data:', err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Login failed');
      } else {
        localStorage.setItem('admin_token', data.token);
        setToken(data.token);
        setPassword('');
      }
    } catch {
      setLoginError('Server authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
  };

  const showStatus = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  // --- STATS HANDLERS ---
  const handleStatUpdate = async (id: string, index: number) => {
    const stat = stats[index];
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/stats/${id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          value: stat.value,
          suffix: stat.suffix,
          label: stat.label
        })
      });
      if (res.ok) {
        showStatus('Statistics updated successfully');
        loadAllData();
      } else {
        const err = await res.json();
        showStatus(err.error || 'Failed to update stats', 'error');
      }
    } catch {
      showStatus('Network error updating stats', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatChange = (index: number, field: string, value: any) => {
    const updated = [...stats];
    updated[index] = { ...updated[index], [field]: value };
    setStats(updated);
  };

  // --- MILESTONES HANDLERS ---
  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const url = apiUrl(isEditingMilestone ? `/api/milestones/${milestoneForm.id}` : '/api/milestones');
    const method = isEditingMilestone ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(milestoneForm)
      });
      if (res.ok) {
        showStatus(`Milestone ${isEditingMilestone ? 'updated' : 'added'} successfully`);
        setMilestoneForm({ id: '', year: '', title: '', role: '', description: '', order_index: 0, entry_type: 'milestone' });
        setIsEditingMilestone(false);
        loadAllData();
      } else {
        const err = await res.json();
        showStatus(err.error || 'Failed to save milestone', 'error');
      }
    } catch {
      showStatus('Network error saving milestone', 'error');
    } finally {
      setLoading(false);
    }
  };

  const startEditMilestone = (m: any) => {
    setMilestoneForm({
      id: m.id,
      year: m.year,
      title: m.title,
      role: m.role,
      description: m.description,
      order_index: m.order_index,
      entry_type: m.entry_type || 'milestone'
    });
    setIsEditingMilestone(true);
  };

  const handleDeleteMilestone = async (id: string) => {
    if (!confirm('Are you sure you want to delete this timeline milestone?')) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/milestones/${id}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showStatus('Milestone deleted successfully');
        loadAllData();
      } else {
        showStatus('Failed to delete milestone', 'error');
      }
    } catch {
      showStatus('Network error deleting milestone', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- PROJECTS HANDLERS ---
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('name', projectForm.name);
    formData.append('slug', projectForm.slug);
    formData.append('short_description', projectForm.short_description);
    formData.append('long_description', projectForm.long_description);
    formData.append('github_url', projectForm.github_url);
    formData.append('tech_stack', projectForm.tech_stack);
    formData.append('category', projectForm.category);
    formData.append('project_type', projectForm.project_type);
    formData.append('featured', String(projectForm.featured));
    formData.append('status', projectForm.status);
    formData.append('published', String(projectForm.status === 'Published'));
    formData.append('display_order', String(projectForm.display_order));

    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }
    if (downloadFile) {
      formData.append('download_file', downloadFile);
    }

    const url = apiUrl(isEditingProject ? `/api/projects/${projectForm.id}` : '/api/projects');
    const method = isEditingProject ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      const data = await res.json();
      if (res.ok) {
        showStatus(`Project metadata ${isEditingProject ? 'updated' : 'published'} successfully!`);
        resetProjectForm();
        loadAllData();
      } else {
        showStatus(data.error || 'Failed to save project', 'error');
      }
    } catch {
      showStatus('Network error saving project metadata', 'error');
    } finally {
      setLoading(false);
    }
  };

  const startEditProject = (p: any) => {
    setProjectForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      short_description: p.short_description || '',
      long_description: p.long_description || '',
      github_url: p.github_url || '',
      tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack.join(', ') : '',
      category: p.category || '',
      project_type: p.project_type || 'website',
      featured: p.featured || false,
      status: p.status || 'Draft',
      display_order: p.display_order || 0
    });
    setIsEditingProject(true);
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project metadata? This will NOT delete any folders in public/projects/.')) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/projects/${id}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showStatus('Project metadata successfully deleted.');
        loadAllData();
      } else {
        showStatus('Failed to delete project metadata', 'error');
      }
    } catch {
      showStatus('Network error deleting project metadata', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetProjectForm = () => {
    setProjectForm({
      id: '',
      name: '',
      slug: '',
      short_description: '',
      long_description: '',
      github_url: '',
      tech_stack: '',
      category: '',
      project_type: 'website',
      featured: false,
      status: 'Draft',
      display_order: 0
    });
    setThumbnailFile(null);
    setDownloadFile(null);
    setIsEditingProject(false);
  };

  // --- LIVE APPS HANDLERS ---
  const handleSaveLiveApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveAppForm.name.trim() || !liveAppForm.url.trim()) {
      showStatus('Name and URL are required', 'error');
      return;
    }
    setLoading(true);
    const url = apiUrl(isEditingLiveApp ? `/api/live-apps/${liveAppForm.id}` : '/api/live-apps');
    const method = isEditingLiveApp ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(liveAppForm)
      });
      if (res.ok) {
        showStatus(`Live app ${isEditingLiveApp ? 'updated' : 'added'} successfully`);
        setLiveAppForm({ id: '', name: '', description: '', type: 'website', url: '', tech_stack: '', display_order: 0 });
        setIsEditingLiveApp(false);
        loadAllData();
      } else {
        const err = await res.json();
        showStatus(err.error || 'Failed to save live app', 'error');
      }
    } catch {
      showStatus('Network error saving live app', 'error');
    } finally {
      setLoading(false);
    }
  };

  const startEditLiveApp = (app: any) => {
    setLiveAppForm({ id: app.id, name: app.name, description: app.description || '', type: app.type || 'website', url: app.url, tech_stack: app.tech_stack || '', display_order: app.display_order || 0 });
    setIsEditingLiveApp(true);
  };

  const handleDeleteLiveApp = async (id: string) => {
    if (!confirm('Delete this live app?')) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/live-apps/${id}`), { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { showStatus('Live app deleted'); loadAllData(); }
      else showStatus('Failed to delete live app', 'error');
    } catch { showStatus('Network error', 'error'); }
    finally { setLoading(false); }
  };

  // --- TECHNOLOGIES HANDLERS ---
  const handleSaveTech = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const url = apiUrl(isEditingTech ? `/api/technologies/${techForm.id}` : '/api/technologies');
    const method = isEditingTech ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(techForm)
      });
      if (res.ok) {
        showStatus(`Technology ${isEditingTech ? 'updated' : 'added'} successfully`);
        setTechForm({ id: '', name: '', category: '', display_order: 0 });
        setIsEditingTech(false);
        loadAllData();
      } else {
        const err = await res.json();
        showStatus(err.error || 'Failed to save technology', 'error');
      }
    } catch {
      showStatus('Network error saving technology', 'error');
    } finally {
      setLoading(false);
    }
  };

  const startEditTech = (t: any) => {
    setTechForm({ id: t.id, name: t.name, category: t.category || '', display_order: t.display_order || 0 });
    setIsEditingTech(true);
  };

  const handleDeleteTech = async (id: string) => {
    if (!confirm('Delete this technology item?')) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/technologies/${id}`), { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { showStatus('Technology deleted'); loadAllData(); }
      else showStatus('Failed to delete technology', 'error');
    } catch { showStatus('Network error', 'error'); }
    finally { setLoading(false); }
  };

  const handleSaveSocials = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('github', socialsForm.github);
    formData.append('linkedin', socialsForm.linkedin);
    formData.append('phone', socialsForm.phone);
    formData.append('email', socialsForm.email);
    formData.append('resume', socialsForm.resume);
    if (resumeFile) {
      formData.append('resume_file', resumeFile);
    }

    try {
      const res = await fetch(apiUrl('/api/socials'), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        showStatus('Social links and contact info updated successfully');
        setResumeFile(null);
        const fileInput = document.getElementById('resume-file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        if (data.resumeUrl) {
          setSocialsForm(f => ({ ...f, resume: data.resumeUrl }));
        }
        loadAllData();
      } else {
        const err = await res.json();
        showStatus(err.error || 'Failed to update socials', 'error');
      }
    } catch {
      showStatus('Network error updating socials', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Login Card Render
  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black font-sans px-4">
        <style>{`
          @media (hover: hover) and (pointer: fine) {
            body,
            a,
            button,
            input,
            select,
            textarea,
            [role="button"] {
              cursor: auto !important;
            }
            a, button, select, [role="button"], input[type="submit"] {
              cursor: pointer !important;
            }
            input[type="text"], input[type="password"], textarea {
              cursor: text !important;
            }
          }
        `}</style>
        <div className="w-full max-w-md p-8 rounded-3xl border border-white-10 shadow-2xl relative overflow-hidden"
             style={{ backgroundColor: 'rgba(10, 10, 10, 0.8)', backdropFilter: 'blur(16px)' }}>
          <div 
            className="absolute inset-0 bg-radial-glow from-accent-10 to-transparent opacity-40" 
            style={{ pointerEvents: 'none' }}
          />
          <div className="flex flex-col items-center gap-4 z-content relative">
            <div className="w-12 h-12 bg-white-10 rounded-full flex items-center justify-center border border-white-10 text-accent">
              <Lock size={20} />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight uppercase">Portfolio Console</h1>
            <p className="text-xs text-secondary text-center max-w-xs">Enter your authorization password key below to manage database settings.</p>
            
            <form onSubmit={handleLogin} className="w-full flex flex-col gap-4 mt-4">
              <input 
                type="password" 
                placeholder="PASSWORD KEY"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white-5 border border-white-10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-secondary focus:outline-none focus:border-accent text-center font-mono tracking-widest"
              />
              {loginError && <span className="text-red-400 text-xs text-center font-mono">{loginError}</span>}
              <button 
                type="submit" 
                className="w-full bg-white text-black text-xs font-mono font-bold py-3.5 rounded-xl transition-all duration-300 hover:bg-accent hover:text-black mt-2"
              >
                ENTER DASHBOARD
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Render
  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col pb-20 relative">
      <style>{`
        @media (hover: hover) and (pointer: fine) {
          body,
          a,
          button,
          input,
          select,
          textarea,
          [role="button"] {
            cursor: auto !important;
          }
          a, button, select, [role="button"], input[type="submit"] {
            cursor: pointer !important;
          }
          input[type="text"], input[type="password"], textarea {
            cursor: text !important;
          }
          input:not([type="file"]):not([type="checkbox"]), select, textarea {
            color: #ffffff !important;
            background-color: rgba(255, 255, 255, 0.05) !important;
          }
          option {
            color: #ffffff !important;
            background-color: #000000 !important;
          }
        }
      `}</style>
      <div 
        className="absolute inset-0 bg-radial-glow from-accent-5 to-transparent opacity-30" 
        style={{ pointerEvents: 'none' }}
      />
      
      {/* Integration Checklist Modal */}
      {showChecklist && (
        <div
          onClick={() => setShowChecklist(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', backdropFilter:'blur(8px)', zIndex:99998, display:'flex', alignItems:'center', justifyContent:'center', padding:'24px' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ background:'#0d0d0d', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'20px', padding:'32px', maxWidth:'660px', width:'100%', maxHeight:'85vh', overflowY:'auto', position:'relative', zIndex:99999 }}
          >
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
              <span style={{ fontWeight:900, fontSize:'16px', color:'white' }}>🚀 Sub-App Integration Checklist</span>
              <button onClick={() => setShowChecklist(false)} style={{ background:'none', border:'none', color:'#666', cursor:'pointer' }}><X size={18}/></button>
            </div>
            {[
              { step:'1 — Environment Variables', desc: 'Create both .env.development and .env.production:', code: 'VITE_BASE_PATH=/projects/projectname\nVITE_API_URL=https://projectname.onrender.com' },
              { step:'2 — Fix Router (src/App.jsx)', desc: 'Without basename, links go to the portfolio root instead of your sub-app:', code: '// ❌ Wrong\n<BrowserRouter>\n\n// ✅ Correct\n<BrowserRouter basename={import.meta.env.VITE_BASE_PATH || \'/\'}>' },
              { step:'3 — Fix Axios 401 Interceptor', desc: 'After login, kicked to http://localhost:5173/login? Fix the error handler:', code: "const basePath = import.meta.env.VITE_BASE_PATH || '';\nconst publicPaths = [`${basePath}/login`, `${basePath}/register`, '/login', '/register'];\nif (!publicPaths.includes(window.location.pathname)) {\n  localStorage.removeItem('token');\n  window.location.href = `${basePath}/login`;\n}" },
              { step:'4 — Fix Vite Config', desc: 'Set base: "./" so built index.html uses relative asset paths (no white screen):', code: "export default defineConfig({\n  plugins: [react()],\n  base: './'  // ./assets/... not /assets/...\n})" },
              { step:'5 — Build & Copy', desc: 'Run build then copy dist/* to public/projects/projectname/', code: 'npm run build\n# Copy dist/* → public/projects/projectname/' },
            ].map(({ step, desc, code }) => (
              <div key={step} style={{ marginBottom:'20px' }}>
                <div style={{ fontSize:'10px', fontWeight:700, color:'#6ee7b7', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'6px' }}>Step {step}</div>
                <p style={{ fontSize:'12px', color:'#94a3b8', marginBottom:'8px' }}>{desc}</p>
                <pre style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'10px', padding:'12px', fontSize:'11px', color:'#a0aec0', overflowX:'auto', margin:0, whiteSpace:'pre-wrap' }}>{code}</pre>
              </div>
            ))}
            <div style={{ marginTop:'16px', borderTop:'1px solid rgba(255,255,255,0.08)', paddingTop:'16px' }}>
              <div style={{ fontSize:'10px', fontWeight:700, color:'#fbbf24', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'10px' }}>Quick Symptom → Fix</div>
              {[
                ['White screen at /projects/name/', 'Set base: \'./\' in vite.config.js'],
                ['Links go to http://localhost:5173/login', 'Add basename to BrowserRouter'],
                ['Kicked to /login after signing in', 'Fix Axios 401 interceptor basePath'],
              ].map(([s, f]) => (
                <div key={s} style={{ display:'flex', gap:'12px', padding:'6px 0', borderBottom:'1px solid rgba(255,255,255,0.04)', fontSize:'11px' }}>
                  <span style={{ color:'#f87171', fontFamily:'monospace', flex:1 }}>{s}</span>
                  <span style={{ color:'#6ee7b7', fontFamily:'monospace', flex:1 }}>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-white-10 px-8 py-6 flex justify-between items-center bg-black/60 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] bg-white-10 border border-white-10 px-2 py-0.5 rounded text-accent uppercase font-bold">ADMIN PANEL</span>
          <span className="font-mono text-xs text-secondary">dhruvjaviya.dev</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowChecklist(true)}
            className="flex items-center gap-2 text-[10px] font-mono border border-accent/40 text-accent px-3 py-2 rounded-full hover:border-accent hover:bg-accent/10 transition-all duration-300"
          >
            <BookOpen size={12} /> INTEGRATION CHECKLIST
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-[10px] font-mono border border-white-10 text-white px-3 py-2 rounded-full hover:border-white transition-all duration-300"
          >
            <LogOut size={12} /> LOGOUT
          </button>
        </div>
      </header>

      {/* Main Content container */}
      <main className="max-w-6xl mx-auto w-full px-8 mt-8 flex flex-col md:flex-row gap-8 relative z-10">
        
        {/* Navigation panel */}
        <aside className="md:w-64 flex flex-col gap-2 shrink-0">
          <button 
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all duration-300 ${activeTab === 'projects' ? 'bg-white-10 border border-white-10 text-accent font-bold' : 'border border-transparent hover:bg-white-5 text-secondary'}`}
          >
            <Cpu size={14} /> PROJECTS & DEPLOYMENTS
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all duration-300 ${activeTab === 'stats' ? 'bg-white-10 border border-white-10 text-accent font-bold' : 'border border-transparent hover:bg-white-5 text-secondary'}`}
          >
            <Settings size={14} /> METRICS EDITOR
          </button>
          <button 
            onClick={() => setActiveTab('milestones')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all duration-300 ${activeTab === 'milestones' ? 'bg-white-10 border border-white-10 text-accent font-bold' : 'border border-transparent hover:bg-white-5 text-secondary'}`}
          >
            <Calendar size={14} /> TIMELINE EDITOR
          </button>
          <button 
            onClick={() => setActiveTab('live-apps')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all duration-300 ${activeTab === 'live-apps' ? 'bg-white-10 border border-white-10 text-accent font-bold' : 'border border-transparent hover:bg-white-5 text-secondary'}`}
          >
            <Globe size={14} /> LIVE APPS
          </button>
          <button 
            onClick={() => setActiveTab('technologies')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all duration-300 ${activeTab === 'technologies' ? 'bg-white-10 border border-white-10 text-accent font-bold' : 'border border-transparent hover:bg-white-5 text-secondary'}`}
          >
            <Cpu size={14} /> TECHNOLOGIES MANAGER
          </button>
          <button 
            onClick={() => setActiveTab('socials')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all duration-300 ${activeTab === 'socials' ? 'bg-white-10 border border-white-10 text-accent font-bold' : 'border border-transparent hover:bg-white-5 text-secondary'}`}
          >
            <Settings size={14} /> SOCIALS MANAGER
          </button>
        </aside>

        {/* Action feedback banner */}
        {message && (
          <div 
            className="animate-slide-up"
            style={{
              position: 'fixed',
              bottom: '32px',
              right: '32px',
              padding: '16px 24px',
              borderRadius: '12px',
              border: message.type === 'success' ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(239, 68, 68, 0.4)',
              backgroundColor: message.type === 'success' ? 'rgba(20, 83, 45, 0.95)' : 'rgba(127, 29, 29, 0.95)',
              color: message.type === 'success' ? '#4ade80' : '#f87171',
              zIndex: 99999,
              fontSize: '11px',
              fontFamily: 'monospace',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backdropFilter: 'blur(12px)',
              maxWidth: '380px',
              lineHeight: '1.4'
            }}
          >
            {message.type === 'success' ? <CheckCircle size={14} className="shrink-0" /> : <AlertTriangle size={14} className="shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Tab views */}
        <section className="flex-grow min-w-0">
          
          {/* TAB 1: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="flex flex-col gap-8">
              
              {/* Form card */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6 relative overflow-hidden">
                <h2 className="text-lg font-black uppercase tracking-tight text-white mb-4">
                  {isEditingProject ? 'Edit Project Metadata' : 'Publish New Project'}
                </h2>
                
                <form onSubmit={handleSaveProject} className="flex flex-col gap-5">

                  {/* Project Type Toggle */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Project Type</label>
                    <div className="flex gap-2">
                      {(['website', 'app', 'software'] as const).map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectForm(prev => ({ ...prev, project_type: type }))}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] font-mono font-bold border transition-all duration-200 ${
                            projectForm.project_type === type
                              ? 'bg-white text-black border-white'
                              : 'bg-transparent text-secondary border-white-10 hover:border-white-30'
                          }`}
                        >
                          {type === 'website' && <Globe size={10} />}
                          {type === 'app' && <Smartphone size={10} />}
                          {type === 'software' && <Download size={10} />}
                          {type.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Project Folder Dropdown / Slug Text Field */}
                    {!isEditingProject ? (
                      projectForm.project_type === 'website' ? (
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-mono text-secondary uppercase">Project Build Folder</label>
                          <select 
                            required
                            value={projectForm.slug}
                            onChange={e => {
                              const val = e.target.value;
                              const matched = detectedFolders.find(f => f.name === val);
                              setProjectForm(prev => ({
                                ...prev,
                                slug: val,
                                name: val ? val.toUpperCase() : ''
                              }));
                              if (matched && matched.isValid && matched.isNestedDist) {
                                showStatus(`Warning: index.html is nested inside "dist/". For clean URLs, make sure index.html sits directly under public/projects/${val}/.`, 'error');
                              } else if (matched && !matched.isValid) {
                                showStatus(`Folder "${val}" is missing index.html or assets/ directory!`, 'error');
                              }
                            }}
                            className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                          >
                            <option value="" className="bg-black">SELECT LOCAL BUILD FOLDER</option>
                            {detectedFolders.map(f => (
                              <option 
                                key={f.name} 
                                value={f.name} 
                                disabled={!f.isValid && projectForm.status !== 'Draft'}
                                className="bg-black text-white"
                              >
                                {f.name} ({f.isValid ? (f.isNestedDist ? '⚠️ Ready inside dist/' : '✅ Ready to Publish') : `❌ Invalid Build`})
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-mono text-secondary uppercase">Project Slug</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. my-app-slug"
                            value={projectForm.slug}
                            onChange={e => {
                              const val = e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '');
                              setProjectForm(prev => ({ ...prev, slug: val }));
                            }}
                            className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                          />
                        </div>
                      )
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-mono text-secondary uppercase">Project Slug (Folder Lock)</label>
                        <input 
                          type="text" 
                          readOnly 
                          value={projectForm.slug}
                          className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-secondary cursor-not-allowed focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Project Display Name</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. PROJEX"
                        value={projectForm.name}
                        onChange={e => setProjectForm(prev => ({ ...prev, name: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Category</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. REAL-TIME COLLABORATION"
                        value={projectForm.category}
                        onChange={e => setProjectForm(prev => ({ ...prev, category: e.target.value.toUpperCase() }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Technology Stack (Comma separated)</label>
                      <input 
                        type="text" 
                        required
                        placeholder="REACT, NODE, SOCKET.IO, REDIS"
                        value={projectForm.tech_stack}
                        onChange={e => setProjectForm(prev => ({ ...prev, tech_stack: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">GitHub URL</label>
                      <input 
                        type="url" 
                        placeholder="https://github.com/..."
                        value={projectForm.github_url}
                        onChange={e => setProjectForm(prev => ({ ...prev, github_url: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>



                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Display Order (Sorting Index)</label>
                      <input 
                        type="number" 
                        placeholder="0"
                        value={projectForm.display_order}
                        onChange={e => setProjectForm(prev => ({ ...prev, display_order: parseInt(e.target.value || '0', 10) }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Publish Status</label>
                      <select 
                        value={projectForm.status}
                        onChange={e => setProjectForm(prev => ({ ...prev, status: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      >
                        <option value="Draft" className="bg-black">Draft</option>
                        <option value="Published" className="bg-black">Published</option>
                        <option value="Archived" className="bg-black">Archived</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-6 px-2 mt-4">
                      <label className="flex items-center gap-3 cursor-pointer text-xs font-mono text-secondary select-none">
                        <input 
                          type="checkbox"
                          checked={projectForm.featured}
                          onChange={e => setProjectForm(prev => ({ ...prev, featured: e.target.checked }))}
                          className="accent-accent w-4 h-4 rounded border-white-10 bg-white-5"
                        />
                        FEATURED PROJECT
                      </label>
                    </div>
                  </div>

                  {/* Thumbnail + Optional Download File */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">
                        Thumbnail Image {isEditingProject && '(Leave empty to keep existing)'}
                      </label>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => {
                          if (e.target.files && e.target.files.length > 0) {
                            setThumbnailFile(e.target.files[0]);
                          }
                        }}
                        className="text-xs text-secondary file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border file:border-white-10 file:text-[10px] file:font-mono file:bg-white-5 file:text-white file:cursor-pointer hover:file:bg-white-10"
                      />
                    </div>

                    {/* APK / EXE upload for app/software types */}
                    {(projectForm.project_type === 'app' || projectForm.project_type === 'software') && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-mono text-secondary uppercase">
                          {projectForm.project_type === 'app' ? 'APK File (Android App)' : 'EXE / Installer File'} {isEditingProject && '(Leave empty to keep existing)'}
                        </label>
                        <input 
                          type="file" 
                          accept={projectForm.project_type === 'app' ? '.apk,.aab' : '.exe,.msi,.dmg,.deb,.zip'}
                          onChange={e => {
                            if (e.target.files && e.target.files.length > 0) {
                              setDownloadFile(e.target.files[0]);
                            }
                          }}
                          className="text-xs text-secondary file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border file:border-accent/40 file:text-[10px] file:font-mono file:bg-accent/10 file:text-accent file:cursor-pointer hover:file:bg-accent/20"
                        />
                        <span className="text-[10px] text-secondary/60 font-mono">
                          {projectForm.project_type === 'app' ? 'Accepts .apk, .aab' : 'Accepts .exe, .msi, .dmg, .deb, .zip'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Descriptions */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono text-secondary uppercase">Short Description (Displays on Card)</label>
                    <textarea 
                      required
                      rows={2}
                      placeholder="e.g. A real-time co-authoring space connecting developers instantly."
                      value={projectForm.short_description}
                      onChange={e => setProjectForm(prev => ({ ...prev, short_description: e.target.value }))}
                      className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono text-secondary uppercase">Long Description (Project Details)</label>
                    <textarea 
                      required
                      rows={4}
                      placeholder="Explain features, architectures, challenges and solution in detail..."
                      value={projectForm.long_description}
                      onChange={e => setProjectForm(prev => ({ ...prev, long_description: e.target.value }))}
                      className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                    />
                  </div>



                  {/* Form actions */}
                  <div className="flex gap-3 justify-end mt-2">
                    {isEditingProject && (
                      <button 
                        type="button" 
                        onClick={resetProjectForm}
                        className="px-5 py-2.5 rounded-full border border-white-10 text-[10px] font-mono text-secondary hover:border-white transition-all duration-300"
                      >
                        CANCEL
                      </button>
                    )}
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="px-6 py-2.5 rounded-full bg-white text-black font-mono font-bold text-[10px] hover:bg-accent hover:text-black transition-all duration-300"
                    >
                      {loading ? 'PROCESSING...' : (isEditingProject ? 'SAVE CHANGES' : 'PUBLISH PROJECT')}
                    </button>
                  </div>
                </form>
              </div>

              {/* Projects List Card */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-lg font-black uppercase tracking-tight text-white mb-4">Published Projects Metadata</h2>
                
                <div className="flex flex-col gap-3">
                  {projects.map(p => (
                    <div key={p.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 border border-white-5 rounded-xl bg-white-2 gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {p.thumbnail_url ? (
                          <img src={p.thumbnail_url} alt={p.name} style={{ width: '40px', height: '40px', minWidth: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }} className="shrink-0" />
                        ) : (
                          <div style={{ width: '40px', height: '40px', minWidth: '40px', borderRadius: '6px' }} className="bg-white-5 border border-white-10 flex items-center justify-center shrink-0">
                            <Eye size={14} className="text-secondary" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-xs font-bold text-white uppercase tracking-tight truncate">{p.name}</h3>
                            <span className="text-[9px] font-mono bg-white-10 border border-white-10 px-1.5 py-0.5 rounded text-secondary uppercase">{p.category}</span>
                            {p.project_type && p.project_type !== 'website' && (
                              <span className="text-[9px] font-mono bg-accent/10 border border-accent/30 px-1.5 py-0.5 rounded text-accent uppercase">{p.project_type}</span>
                            )}
                            {p.featured && <span className="text-[9px] font-mono bg-accent/20 border border-accent/30 px-1.5 py-0.5 rounded text-accent flex items-center gap-1"><Star size={8} fill="currentColor" /> FEATURED</span>}
                          </div>
                          <span className="text-[10px] text-secondary font-mono block mt-0.5">/projects/{p.slug} · {p.status}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 self-end sm:self-center shrink-0">
                        <button 
                          onClick={() => startEditProject(p)}
                          className="p-2 border border-white-10 rounded-lg hover:border-white text-secondary hover:text-white transition-colors"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProject(p.id)}
                          className="p-2 border border-red-950 rounded-lg hover:border-red-600 text-red-900 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {projects.length === 0 && (
                    <div className="text-center py-8 text-xs text-secondary font-mono border border-dashed border-white-10 rounded-xl">
                      No project metadata entries registered in the database.
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: METRICS */}
          {activeTab === 'stats' && (
            <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
              <h2 className="text-lg font-black uppercase tracking-tight text-white mb-2">Metrics Counter Editor</h2>
              <p className="text-xs text-secondary mb-6 font-mono">Modify the numeric values and suffixes rendered in the About statistics counter section.</p>
              
              <div className="flex flex-col gap-6">
                {stats.map((s, idx) => (
                  <div key={s.id} className="p-5 border border-white-5 rounded-xl bg-white-2 flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-mono text-secondary uppercase">Metric Key</label>
                        <input 
                          type="text" 
                          readOnly
                          value={s.key}
                          className="bg-white-5 border border-white-10 rounded-xl px-3 py-2.5 text-xs text-secondary cursor-not-allowed"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-mono text-secondary uppercase">Counter Value</label>
                        <input 
                          type="number" 
                          required
                          value={s.value}
                          onChange={e => handleStatChange(idx, 'value', e.target.value)}
                          className="bg-white-5 border border-white-10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-mono text-secondary uppercase">Suffix (e.g. +, %, k+)</label>
                        <input 
                          type="text" 
                          value={s.suffix || ''}
                          onChange={e => handleStatChange(idx, 'suffix', e.target.value)}
                          className="bg-white-5 border border-white-10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div className="flex flex-col gap-1 sm:col-span-1">
                        <label className="text-[10px] font-mono text-secondary uppercase">Save</label>
                        <button 
                          onClick={() => handleStatUpdate(s.id, idx)}
                          disabled={loading}
                          className="w-full bg-white text-black font-mono font-bold text-[10px] py-2.5 rounded-xl hover:bg-accent hover:text-black transition-all duration-300 flex items-center justify-center gap-2"
                        >
                          <Save size={12} /> SAVE
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-mono text-secondary uppercase">Display Description Label</label>
                      <input 
                        type="text" 
                        required
                        value={s.label}
                        onChange={e => handleStatChange(idx, 'label', e.target.value)}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TIMELINE MILESTONES */}
          {activeTab === 'milestones' && (
            <div className="flex flex-col gap-8">
              
              {/* Form card */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-lg font-black uppercase tracking-tight text-white mb-4">
                  {isEditingMilestone ? 'Edit Timeline Milestone' : 'Add Milestone'}
                </h2>
                
                <form onSubmit={handleSaveMilestone} className="flex flex-col gap-4">
                  {/* Entry Type Toggle */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Entry Type</label>
                    <div className="flex gap-2">
                      {(['milestone', 'experience'] as const).map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setMilestoneForm(prev => ({ ...prev, entry_type: type }))}
                          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold border transition-all duration-200 ${milestoneForm.entry_type === type ? 'border-accent bg-accent/10 text-accent' : 'border-white-10 text-secondary hover:border-white-20'}`}
                        >
                          {type === 'milestone' ? '🎓 Milestone / Education' : '💼 Work Experience'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Year Range (e.g. 2024 — PRESENT)</label>
                      <input 
                        type="text" 
                        required
                        placeholder="2024 — PRESENT"
                        value={milestoneForm.year}
                        onChange={e => setMilestoneForm(prev => ({ ...prev, year: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Title / Category</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Scale & Performance"
                        value={milestoneForm.title}
                        onChange={e => setMilestoneForm(prev => ({ ...prev, title: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Role</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Senior Systems Architect"
                        value={milestoneForm.role}
                        onChange={e => setMilestoneForm(prev => ({ ...prev, role: e.target.value }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono text-secondary uppercase">Sorting Display Index</label>
                      <input 
                        type="number" 
                        required
                        value={milestoneForm.order_index}
                        onChange={e => setMilestoneForm(prev => ({ ...prev, order_index: parseInt(e.target.value || '0', 10) }))}
                        className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono text-secondary uppercase">Description Summary</label>
                    <textarea 
                      required
                      rows={3}
                      placeholder="Summarize the timeline milestone accomplishments..."
                      value={milestoneForm.description}
                      onChange={e => setMilestoneForm(prev => ({ ...prev, description: e.target.value }))}
                      className="bg-white-5 border border-white-10 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex justify-end gap-3 mt-2">
                    {isEditingMilestone && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setMilestoneForm({ id: '', year: '', title: '', role: '', description: '', order_index: 0, entry_type: 'milestone' });
                          setIsEditingMilestone(false);
                        }}
                        className="px-5 py-2.5 rounded-full border border-white-10 text-[10px] font-mono text-secondary hover:border-white transition-colors"
                      >
                        CANCEL
                      </button>
                    )}
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="px-6 py-2.5 rounded-full bg-white text-black font-mono font-bold text-[10px] hover:bg-accent hover:text-black transition-all duration-300"
                    >
                      {loading ? 'SAVING...' : (isEditingMilestone ? 'SAVE CHANGES' : 'ADD MILESTONE')}
                    </button>
                  </div>
                </form>
              </div>

              {/* Milestones List Card */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-lg font-black uppercase tracking-tight text-white mb-4">Milestones Timeline</h2>
                
                <div className="flex flex-col gap-4">
                  {milestones.map(m => (
                    <div key={m.id} className="p-4 border border-white-5 rounded-xl bg-white-2 flex justify-between items-start gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-accent font-semibold">{m.year}</span>
                          <span className="text-white text-sm font-bold uppercase tracking-tight">{m.role}</span>
                          <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border ${m.entry_type === 'experience' ? 'border-emerald-500/40 text-emerald-400' : 'border-blue-500/40 text-blue-400'}`}>
                            {m.entry_type === 'experience' ? 'EXPERIENCE' : 'MILESTONE'}
                          </span>
                        </div>
                        <span className="text-[10px] text-secondary font-mono block mt-1">{m.title} (Order: {m.order_index})</span>
                        <p className="text-xs text-secondary mt-2 leading-relaxed max-w-2xl">{m.description}</p>
                      </div>
                      
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => startEditMilestone(m)}
                          className="p-2 border border-white-10 rounded-lg hover:border-white text-secondary hover:text-white transition-colors"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteMilestone(m.id)}
                          className="p-2 border border-red-950 rounded-lg hover:border-red-600 text-red-900 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {milestones.length === 0 && (
                    <div className="text-center py-8 text-xs text-secondary font-mono border border-dashed border-white-10 rounded-xl">
                      No milestone timeline entries found.
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: LIVE APPS */}
          {activeTab === 'live-apps' && (
            <div className="flex flex-col gap-8">

              {/* Form */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-lg font-black uppercase tracking-tight text-white mb-6">
                  {isEditingLiveApp ? 'Edit Live App' : 'Add Live App'}
                </h2>
                <form onSubmit={handleSaveLiveApp} className="flex flex-col gap-5">

                  {/* Type toggle */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Type</label>
                    <div className="flex gap-2">
                      {(['website', 'app'] as const).map(t => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setLiveAppForm(f => ({ ...f, type: t }))}
                          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold border transition-all duration-200 ${liveAppForm.type === t ? 'border-accent bg-accent/10 text-accent' : 'border-white-10 text-secondary hover:border-white-20'}`}
                        >
                          {t === 'website' ? '🌐 WEBSITE' : '📱 APP'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Name *</label>
                    <input
                      type="text"
                      value={liveAppForm.name}
                      onChange={e => setLiveAppForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Manage My Penny"
                      required
                      className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white placeholder-secondary focus:outline-none focus:border-accent"
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Description (1–2 lines)</label>
                    <textarea
                      value={liveAppForm.description}
                      onChange={e => setLiveAppForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="Short description of what this app does..."
                      rows={2}
                      className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white placeholder-secondary focus:outline-none focus:border-accent resize-none"
                    />
                  </div>

                  {/* URL */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">
                      {liveAppForm.type === 'app' ? 'Download URL (APK link)' : 'Website URL'} *
                    </label>
                    <input
                      type="url"
                      value={liveAppForm.url}
                      onChange={e => setLiveAppForm(f => ({ ...f, url: e.target.value }))}
                      placeholder={liveAppForm.type === 'app' ? 'https://drive.google.com/...' : 'https://yourapp.com'}
                      required
                      className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white placeholder-secondary focus:outline-none focus:border-accent"
                    />
                  </div>

                  {/* Tech Stack */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Tech Stack (comma separated)</label>
                    <input
                      type="text"
                      value={liveAppForm.tech_stack}
                      onChange={e => setLiveAppForm(f => ({ ...f, tech_stack: e.target.value }))}
                      placeholder="e.g. React, Node.js, MongoDB"
                      className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white placeholder-secondary focus:outline-none focus:border-accent"
                    />
                  </div>

                  {/* Display Order */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Display Order</label>
                    <input
                      type="number"
                      value={liveAppForm.display_order}
                      onChange={e => setLiveAppForm(f => ({ ...f, display_order: Number(e.target.value) }))}
                      className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent w-28"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 bg-accent text-white text-xs font-mono font-bold px-6 py-3 rounded-xl hover:bg-accent/80 transition-all disabled:opacity-50"
                    >
                      <Save size={13} /> {isEditingLiveApp ? 'UPDATE APP' : 'ADD APP'}
                    </button>
                    {isEditingLiveApp && (
                      <button
                        type="button"
                        onClick={() => { setLiveAppForm({ id: '', name: '', description: '', type: 'website', url: '', tech_stack: '', display_order: 0 }); setIsEditingLiveApp(false); }}
                        className="flex items-center gap-2 border border-white-10 text-secondary text-xs font-mono px-5 py-3 rounded-xl hover:border-white-20 transition-all"
                      >
                        <X size={13} /> CANCEL
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Published list */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-sm font-black uppercase tracking-tight text-white mb-4">
                  Published Live Apps ({liveApps.length})
                </h2>
                <div className="flex flex-col gap-3">
                  {liveApps.map((app: any) => (
                    <div key={app.id} className="flex items-center justify-between gap-4 bg-white-5 border border-white-10 rounded-xl px-4 py-3">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white truncate">{app.name}</span>
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${app.type === 'app' ? 'border-yellow-500/40 text-yellow-400' : 'border-accent/40 text-accent'}`}>
                            {app.type === 'app' ? 'APP' : 'WEB'}
                          </span>
                        </div>
                        <span className="text-xs text-secondary truncate font-mono">{app.url}</span>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => startEditLiveApp(app)} className="text-xs font-mono border border-white-10 text-secondary px-3 py-1.5 rounded-lg hover:text-white hover:border-white-20 transition-all flex items-center gap-1">
                          <Edit3 size={11} /> EDIT
                        </button>
                        <button onClick={() => handleDeleteLiveApp(app.id)} className="text-xs font-mono border border-red-500/30 text-red-400 px-3 py-1.5 rounded-lg hover:border-red-500/60 transition-all flex items-center gap-1">
                          <Trash2 size={11} /> DELETE
                        </button>
                      </div>
                    </div>
                  ))}
                  {liveApps.length === 0 && (
                    <div className="text-center py-8 text-xs text-secondary font-mono border border-dashed border-white-10 rounded-xl">
                      No live apps added yet. Add your first one above.
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: SOCIALS MANAGER */}
          {activeTab === 'socials' && (
            <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
              <h2 className="text-lg font-black uppercase tracking-tight text-white mb-6">
                Social Media &amp; Contact Info
              </h2>
              <form onSubmit={handleSaveSocials} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono text-secondary uppercase">GitHub URL</label>
                  <input
                    type="url"
                    value={socialsForm.github}
                    onChange={e => setSocialsForm(f => ({ ...f, github: e.target.value }))}
                    placeholder="https://github.com/yourusername"
                    className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono text-secondary uppercase">LinkedIn URL</label>
                  <input
                    type="url"
                    value={socialsForm.linkedin}
                    onChange={e => setSocialsForm(f => ({ ...f, linkedin: e.target.value }))}
                    placeholder="https://linkedin.com/in/yourusername"
                    className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono text-secondary uppercase">Phone Number (Call link)</label>
                  <input
                    type="text"
                    value={socialsForm.phone}
                    onChange={e => setSocialsForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="e.g. +91 98765 43210"
                    className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono text-secondary uppercase">Email Address (Mail link)</label>
                  <input
                    type="email"
                    value={socialsForm.email}
                    onChange={e => setSocialsForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="e.g. email@domain.com"
                    className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono text-secondary uppercase">Resume Link (URL)</label>
                  <input
                    type="url"
                    value={socialsForm.resume}
                    onChange={e => setSocialsForm(f => ({ ...f, resume: e.target.value }))}
                    placeholder="Paste direct PDF URL or Google Drive link"
                    className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono text-secondary uppercase">Upload New Resume (PDF file)</label>
                  <input
                    id="resume-file-input"
                    type="file"
                    accept=".pdf"
                    onChange={e => setResumeFile(e.target.files?.[0] || null)}
                    className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent file:bg-white-10 file:border-none file:text-white file:text-xs file:font-mono file:px-3 file:py-1.5 file:rounded-lg file:cursor-pointer file:hover:bg-white-20 file:transition-all"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 bg-accent text-white text-xs font-mono font-bold px-6 py-3 rounded-xl hover:bg-accent/80 transition-all disabled:opacity-50"
                  >
                    <Save size={13} /> {loading ? 'SAVING...' : 'SAVE CONTACT INFO'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 6: TECHNOLOGIES MANAGER */}
          {activeTab === 'technologies' && (
            <div className="flex flex-col gap-8">
              {/* Form */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-lg font-black uppercase tracking-tight text-white mb-6">
                  {isEditingTech ? 'Edit Technology' : 'Add New Technology'}
                </h2>
                <form onSubmit={handleSaveTech} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-mono text-secondary uppercase">Technology Name *</label>
                      <input
                        type="text"
                        required
                        value={techForm.name}
                        onChange={e => setTechForm(f => ({ ...f, name: e.target.value }))}
                        placeholder="e.g. React, Node.js, PostgreSQL"
                        className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-mono text-secondary uppercase">Category</label>
                      <input
                        type="text"
                        value={techForm.category}
                        onChange={e => setTechForm(f => ({ ...f, category: e.target.value }))}
                        placeholder="e.g. Frontend, Backend, Database, Devops"
                        className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-secondary uppercase">Display Order Index</label>
                    <input
                      type="number"
                      value={techForm.display_order}
                      onChange={e => setTechForm(f => ({ ...f, display_order: Number(e.target.value) }))}
                      className="bg-white-5 border border-white-10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent w-32"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 bg-accent text-white text-xs font-mono font-bold px-6 py-3 rounded-xl hover:bg-accent/80 transition-all disabled:opacity-50"
                    >
                      <Save size={13} /> {isEditingTech ? 'UPDATE TECH' : 'ADD TECH'}
                    </button>
                    {isEditingTech && (
                      <button
                        type="button"
                        onClick={() => { setTechForm({ id: '', name: '', category: '', display_order: 0 }); setIsEditingTech(false); }}
                        className="flex items-center gap-2 border border-white-10 text-secondary text-xs font-mono px-5 py-3 rounded-xl hover:border-white-20 transition-all"
                      >
                        <X size={13} /> CANCEL
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Technologies List */}
              <div className="bg-[#0a0a0a] border border-white-10 rounded-2xl p-6">
                <h2 className="text-sm font-black uppercase tracking-tight text-white mb-4">
                  Active Technologies &amp; Badges ({technologies.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {technologies.map((t: any, idx: number) => (
                    <div key={t.id || idx} className="flex items-center justify-between gap-4 bg-white-5 border border-white-10 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-accent font-bold">#{t.display_order || (idx + 1)}</span>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold text-white truncate">{t.name}</span>
                          <span className="text-[10px] font-mono text-secondary uppercase tracking-wider">{t.category || 'General'}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => startEditTech(t)} className="text-xs font-mono border border-white-10 text-secondary px-3 py-1.5 rounded-lg hover:text-white hover:border-white-20 transition-all flex items-center gap-1">
                          <Edit3 size={11} /> EDIT
                        </button>
                        {t.id && (
                          <button onClick={() => handleDeleteTech(t.id)} className="text-xs font-mono border border-red-500/30 text-red-400 px-3 py-1.5 rounded-lg hover:border-red-500/60 transition-all flex items-center gap-1">
                            <Trash2 size={11} /> DELETE
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {technologies.length === 0 && (
                    <div className="text-center py-8 text-xs text-secondary font-mono border border-dashed border-white-10 rounded-xl col-span-2">
                      No custom technologies added yet. Add your first one above.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}
