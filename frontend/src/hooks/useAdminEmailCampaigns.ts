// GET /api/admin/email/campaigns — EmailJobDto[]
import { ADMIN_EMAIL_CAMPAIGNS, type AdminEmailCampaignRow } from '../data/adminEmailCampaigns';

export function useAdminEmailCampaigns(): AdminEmailCampaignRow[] {
  return ADMIN_EMAIL_CAMPAIGNS;
}
