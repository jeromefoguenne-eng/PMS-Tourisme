import type { MemberAccount, MemberUsageStats } from '../types/pms';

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

export const SUPABASE_SQL_SCHEMA = `-- Exécutez ce script dans Supabase > SQL Editor pour activer la synchro multi-appareils OpenTourismPMS :
CREATE TABLE IF NOT EXISTS opentourismpms_store (
  id TEXT PRIMARY KEY,
  members JSONB NOT NULL DEFAULT '[]'::jsonb,
  member_stats JSONB NOT NULL DEFAULT '{}'::jsonb,
  site_visits JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE opentourismpms_store ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read/write for OpenTourismPMS" ON opentourismpms_store FOR ALL USING (true) WITH CHECK (true);`;

export async function pushStateToSupabase(
  cfg: CloudConfig,
  members: MemberAccount[],
  memberStats: Record<string, MemberUsageStats>,
  siteVisits: SiteVisitEvent[]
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
        members,
        member_stats: memberStats,
        site_visits: siteVisits,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pullStateFromSupabase(
  cfg: CloudConfig
): Promise<{
  members: MemberAccount[];
  member_stats: Record<string, MemberUsageStats>;
  site_visits: SiteVisitEvent[];
} | null> {
  if (!cfg.enabled || !cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
  try {
    const base = cfg.supabaseUrl.replace(/\/$/, '');
    const res = await fetch(
      `${base}/rest/v1/opentourismpms_store?id=eq.global_v1&select=members,member_stats,site_visits`,
      {
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as {
      members: MemberAccount[];
      member_stats: Record<string, MemberUsageStats>;
      site_visits: SiteVisitEvent[];
    }[];
    if (rows.length > 0 && Array.isArray(rows[0].members)) {
      return rows[0];
    }
    return null;
  } catch {
    return null;
  }
}
