export type PublishStatus = "DRAFT" | "PUBLISHED" | "OFFLINE";
export type ProductStatus = "ON_SHELF" | "OFF_SHELF";
export type InquiryStatus = "PENDING" | "FOLLOWING" | "COMPLETED" | "INVALID";
export type PageType = "HOME" | "ABOUT" | "CONTACT" | "ADVANTAGE" | "CERTIFICATION" | "CUSTOMER";

export type PageResult<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type BaseEntity = {
  id?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type SiteConfig = BaseEntity & {
  siteName?: string;
  logoUrl?: string;
  faviconUrl?: string;
  companyEmail?: string;
  companyPhone?: string;
  companyAddress?: string;
  socialLinksJson?: string;
  seoTitle?: string;
  seoKeywords?: string;
  seoDescription?: string;
  inquiryReceiverEmail?: string;
};

export type ContentPage = BaseEntity & {
  type: PageType;
  title?: string;
  summary?: string;
  contentHtml?: string;
  coverImage?: string;
  enabled?: boolean;
  status?: PublishStatus;
};

export type ProductCategory = BaseEntity & {
  name: string;
  slug?: string;
  description?: string;
  sortOrder?: number;
  enabled?: boolean;
};

export type Product = BaseEntity & {
  name: string;
  slug?: string;
  summary?: string;
  detailHtml?: string;
  application?: string;
  packaging?: string;
  recommended?: boolean;
  sortOrder?: number;
  status?: ProductStatus;
  category?: ProductCategory;
  images?: string[];
  parameters?: Record<string, string>;
  features?: string[];
};

export type Solution = BaseEntity & {
  title: string;
  slug?: string;
  coverImage?: string;
  sceneIntro?: string;
  customerPainPoints?: string;
  advantages?: string;
  detailHtml?: string;
  sortOrder?: number;
  status?: PublishStatus;
  relatedProductIds?: number[];
  galleryImages?: string[];
};

export type NewsArticle = BaseEntity & {
  title: string;
  slug?: string;
  category?: string;
  coverImage?: string;
  summary?: string;
  contentHtml?: string;
  publishedAt?: string;
  viewCount?: number;
  status?: PublishStatus;
};

export type Inquiry = BaseEntity & {
  name: string;
  email: string;
  company?: string;
  countryRegion?: string;
  productInterested?: string;
  message: string;
  attachmentUrl?: string;
  followNote?: string;
  status?: InquiryStatus;
};

export type Role = BaseEntity & {
  code: string;
  name: string;
  description?: string;
  permissions?: string[];
};

export type AdminUser = BaseEntity & {
  username: string;
  realName?: string;
  email?: string;
  phone?: string;
  enabled?: boolean;
  lastLoginAt?: string;
  roles?: Role[];
};

export type MediaFile = BaseEntity & {
  originalName?: string;
  storedName?: string;
  url?: string;
  contentType?: string;
  size?: number;
  usageType?: string;
};

export type HomePayload = {
  siteConfig?: SiteConfig;
  home?: ContentPage;
  recommendedProducts: Product[];
  solutions: Solution[];
  latestNews: NewsArticle[];
};

export type DashboardPayload = {
  productTotal: number;
  onShelfProductTotal: number;
  publishedNewsTotal: number;
  inquiryTotal: number;
  pendingInquiryTotal: number;
  recentInquiries: Inquiry[];
};
