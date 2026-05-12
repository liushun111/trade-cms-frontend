import type {
  AdminUser,
  ContentPage,
  DashboardPayload,
  HomePayload,
  Inquiry,
  MediaFile,
  NewsArticle,
  PageResult,
  Product,
  ProductCategory,
  Role,
  SiteConfig,
  Solution,
} from "./types";

const TOKEN_KEY = "trade_cms_token";

export const authStore = {
  get token() {
    return localStorage.getItem(TOKEN_KEY) || "";
  },
  set token(value: string) {
    if (value) localStorage.setItem(TOKEN_KEY, value);
    else localStorage.removeItem(TOKEN_KEY);
  },
};

type RequestOptions = RequestInit & { auth?: boolean };

async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const isForm = options.body instanceof FormData;
  if (!isForm) headers.set("Content-Type", "application/json");
  if (options.auth !== false && authStore.token) headers.set("Authorization", `Bearer ${authStore.token}`);

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  public: {
    home: () => request<HomePayload>("/api/public/home", { auth: false }),
    siteConfig: () => request<SiteConfig>("/api/public/site-config", { auth: false }),
    pages: (type: string) => request<ContentPage>(`/api/public/pages/${type}`, { auth: false }),
    categories: () => request<ProductCategory[]>("/api/public/product-categories", { auth: false }),
    products: (params = new URLSearchParams()) =>
      request<PageResult<Product>>(`/api/public/products?${params.toString()}`, { auth: false }),
    product: (slug: string) => request<Product>(`/api/public/products/${slug}`, { auth: false }),
    solutions: (params = new URLSearchParams()) =>
      request<PageResult<Solution>>(`/api/public/solutions?${params.toString()}`, { auth: false }),
    solution: (slug: string) => request<Solution>(`/api/public/solutions/${slug}`, { auth: false }),
    news: (params = new URLSearchParams()) => request<PageResult<NewsArticle>>(`/api/public/news?${params.toString()}`, { auth: false }),
    article: (slug: string) => request<NewsArticle>(`/api/public/news/${slug}`, { auth: false }),
    inquiry: (payload: Partial<Inquiry>) => request<Inquiry>("/api/public/inquiries", { method: "POST", body: json(payload), auth: false }),
  },
  auth: {
    login: (payload: { username: string; password: string }) =>
      request<{ token: string; user: AdminUser }>("/api/auth/login", { method: "POST", body: json(payload), auth: false }),
  },
  admin: {
    dashboard: () => request<DashboardPayload>("/api/admin/dashboard"),
    products: () => request<PageResult<Product>>("/api/admin/catalog/products"),
    saveProduct: (product: Product) =>
      request<Product>(product.id ? `/api/admin/catalog/products/${product.id}` : "/api/admin/catalog/products", {
        method: product.id ? "PUT" : "POST",
        body: json(product),
      }),
    productStatus: (id: number, status: string) =>
      request<Product>(`/api/admin/catalog/products/${id}/status`, { method: "PATCH", body: json({ status }) }),
    categories: () => request<ProductCategory[]>("/api/admin/catalog/categories"),
    pages: () => request<ContentPage[]>("/api/admin/content/pages"),
    savePage: (page: ContentPage) =>
      request<ContentPage>(page.id ? `/api/admin/content/pages/${page.id}` : "/api/admin/content/pages", {
        method: page.id ? "PUT" : "POST",
        body: json(page),
      }),
    solutions: () => request<PageResult<Solution>>("/api/admin/content/solutions"),
    saveSolution: (solution: Solution) =>
      request<Solution>(solution.id ? `/api/admin/content/solutions/${solution.id}` : "/api/admin/content/solutions", {
        method: solution.id ? "PUT" : "POST",
        body: json(solution),
      }),
    news: () => request<PageResult<NewsArticle>>("/api/admin/content/news"),
    saveNews: (article: NewsArticle) =>
      request<NewsArticle>(article.id ? `/api/admin/content/news/${article.id}` : "/api/admin/content/news", {
        method: article.id ? "PUT" : "POST",
        body: json(article),
      }),
    inquiries: (params = new URLSearchParams()) => request<PageResult<Inquiry>>(`/api/admin/inquiries?${params.toString()}`),
    updateInquiry: (id: number, patch: Partial<Inquiry>) =>
      request<Inquiry>(`/api/admin/inquiries/${id}`, { method: "PATCH", body: json(patch) }),
    files: () => request<MediaFile[]>("/api/admin/files"),
    uploadFile: (form: FormData) => request<MediaFile>("/api/admin/files", { method: "POST", body: form }),
    config: () => request<SiteConfig>("/api/admin/system/config"),
    saveConfig: (config: SiteConfig) => request<SiteConfig>("/api/admin/system/config", { method: "PUT", body: json(config) }),
    roles: () => request<Role[]>("/api/admin/system/roles"),
    users: () => request<AdminUser[]>("/api/admin/system/users"),
  },
};
