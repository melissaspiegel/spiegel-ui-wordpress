export interface LinkConfig {
  label: string;
  href: string;
  target?: string;
  rel?: string;
  download?: boolean | string;
}

export interface SiteConfig {
  site: {
    name: string;
    url: string;
    tagline: string;
    description: string;
  };

  author: {
    name: string;
    title: string;
  };

  links: Record<string, LinkConfig>;

  branding: {
    logo: string;
    icon: string;
    socialImage: string;
    colors: Record<string, string>;
  };
}