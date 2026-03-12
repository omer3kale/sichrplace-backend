export interface ApplicantStatCard {
  id: string;
  label: string;
  value: number | string;
  iconClass: string;
}

export const APPLICANT_STATS: ApplicantStatCard[] = [
  { id: 'total',    label: 'Total Applications', value: 5,  iconClass: 'fa fa-file-alt' },
  { id: 'active',   label: 'Active',             value: 2,  iconClass: 'fa fa-spinner' },
  { id: 'approved', label: 'Approved',           value: 1,  iconClass: 'fa fa-check-circle' },
  { id: 'declined', label: 'Declined',           value: 2,  iconClass: 'fa fa-times-circle' },
];
