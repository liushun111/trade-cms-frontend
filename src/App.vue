<template>
  <div>
    <header class="topbar">
      <a class="brand" href="#home">
        <span class="brand-mark">GT</span>
        <span>{{ siteConfig?.siteName || "Global Trade Co." }}</span>
      </a>
      <nav :class="{ open: menuOpen }">
        <a v-for="item in navItems" :key="item.href" :href="item.href" @click="menuOpen = false">{{ item.label }}</a>
        <button class="text-button" @click="view = 'admin'">{{ t("admin") }}</button>
      </nav>
      <div class="language-switcher" aria-label="Language switcher">
        <button v-for="item in locales" :key="item.code" :class="{ active: locale === item.code }" @click="setLocale(item.code)">
          {{ item.label }}
        </button>
      </div>
      <button class="menu-button" @click="menuOpen = !menuOpen">{{ t("menu") }}</button>
    </header>

    <main v-if="view === 'site'">
      <section id="home" class="hero">
        <div class="hero-media" :style="{ backgroundImage: heroImage }"></div>
        <div class="hero-copy">
          <p class="eyebrow">{{ t("heroEyebrow") }}</p>
          <h1>{{ localizedHome.title }}</h1>
          <p>{{ localizedHome.summary }}</p>
          <div class="actions">
            <a class="primary" href="#products">{{ t("viewProducts") }}</a>
            <a class="secondary" href="#contact">{{ t("contactUs") }}</a>
          </div>
        </div>
      </section>

      <section class="stats-band">
        <article v-for="metric in metrics" :key="metric.label">
          <strong>{{ metric.value }}</strong>
          <span>{{ metric.label }}</span>
        </article>
      </section>

      <section id="products" class="section">
        <div class="section-head">
          <div>
            <p class="eyebrow">{{ t("productCenter") }}</p>
            <h2>{{ t("featuredProducts") }}</h2>
          </div>
          <div class="filters">
            <input v-model="productQuery" :placeholder="t('searchProduct')" @input="loadProducts" />
            <select v-model="categoryId" @change="loadProducts">
              <option value="">{{ t("allCategories") }}</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">{{ localizeText(category.name) }}</option>
            </select>
          </div>
        </div>
        <div class="card-grid">
          <article v-for="product in products" :key="product.id" class="card">
            <img :src="imageOf(product.images?.[0], 1)" :alt="product.name" />
            <div class="card-body">
              <small>{{ localizeText(product.category?.name || "Product") }}</small>
              <h3>{{ localizeText(product.name) }}</h3>
              <p>{{ localizeText(product.summary) }}</p>
              <dl>
                <template v-for="(value, key) in product.parameters" :key="key">
                  <dt>{{ localizeText(String(key)) }}</dt>
                  <dd>{{ localizeText(value) }}</dd>
                </template>
              </dl>
              <div class="actions">
                <button @click="selectedProduct = product">{{ t("viewDetails") }}</button>
                <button class="secondary" @click="startInquiry(localizeText(product.name))">{{ t("inquiry") }}</button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="about" class="section split">
        <div>
          <p class="eyebrow">{{ t("aboutUs") }}</p>
          <h2>{{ localizedAbout.title }}</h2>
          <p>{{ localizedAbout.summary }}</p>
          <div class="rich" v-html="localizedAbout.contentHtml"></div>
        </div>
        <div class="capability-list">
          <article v-for="item in capabilities" :key="item.title">
            <strong>{{ item.title }}</strong>
            <span>{{ item.text }}</span>
          </article>
        </div>
      </section>

      <section id="solutions" class="section muted">
        <div class="section-head">
          <div>
            <p class="eyebrow">{{ t("industryApplications") }}</p>
            <h2>{{ t("solutions") }}</h2>
          </div>
        </div>
        <div class="three-grid">
          <article v-for="solution in solutions" :key="solution.id" class="plain-card">
            <img :src="imageOf(solution.coverImage, 2)" :alt="solution.title" />
            <h3>{{ localizeText(solution.title) }}</h3>
            <p>{{ localizeText(solution.sceneIntro) }}</p>
            <ul>
              <li>{{ localizeText(solution.customerPainPoints || "Clear requirements and faster response.") }}</li>
              <li>{{ localizeText(solution.advantages || "QC checkpoints and export-ready packing.") }}</li>
            </ul>
          </article>
        </div>
      </section>

      <section id="news" class="section">
        <div class="section-head">
          <div>
            <p class="eyebrow">{{ t("news") }}</p>
            <h2>{{ t("newsTitle") }}</h2>
          </div>
          <select v-model="newsCategory" @change="loadNews">
            <option value="">{{ t("all") }}</option>
            <option value="Company News">{{ localizeText("Company News") }}</option>
            <option value="Industry News">{{ localizeText("Industry News") }}</option>
            <option value="Product Knowledge">{{ localizeText("Product Knowledge") }}</option>
          </select>
        </div>
        <div class="news-list">
          <article v-for="article in news" :key="article.id">
            <span>{{ formatDate(article.publishedAt) }} · {{ localizeText(article.category) }}</span>
            <h3>{{ localizeText(article.title) }}</h3>
            <p>{{ localizeText(article.summary) }}</p>
          </article>
        </div>
      </section>

      <section id="contact" class="section contact">
        <div>
          <p class="eyebrow">{{ t("contact") }}</p>
          <h2>{{ t("sendInquiry") }}</h2>
          <p>{{ localizeText(siteConfig?.companyAddress) }}</p>
          <p>{{ siteConfig?.companyPhone }} · {{ siteConfig?.companyEmail }}</p>
          <div class="map-panel">{{ t("inquiryDesk") }}</div>
        </div>
        <form class="form-panel" @submit.prevent="submitInquiry">
          <input v-model="inquiry.name" required :placeholder="t('namePlaceholder')" />
          <input v-model="inquiry.email" required type="email" :placeholder="t('emailPlaceholder')" />
          <input v-model="inquiry.company" :placeholder="t('companyPlaceholder')" />
          <input v-model="inquiry.countryRegion" :placeholder="t('countryPlaceholder')" />
          <input v-model="inquiry.productInterested" :placeholder="t('productInterestedPlaceholder')" />
          <textarea v-model="inquiry.message" required :placeholder="t('messagePlaceholder')"></textarea>
          <input v-model="inquiry.attachmentUrl" :placeholder="t('attachmentPlaceholder')" />
          <button>{{ t("submitInquiry") }}</button>
          <p class="success">{{ inquiryMessage }}</p>
        </form>
      </section>
    </main>

    <main v-else class="admin-shell">
      <aside class="admin-nav">
        <button class="back-button" @click="view = 'site'">{{ t("backToWebsite") }}</button>
        <div class="login-card" v-if="!token">
          <h2>{{ t("adminLogin") }}</h2>
          <input v-model="login.username" :placeholder="t('username')" />
          <input v-model="login.password" type="password" :placeholder="t('password')" />
          <button @click="loginAdmin">{{ t("login") }}</button>
          <p class="hint">{{ t("defaultAccount") }}</p>
        </div>
        <template v-else>
          <strong>{{ currentUser?.realName || currentUser?.username }}</strong>
          <span class="hint">{{ roleNames }}</span>
          <button
            v-for="tab in availableTabs"
            :key="tab.key"
            :class="{ active: adminTab === tab.key }"
            @click="adminTab = tab.key"
          >
            {{ t(tab.labelKey) }}
          </button>
          <button class="danger" @click="logout">{{ t("logout") }}</button>
        </template>
      </aside>

      <section class="admin-content" v-if="token">
        <div class="section-head compact">
          <div>
            <p class="eyebrow">{{ t("cmsConsole") }}</p>
            <h1>{{ activeTabLabel }}</h1>
          </div>
          <button @click="loadAdmin">{{ t("refresh") }}</button>
        </div>

        <div v-if="adminTab === 'dashboard'" class="admin-grid">
          <article v-for="stat in dashboardStats" :key="stat.label" class="stat-card">
            <strong>{{ stat.value }}</strong>
            <span>{{ stat.label }}</span>
          </article>
          <div class="table-card wide">
            <h3>{{ t("recentInquiries") }}</h3>
            <table>
              <tbody>
                <tr v-for="item in dashboard?.recentInquiries || []" :key="item.id">
                  <td>{{ item.name }}</td>
                  <td>{{ item.email }}</td>
                  <td>{{ item.status }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="adminTab === 'products'" class="table-card">
          <div class="inline-form">
            <input v-model="productDraft.name" :placeholder="t('productName')" />
            <select v-model="productDraft.category">
              <option :value="undefined">{{ t("noCategory") }}</option>
              <option v-for="category in adminCategories" :key="category.id" :value="category">{{ localizeText(category.name) }}</option>
            </select>
            <input v-model="productDraft.summary" :placeholder="t('summary')" />
            <button @click="saveProduct">{{ t("saveProduct") }}</button>
          </div>
          <table>
            <thead><tr><th>{{ t("name") }}</th><th>{{ t("category") }}</th><th>{{ t("recommended") }}</th><th>{{ t("status") }}</th><th>{{ t("action") }}</th></tr></thead>
            <tbody>
              <tr v-for="product in adminProducts" :key="product.id">
                <td>{{ localizeText(product.name) }}</td>
                <td>{{ localizeText(product.category?.name) }}</td>
                <td>{{ product.recommended ? t("yes") : t("no") }}</td>
                <td>{{ product.status }}</td>
                <td><button @click="toggleProduct(product)">{{ product.status === "ON_SHELF" ? t("offShelf") : t("onShelf") }}</button></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="adminTab === 'pages'" class="editor-grid">
          <article v-for="page in adminPages" :key="page.id" class="editor-card">
            <strong>{{ page.type }}</strong>
            <input v-model="page.title" />
            <textarea v-model="page.summary"></textarea>
            <textarea v-model="page.contentHtml"></textarea>
            <button @click="savePage(page)">{{ t("save") }}</button>
          </article>
        </div>

        <div v-if="adminTab === 'solutions'" class="table-card">
          <table><tbody><tr v-for="solution in adminSolutions" :key="solution.id"><td>{{ solution.title }}</td><td>{{ solution.status }}</td><td>{{ solution.sceneIntro }}</td></tr></tbody></table>
        </div>

        <div v-if="adminTab === 'news'" class="table-card">
          <table><tbody><tr v-for="article in adminNews" :key="article.id"><td>{{ article.title }}</td><td>{{ article.category }}</td><td>{{ article.status }}</td><td>{{ formatDate(article.publishedAt) }}</td></tr></tbody></table>
        </div>

        <div v-if="adminTab === 'inquiries'" class="table-card">
          <div class="filters left">
            <select v-model="inquiryFilter" @change="loadInquiries">
              <option value="">{{ t("allStatus") }}</option>
              <option value="PENDING">Pending</option>
              <option value="FOLLOWING">Following</option>
              <option value="COMPLETED">Completed</option>
              <option value="INVALID">Invalid</option>
            </select>
            <input v-model="emailFilter" :placeholder="t('searchEmail')" @input="loadInquiries" />
          </div>
          <table>
            <thead><tr><th>{{ t("name") }}</th><th>Email</th><th>{{ t("product") }}</th><th>{{ t("status") }}</th><th>{{ t("followNote") }}</th></tr></thead>
            <tbody>
              <tr v-for="item in adminInquiries" :key="item.id">
                <td>{{ item.name }}</td>
                <td>{{ item.email }}</td>
                <td>{{ item.productInterested }}</td>
                <td>
                  <select v-model="item.status" @change="saveInquiry(item)">
                    <option>PENDING</option><option>FOLLOWING</option><option>COMPLETED</option><option>INVALID</option>
                  </select>
                </td>
                <td><input v-model="item.followNote" @change="saveInquiry(item)" /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="adminTab === 'files'" class="table-card">
          <div class="inline-form">
            <input type="file" @change="pickFile" />
            <button @click="uploadFile">{{ t("upload") }}</button>
          </div>
          <table><tbody><tr v-for="file in files" :key="file.id"><td>{{ file.originalName }}</td><td>{{ file.contentType }}</td><td>{{ file.url }}</td></tr></tbody></table>
        </div>

        <div v-if="adminTab === 'config'" class="form-panel">
          <input v-model="configDraft.siteName" :placeholder="t('siteName')" />
          <input v-model="configDraft.companyEmail" :placeholder="t('companyEmail')" />
          <input v-model="configDraft.companyPhone" :placeholder="t('companyPhone')" />
          <input v-model="configDraft.companyAddress" :placeholder="t('address')" />
          <input v-model="configDraft.inquiryReceiverEmail" :placeholder="t('receiverEmail')" />
          <button @click="saveConfig">{{ t("saveConfig") }}</button>
        </div>

        <div v-if="adminTab === 'users'" class="table-card">
          <table><tbody><tr v-for="user in users" :key="user.id"><td>{{ user.username }}</td><td>{{ user.realName }}</td><td>{{ user.email }}</td><td>{{ user.enabled ? t("enabled") : t("disabled") }}</td><td>{{ user.roles?.map(r => r.name).join(', ') }}</td></tr></tbody></table>
        </div>
      </section>
    </main>

    <dialog ref="productDialog" :open="Boolean(selectedProduct)" @click.self="selectedProduct = null">
      <article v-if="selectedProduct" class="modal-card">
        <button class="close" @click="selectedProduct = null">{{ t("close") }}</button>
        <img :src="imageOf(selectedProduct.images?.[0], 3)" :alt="selectedProduct.name" />
        <h2>{{ localizeText(selectedProduct.name) }}</h2>
        <p>{{ localizeText(selectedProduct.summary) }}</p>
        <div class="rich" v-html="localizeHtml(selectedProduct.detailHtml)"></div>
        <h3>{{ t("features") }}</h3>
        <ul><li v-for="feature in selectedProduct.features" :key="feature">{{ localizeText(feature) }}</li></ul>
        <h3>{{ t("application") }}</h3>
        <p>{{ localizeText(selectedProduct.application) }}</p>
        <h3>{{ t("packagingDelivery") }}</h3>
        <p>{{ localizeText(selectedProduct.packaging) }}</p>
      </article>
    </dialog>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import { api, authStore } from "./api";
import type { AdminUser, ContentPage, DashboardPayload, Inquiry, MediaFile, NewsArticle, Product, ProductCategory, SiteConfig, Solution } from "./types";

type Locale = "en" | "zh" | "ja";

const LOCALE_KEY = "trade_site_locale";
const locales: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "zh", label: "中文" },
  { code: "ja", label: "日本語" },
];

const messages: Record<Locale, Record<string, string>> = {
  en: {
    admin: "Admin",
    home: "Home",
    menu: "Menu",
    heroEyebrow: "OEM / ODM Export Supplier",
    viewProducts: "View Products",
    contactUs: "Contact Us",
    productCenter: "Product Center",
    featuredProducts: "Featured Products",
    searchProduct: "Search product name",
    allCategories: "All Categories",
    product: "Product",
    viewDetails: "View Details",
    inquiry: "Inquiry",
    aboutUs: "About Us",
    industryApplications: "Industry Applications",
    solutions: "Solutions",
    news: "News",
    newsTitle: "Company & Industry Updates",
    all: "All",
    contact: "Contact",
    sendInquiry: "Send Your Inquiry",
    inquiryDesk: "Global buyers inquiry desk",
    namePlaceholder: "Name *",
    emailPlaceholder: "Email *",
    companyPlaceholder: "Company",
    countryPlaceholder: "Country / Region",
    productInterestedPlaceholder: "Product Interested",
    messagePlaceholder: "Message *",
    attachmentPlaceholder: "Attachment URL or uploaded file URL",
    submitInquiry: "Submit Inquiry",
    submitSuccess: "Submitted successfully. Our sales team will reply soon.",
    backToWebsite: "Back to Website",
    adminLogin: "Admin Login",
    username: "Username",
    password: "Password",
    login: "Login",
    defaultAccount: "Default: admin / admin123",
    logout: "Logout",
    cmsConsole: "CMS Console",
    refresh: "Refresh",
    dashboard: "Dashboard",
    products: "Products",
    onShelfTotal: "On Shelf",
    publishedNews: "Published News",
    pending: "Pending",
    pages: "Pages",
    inquiries: "Inquiries",
    files: "Files",
    config: "System Config",
    users: "Users & Roles",
    recentInquiries: "Recent Inquiries",
    productName: "Product name",
    noCategory: "No category",
    summary: "Summary",
    saveProduct: "Save Product",
    name: "Name",
    category: "Category",
    recommended: "Recommended",
    status: "Status",
    action: "Action",
    yes: "Yes",
    no: "No",
    offShelf: "Off shelf",
    onShelf: "On shelf",
    save: "Save",
    allStatus: "All Status",
    searchEmail: "Search email",
    followNote: "Follow Note",
    upload: "Upload",
    siteName: "Site name",
    companyEmail: "Company email",
    companyPhone: "Company phone",
    address: "Address",
    receiverEmail: "Inquiry receiver email",
    saveConfig: "Save Config",
    enabled: "Enabled",
    disabled: "Disabled",
    close: "Close",
    features: "Features",
    application: "Application",
    packagingDelivery: "Packaging / Delivery",
    productSaved: "Product saved",
    pageSaved: "Page saved",
    inquiryUpdated: "Inquiry updated",
    configSaved: "Config saved",
    unablePublic: "Unable to load public content",
    unableAdmin: "Unable to load admin data",
    metricExperience: "Years Export Experience",
    metricMarkets: "Destination Markets",
    metricCustomization: "Flexible Customization",
    metricInspection: "Multi-step Inspection",
    capabilityOem: "OEM/ODM Capability",
    capabilityOemText: "Custom specs, packaging, logos and export labels.",
    capabilityQuality: "Quality Certification",
    capabilityQualityText: "ISO, CE and customer audit documents can be maintained.",
    capabilityDelivery: "Delivery Control",
    capabilityDeliveryText: "Sample, mass production, inspection and shipping coordination.",
    capabilitySales: "Sales Follow-up",
    capabilitySalesText: "Inquiry status and follow notes are handled in the CMS.",
  },
  zh: {
    admin: "后台",
    home: "首页",
    menu: "菜单",
    heroEyebrow: "OEM / ODM 外贸供应商",
    viewProducts: "查看产品",
    contactUs: "联系我们",
    productCenter: "产品中心",
    featuredProducts: "推荐产品",
    searchProduct: "搜索产品名称",
    allCategories: "全部分类",
    product: "产品",
    viewDetails: "查看详情",
    inquiry: "询盘",
    aboutUs: "关于我们",
    industryApplications: "行业应用",
    solutions: "解决方案",
    news: "新闻资讯",
    newsTitle: "公司动态与行业资讯",
    all: "全部",
    contact: "联系",
    sendInquiry: "提交询盘",
    inquiryDesk: "全球客户询盘服务台",
    namePlaceholder: "姓名 *",
    emailPlaceholder: "邮箱 *",
    companyPlaceholder: "公司",
    countryPlaceholder: "国家 / 地区",
    productInterestedPlaceholder: "意向产品",
    messagePlaceholder: "留言 *",
    attachmentPlaceholder: "附件链接或已上传文件链接",
    submitInquiry: "提交询盘",
    submitSuccess: "提交成功，销售团队将尽快与您联系。",
    backToWebsite: "返回官网",
    adminLogin: "后台登录",
    username: "用户名",
    password: "密码",
    login: "登录",
    defaultAccount: "默认账号：admin / admin123",
    logout: "退出登录",
    cmsConsole: "CMS 控制台",
    refresh: "刷新",
    dashboard: "数据看板",
    products: "产品管理",
    onShelfTotal: "已上架",
    publishedNews: "已发布新闻",
    pending: "待处理",
    pages: "内容页面",
    inquiries: "询盘管理",
    files: "文件管理",
    config: "系统配置",
    users: "用户与权限",
    recentInquiries: "最近询盘",
    productName: "产品名称",
    noCategory: "无分类",
    summary: "摘要",
    saveProduct: "保存产品",
    name: "名称",
    category: "分类",
    recommended: "推荐",
    status: "状态",
    action: "操作",
    yes: "是",
    no: "否",
    offShelf: "下架",
    onShelf: "上架",
    save: "保存",
    allStatus: "全部状态",
    searchEmail: "搜索邮箱",
    followNote: "跟进备注",
    upload: "上传",
    siteName: "网站名称",
    companyEmail: "公司邮箱",
    companyPhone: "公司电话",
    address: "地址",
    receiverEmail: "询盘接收邮箱",
    saveConfig: "保存配置",
    enabled: "启用",
    disabled: "禁用",
    close: "关闭",
    features: "产品特点",
    application: "应用场景",
    packagingDelivery: "包装 / 交付",
    productSaved: "产品已保存",
    pageSaved: "页面已保存",
    inquiryUpdated: "询盘已更新",
    configSaved: "配置已保存",
    unablePublic: "无法加载前台内容",
    unableAdmin: "无法加载后台数据",
    metricExperience: "年出口经验",
    metricMarkets: "目标市场",
    metricCustomization: "灵活定制",
    metricInspection: "多重质检",
    capabilityOem: "OEM/ODM 能力",
    capabilityOemText: "支持规格、包装、Logo 和出口标签定制。",
    capabilityQuality: "质量认证",
    capabilityQualityText: "支持维护 ISO、CE 与客户验厂资料。",
    capabilityDelivery: "交付管控",
    capabilityDeliveryText: "覆盖打样、量产、验货与出运协同。",
    capabilitySales: "销售跟进",
    capabilitySalesText: "询盘状态和跟进记录可在 CMS 中处理。",
  },
  ja: {
    admin: "管理",
    home: "ホーム",
    menu: "メニュー",
    heroEyebrow: "OEM / ODM 輸出サプライヤー",
    viewProducts: "製品を見る",
    contactUs: "お問い合わせ",
    productCenter: "製品センター",
    featuredProducts: "おすすめ製品",
    searchProduct: "製品名を検索",
    allCategories: "すべてのカテゴリ",
    product: "製品",
    viewDetails: "詳細を見る",
    inquiry: "引き合い",
    aboutUs: "会社情報",
    industryApplications: "業界アプリケーション",
    solutions: "ソリューション",
    news: "ニュース",
    newsTitle: "会社ニュース・業界情報",
    all: "すべて",
    contact: "連絡先",
    sendInquiry: "お問い合わせ送信",
    inquiryDesk: "海外バイヤー向け問い合わせ窓口",
    namePlaceholder: "お名前 *",
    emailPlaceholder: "メール *",
    companyPlaceholder: "会社名",
    countryPlaceholder: "国 / 地域",
    productInterestedPlaceholder: "関心のある製品",
    messagePlaceholder: "メッセージ *",
    attachmentPlaceholder: "添付URLまたはアップロード済みファイルURL",
    submitInquiry: "送信",
    submitSuccess: "送信しました。営業担当より折り返しご連絡します。",
    backToWebsite: "サイトへ戻る",
    adminLogin: "管理ログイン",
    username: "ユーザー名",
    password: "パスワード",
    login: "ログイン",
    defaultAccount: "初期アカウント：admin / admin123",
    logout: "ログアウト",
    cmsConsole: "CMS コンソール",
    refresh: "更新",
    dashboard: "ダッシュボード",
    products: "製品管理",
    onShelfTotal: "公開中",
    publishedNews: "公開済みニュース",
    pending: "未対応",
    pages: "ページ管理",
    inquiries: "問い合わせ管理",
    files: "ファイル管理",
    config: "システム設定",
    users: "ユーザーと権限",
    recentInquiries: "最新の問い合わせ",
    productName: "製品名",
    noCategory: "カテゴリなし",
    summary: "概要",
    saveProduct: "製品を保存",
    name: "名称",
    category: "カテゴリ",
    recommended: "おすすめ",
    status: "ステータス",
    action: "操作",
    yes: "はい",
    no: "いいえ",
    offShelf: "非公開にする",
    onShelf: "公開する",
    save: "保存",
    allStatus: "すべての状態",
    searchEmail: "メール検索",
    followNote: "フォロー記録",
    upload: "アップロード",
    siteName: "サイト名",
    companyEmail: "会社メール",
    companyPhone: "会社電話",
    address: "住所",
    receiverEmail: "問い合わせ受信メール",
    saveConfig: "設定を保存",
    enabled: "有効",
    disabled: "無効",
    close: "閉じる",
    features: "特徴",
    application: "用途",
    packagingDelivery: "梱包 / 納期",
    productSaved: "製品を保存しました",
    pageSaved: "ページを保存しました",
    inquiryUpdated: "問い合わせを更新しました",
    configSaved: "設定を保存しました",
    unablePublic: "公開コンテンツを読み込めません",
    unableAdmin: "管理データを読み込めません",
    metricExperience: "輸出経験",
    metricMarkets: "輸出市場",
    metricCustomization: "柔軟なカスタマイズ",
    metricInspection: "多段階検査",
    capabilityOem: "OEM/ODM 対応力",
    capabilityOemText: "仕様、梱包、ロゴ、輸出ラベルをカスタマイズできます。",
    capabilityQuality: "品質認証",
    capabilityQualityText: "ISO、CE、顧客監査資料を管理できます。",
    capabilityDelivery: "納品管理",
    capabilityDeliveryText: "サンプル、量産、検査、出荷まで一貫して管理します。",
    capabilitySales: "営業フォロー",
    capabilitySalesText: "問い合わせ状況とフォロー記録を CMS で管理できます。",
  },
};

const contentTranslations: Record<string, Partial<Record<Locale, string>>> = {
  "Reliable OEM/ODM Export Partner": {
    zh: "可靠的 OEM/ODM 外贸合作伙伴",
    ja: "信頼できる OEM/ODM 輸出パートナー",
  },
  "Quality products and fast delivery for global buyers.": {
    zh: "为全球买家提供优质产品与快速交付。",
    ja: "世界のバイヤーへ高品質な製品と迅速な納品を提供します。",
  },
  "<p>Quality products and fast delivery for global buyers.</p>": {
    zh: "<p>为全球买家提供优质产品与快速交付。</p>",
    ja: "<p>世界のバイヤーへ高品質な製品と迅速な納品を提供します。</p>",
  },
  "About Global Trade Co.": {
    zh: "关于 Global Trade Co.",
    ja: "Global Trade Co. について",
  },
  "Factory capability, export experience and quality certifications.": {
    zh: "展示工厂能力、出口经验与质量认证。",
    ja: "工場能力、輸出経験、品質認証をご紹介します。",
  },
  "<p>Factory capability, export experience and quality certifications.</p>": {
    zh: "<p>展示工厂能力、出口经验与质量认证。</p>",
    ja: "<p>工場能力、輸出経験、品質認証をご紹介します。</p>",
  },
  "Featured Products": { zh: "推荐产品", ja: "おすすめ製品" },
  "Main product line for overseas buyers.": { zh: "面向海外买家的主营产品线。", ja: "海外バイヤー向けの主要製品ラインです。" },
  "OEM Industrial Component": { zh: "OEM 工业组件", ja: "OEM 産業用コンポーネント" },
  "Customizable industrial component for export markets.": {
    zh: "面向出口市场的可定制工业组件。",
    ja: "輸出市場向けにカスタマイズ可能な産業用コンポーネントです。",
  },
  "<p>Supports OEM/ODM customization, stable quality and export packaging.</p>": {
    zh: "<p>支持 OEM/ODM 定制、稳定质量和出口包装。</p>",
    ja: "<p>OEM/ODM カスタマイズ、安定品質、輸出梱包に対応します。</p>",
  },
  "Material": { zh: "材质", ja: "材質" },
  "Customizable": { zh: "可定制", ja: "カスタマイズ可能" },
  "MOQ": { zh: "起订量", ja: "最小注文数量" },
  "Negotiable": { zh: "可协商", ja: "応相談" },
  "OEM/ODM support": { zh: "支持 OEM/ODM", ja: "OEM/ODM 対応" },
  "Export packaging": { zh: "出口包装", ja: "輸出梱包" },
  "Machinery, construction and industrial equipment.": {
    zh: "适用于机械、建筑和工业设备。",
    ja: "機械、建設、産業設備に適しています。",
  },
  "Carton or pallet, customized marks supported.": {
    zh: "纸箱或托盘包装，支持定制唛头。",
    ja: "カートンまたはパレット梱包、カスタムマーク対応。",
  },
  "OEM Manufacturing Solution": { zh: "OEM 制造解决方案", ja: "OEM 製造ソリューション" },
  "For buyers needing stable supply and custom product specifications.": {
    zh: "面向需要稳定供应和定制规格的买家。",
    ja: "安定供給と仕様カスタマイズを求めるバイヤー向けです。",
  },
  "Unstable quality, slow response and unclear delivery schedule.": {
    zh: "解决质量不稳定、响应慢和交期不清晰等痛点。",
    ja: "品質のばらつき、対応の遅さ、不明確な納期を解決します。",
  },
  "Dedicated sales follow-up, QC checkpoints and export-ready packing.": {
    zh: "专属销售跟进、质检节点和出口就绪包装。",
    ja: "専任営業フォロー、QC チェックポイント、輸出対応梱包を提供します。",
  },
  "Global Trade Co. Launches New Export Website": {
    zh: "Global Trade Co. 全新外贸官网上线",
    ja: "Global Trade Co. 新しい輸出向けサイトを公開",
  },
  "Company News": { zh: "公司新闻", ja: "会社ニュース" },
  "Industry News": { zh: "行业资讯", ja: "業界ニュース" },
  "Product Knowledge": { zh: "产品知识", ja: "製品知識" },
  "A faster product browsing and inquiry experience for global customers.": {
    zh: "为全球客户提供更高效的产品浏览与询盘体验。",
    ja: "世界のお客様により速い製品閲覧と問い合わせ体験を提供します。",
  },
  "Industrial Park, Global City": { zh: "环球城工业园区", ja: "グローバルシティ工業団地" },
  "Clear requirements and faster response.": { zh: "需求更清晰，响应更快速。", ja: "要件を明確化し、迅速に対応します。" },
  "QC checkpoints and export-ready packing.": { zh: "质检节点与出口就绪包装。", ja: "QC チェックと輸出対応梱包。" },
};

const view = ref<"site" | "admin">("site");
const savedLocale = localStorage.getItem(LOCALE_KEY) as Locale | null;
const locale = ref<Locale>(savedLocale && ["en", "zh", "ja"].includes(savedLocale) ? savedLocale : "en");
const menuOpen = ref(false);
const toast = ref("");
const token = ref(authStore.token);
const currentUser = ref<AdminUser | null>(null);
const siteConfig = ref<SiteConfig>();
const home = ref<ContentPage>();
const about = ref<ContentPage>();
const products = ref<Product[]>([]);
const categories = ref<ProductCategory[]>([]);
const solutions = ref<Solution[]>([]);
const news = ref<NewsArticle[]>([]);
const productQuery = ref("");
const categoryId = ref("");
const newsCategory = ref("");
const selectedProduct = ref<Product | null>(null);
const inquiryMessage = ref("");
const adminTab = ref("dashboard");
const dashboard = ref<DashboardPayload>();
const adminProducts = ref<Product[]>([]);
const adminCategories = ref<ProductCategory[]>([]);
const adminPages = ref<ContentPage[]>([]);
const adminSolutions = ref<Solution[]>([]);
const adminNews = ref<NewsArticle[]>([]);
const adminInquiries = ref<Inquiry[]>([]);
const files = ref<MediaFile[]>([]);
const users = ref<AdminUser[]>([]);
const configDraft = reactive<SiteConfig>({});
const pickedFile = ref<File | null>(null);
const inquiryFilter = ref("");
const emailFilter = ref("");
const login = reactive({ username: "admin", password: "admin123" });
const productDraft = reactive<Product>({ name: "", summary: "", status: "ON_SHELF", recommended: true, sortOrder: 10, features: [], images: [], parameters: {} });
const inquiry = reactive<Partial<Inquiry>>({ name: "", email: "", company: "", countryRegion: "", productInterested: "", message: "", attachmentUrl: "" });

const navItems = computed(() => [
  { href: "#home", label: t("home") },
  { href: "#products", label: t("products") },
  { href: "#about", label: t("aboutUs") },
  { href: "#solutions", label: t("solutions") },
  { href: "#news", label: t("news") },
  { href: "#contact", label: t("contact") },
]);

const tabs = [
  { key: "dashboard", labelKey: "dashboard", roles: ["SUPER_ADMIN", "OPERATOR", "SALES", "READONLY"] },
  { key: "products", labelKey: "products", roles: ["SUPER_ADMIN", "OPERATOR", "READONLY"] },
  { key: "pages", labelKey: "pages", roles: ["SUPER_ADMIN", "OPERATOR", "READONLY"] },
  { key: "solutions", labelKey: "solutions", roles: ["SUPER_ADMIN", "OPERATOR", "READONLY"] },
  { key: "news", labelKey: "news", roles: ["SUPER_ADMIN", "OPERATOR", "READONLY"] },
  { key: "inquiries", labelKey: "inquiries", roles: ["SUPER_ADMIN", "SALES", "READONLY"] },
  { key: "files", labelKey: "files", roles: ["SUPER_ADMIN", "OPERATOR", "READONLY"] },
  { key: "config", labelKey: "config", roles: ["SUPER_ADMIN"] },
  { key: "users", labelKey: "users", roles: ["SUPER_ADMIN"] },
];

const roleCodes = computed(() => currentUser.value?.roles?.map((role) => role.code) || []);
const roleNames = computed(() => currentUser.value?.roles?.map((role) => role.name).join(", ") || "");
const availableTabs = computed(() => tabs.filter((tab) => tab.roles.some((role) => roleCodes.value.includes(role))));
const activeTabLabel = computed(() => t(tabs.find((tab) => tab.key === adminTab.value)?.labelKey || "admin"));
const heroImage = computed(() => `linear-gradient(90deg, rgba(9,28,35,.86), rgba(9,28,35,.2)), url("${imageOf(home.value?.coverImage, 4)}")`);
const localizedHome = computed(() => ({
  title: localizeText(home.value?.title || "Reliable OEM/ODM Export Partner"),
  summary: localizeText(home.value?.summary || "Quality products and fast delivery for global buyers."),
}));
const localizedAbout = computed(() => ({
  title: localizeText(about.value?.title || "Factory capability for global buyers"),
  summary: localizeText(about.value?.summary),
  contentHtml: localizeHtml(about.value?.contentHtml),
}));
const metrics = computed(() => [
  { value: "15+", label: t("metricExperience") },
  { value: "60+", label: t("metricMarkets") },
  { value: "OEM", label: t("metricCustomization") },
  { value: "QC", label: t("metricInspection") },
]);
const capabilities = computed(() => [
  { title: t("capabilityOem"), text: t("capabilityOemText") },
  { title: t("capabilityQuality"), text: t("capabilityQualityText") },
  { title: t("capabilityDelivery"), text: t("capabilityDeliveryText") },
  { title: t("capabilitySales"), text: t("capabilitySalesText") },
]);
const dashboardStats = computed(() => [
  { label: t("products"), value: dashboard.value?.productTotal || 0 },
  { label: t("onShelfTotal"), value: dashboard.value?.onShelfProductTotal || 0 },
  { label: t("publishedNews"), value: dashboard.value?.publishedNewsTotal || 0 },
  { label: t("inquiries"), value: dashboard.value?.inquiryTotal || 0 },
  { label: t("pending"), value: dashboard.value?.pendingInquiryTotal || 0 },
]);

function setLocale(nextLocale: Locale) {
  locale.value = nextLocale;
  localStorage.setItem(LOCALE_KEY, nextLocale);
  document.documentElement.lang = nextLocale === "zh" ? "zh-CN" : nextLocale === "ja" ? "ja" : "en";
}

function t(key: string) {
  return messages[locale.value][key] || messages.en[key] || key;
}

function localizeText(value?: string | null) {
  if (!value) return "";
  return contentTranslations[value]?.[locale.value] || value;
}

function localizeHtml(value?: string | null) {
  return localizeText(value);
}

function notify(message: string) {
  toast.value = message;
  window.setTimeout(() => (toast.value = ""), 2600);
}

function imageOf(url?: string, seed = 1) {
  return url || `https://images.unsplash.com/photo-${["1565793298595-6a879b1d9492", "1517048676732-d65bc937f952", "1581091226825-a6a2a5aee158", "1497366754035-f200968a6e72"][seed % 4]}?auto=format&fit=crop&w=1200&q=82`;
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : "-";
}

async function loadPublic() {
  const [homeData, categoryData, productData, aboutPage, solutionData, newsData] = await Promise.all([
    api.public.home(),
    api.public.categories(),
    api.public.products(new URLSearchParams({ size: "9" })),
    api.public.pages("ABOUT").catch(() => undefined),
    api.public.solutions(new URLSearchParams({ size: "6" })),
    api.public.news(new URLSearchParams({ size: "6" })),
  ]);
  siteConfig.value = homeData.siteConfig;
  home.value = homeData.home;
  categories.value = categoryData;
  products.value = productData.content.length ? productData.content : homeData.recommendedProducts;
  about.value = aboutPage;
  solutions.value = solutionData.content.length ? solutionData.content : homeData.solutions;
  news.value = newsData.content.length ? newsData.content : homeData.latestNews;
}

async function loadProducts() {
  const params = new URLSearchParams({ q: productQuery.value, size: "9" });
  if (categoryId.value) params.set("categoryId", categoryId.value);
  products.value = (await api.public.products(params)).content;
}

async function loadNews() {
  const params = new URLSearchParams({ size: "6" });
  if (newsCategory.value) params.set("category", newsCategory.value);
  news.value = (await api.public.news(params)).content;
}

function startInquiry(productName: string) {
  inquiry.productInterested = productName;
  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
}

async function submitInquiry() {
  await api.public.inquiry(inquiry);
  inquiryMessage.value = t("submitSuccess");
  Object.assign(inquiry, { name: "", email: "", company: "", countryRegion: "", productInterested: "", message: "", attachmentUrl: "" });
}

async function loginAdmin() {
  const result = await api.auth.login(login);
  authStore.token = result.token;
  token.value = result.token;
  currentUser.value = result.user;
  adminTab.value = "dashboard";
  await loadAdmin();
}

function logout() {
  authStore.token = "";
  token.value = "";
  currentUser.value = null;
}

async function loadAdmin() {
  if (!token.value) return;
  const loaders: Promise<unknown>[] = [api.admin.dashboard().then((data) => (dashboard.value = data))];
  if (["products", "dashboard"].includes(adminTab.value)) loaders.push(api.admin.products().then((data) => (adminProducts.value = data.content)), api.admin.categories().then((data) => (adminCategories.value = data)));
  if (adminTab.value === "pages") loaders.push(api.admin.pages().then((data) => (adminPages.value = data)));
  if (adminTab.value === "solutions") loaders.push(api.admin.solutions().then((data) => (adminSolutions.value = data.content)));
  if (adminTab.value === "news") loaders.push(api.admin.news().then((data) => (adminNews.value = data.content)));
  if (adminTab.value === "inquiries") loaders.push(loadInquiries());
  if (adminTab.value === "files") loaders.push(api.admin.files().then((data) => (files.value = data)));
  if (adminTab.value === "config") loaders.push(api.admin.config().then((data) => Object.assign(configDraft, data)));
  if (adminTab.value === "users") loaders.push(api.admin.users().then((data) => (users.value = data)));
  await Promise.all(loaders);
}

async function loadInquiries() {
  const params = new URLSearchParams({ email: emailFilter.value });
  if (inquiryFilter.value) params.set("status", inquiryFilter.value);
  adminInquiries.value = (await api.admin.inquiries(params)).content;
}

async function saveProduct() {
  await api.admin.saveProduct(productDraft);
  Object.assign(productDraft, { name: "", summary: "", status: "ON_SHELF", recommended: true, sortOrder: 10, category: undefined });
  await loadAdmin();
  notify(t("productSaved"));
}

async function toggleProduct(product: Product) {
  if (!product.id) return;
  await api.admin.productStatus(product.id, product.status === "ON_SHELF" ? "OFF_SHELF" : "ON_SHELF");
  await loadAdmin();
}

async function savePage(page: ContentPage) {
  await api.admin.savePage(page);
  notify(t("pageSaved"));
}

async function saveInquiry(item: Inquiry) {
  if (!item.id) return;
  await api.admin.updateInquiry(item.id, { status: item.status, followNote: item.followNote });
  notify(t("inquiryUpdated"));
}

function pickFile(event: Event) {
  pickedFile.value = (event.target as HTMLInputElement).files?.[0] || null;
}

async function uploadFile() {
  if (!pickedFile.value) return;
  const form = new FormData();
  form.append("file", pickedFile.value);
  form.append("usageType", "general");
  await api.admin.uploadFile(form);
  files.value = await api.admin.files();
}

async function saveConfig() {
  await api.admin.saveConfig(configDraft);
  notify(t("configSaved"));
}

onMounted(async () => {
  setLocale(locale.value);
  try {
    await loadPublic();
  } catch (error) {
    notify(error instanceof Error ? error.message : t("unablePublic"));
  }
});

watch(adminTab, () => {
  loadAdmin().catch((error) => notify(error instanceof Error ? error.message : t("unableAdmin")));
});
</script>
