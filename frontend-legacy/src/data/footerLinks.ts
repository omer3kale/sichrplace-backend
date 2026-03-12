export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterSocialLink {
  label: string;
  href: string;
  iconClass: string;
}

export const FOOTER_LINKS: FooterLink[] = [
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Customer Service', href: '/customer-service' },
  { label: 'Marketplace', href: 'marketplace.html' },
  { label: 'Scam Stories', href: '/scam-stories' },
  { label: 'User Guide', href: 'instruction-guide.html' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms-of-service' },
];

export const FOOTER_SOCIAL_LINKS: FooterSocialLink[] = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/sichrplace/',
    iconClass: 'fab fa-linkedin',
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/sichrplace',
    iconClass: 'fab fa-facebook',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/sichrplace',
    iconClass: 'fab fa-instagram',
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@sichrplace',
    iconClass: 'fab fa-tiktok',
  },
];
