export interface LandlordStatCard {
  id: string;
  label: string;
  value: number | string;
  iconClass: string;
}

export const LANDLORD_STATS: LandlordStatCard[] = [
  { id: 'listings',     label: 'Active Listings',     value: 4,  iconClass: 'fa fa-building' },
  { id: 'applications', label: 'Total Applications',  value: 12, iconClass: 'fa fa-users' },
  { id: 'viewings',     label: 'Upcoming Viewings',   value: 3,  iconClass: 'fa fa-calendar-check' },
  { id: 'tenants',      label: 'Active Tenants',      value: 2,  iconClass: 'fa fa-user-check' },
];
