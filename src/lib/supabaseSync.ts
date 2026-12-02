import type { MemberAccount, MemberUsageStats, PmsState, ProjectMeta } from '../types/pms';

export interface CloudConfig {
  enabled: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export interface SiteVisitEvent {
  id: string;
  memberId: string;
  timestamp: string;
  device: 'desktop' | 'tablet' | 'mobile';
}

const CLOUD_CFG_KEY = 'opentourismpms_cloud_cfg_v1';

export function loadCloudConfig(): CloudConfig {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (envUrl && envKey) {
    return { enabled: true, supabaseUrl: envUrl, supabaseAnonKey: envKey };
  }
  try {
    const raw = localStorage.getItem(CLOUD_CFG_KEY);
    if (raw) return JSON.parse(raw) as CloudConfig;
  } catch {
    // ignore
  }
  return { enabled: false, supabaseUrl: '', supabaseAnonKey: '' };
}

export function saveCloudConfig(cfg: CloudConfig): void {
  localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg));
}

export const SUPABASE_SQL_SCHEMA = `-- Exécutez ce script dans Supabase > SQL Editor pour sauvegarder en ligne membres, projets, clients CRM et statistiques :
CREATE TABLE IF NOT EXISTS opentourismpms_store (
  id TEXT PRIMARY KEY,
  members JSONB NOT NULL DEFAULT '[]'::jsonb,
  member_stats JSONB NOT NULL DEFAULT '{}'::jsonb,
  site_visits JSONB NOT NULL DEFAULT '[]'::jsonb,
  projects_map JSONB NOT NULL DEFAULT '{}'::jsonb,
  workspaces JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE opentourismpms_store ADD COLUMN IF NOT EXISTS projects_map JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE opentourismpms_store ADD COLUMN IF NOT EXISTS workspaces JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE opentourismpms_store ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read/write for OpenTourismPMS" ON opentourismpms_store;
CREATE POLICY "Public read/write for OpenTourismPMS" ON opentourismpms_store FOR ALL USING (true) WITH CHECK (true);
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.opentourismpms_store TO anon, authenticated;`;

export interface CloudPayload {
  members: MemberAccount[];
  member_stats: Record<string, MemberUsageStats>;
  site_visits: SiteVisitEvent[];
  projects_map: Record<string, ProjectMeta[]>;
  workspaces: Record<string, PmsState>;
}

export async function pushStateToSupabase(
  cfg: CloudConfig,
  payload: CloudPayload
): Promise<boolean> {
  if (!cfg.enabled || !cfg.supabaseUrl || !cfg.supabaseAnonKey) return false;
  try {
    const base = cfg.supabaseUrl.replace(/\/$/, '');
    const res = await fetch(`${base}/rest/v1/opentourismpms_store`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: 'global_v1',
        members: payload.members,
        member_stats: payload.member_stats,
        site_visits: payload.site_visits,
        projects_map: payload.projects_map,
        workspaces: payload.workspaces,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pullStateFromSupabase(cfg: CloudConfig): Promise<CloudPayload | null> {
  if (!cfg.enabled || !cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
  try {
    const base = cfg.supabaseUrl.replace(/\/$/, '');
    const res = await fetch(
      `${base}/rest/v1/opentourismpms_store?id=eq.global_v1&select=members,member_stats,site_visits,projects_map,workspaces`,
      {
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as CloudPayload[];
    if (rows.length > 0 && Array.isArray(rows[0].members)) {
      return {
        members: rows[0].members ?? [],
        member_stats: rows[0].member_stats ?? {},
        site_visits: rows[0].site_visits ?? [],
        projects_map: rows[0].projects_map ?? {},
        workspaces: rows[0].workspaces ?? {},
      };
    }
    return null;
  } catch {
    return null;
  }
}
