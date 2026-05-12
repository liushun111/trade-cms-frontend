# GlobalTrade Supply Co. Vue 3 Frontend

基于《外贸公司官网产品需求文档（轻量版）》生成的 Vue 3 前端代码，包含官网前台与轻量后台管理演示。

## 运行

先启动后端：

```bash
cd ../trade-cms-backend
mvn spring-boot:run
```

再启动前端：

```bash
npm install
npm run dev
```

访问：

```text
http://127.0.0.1:5173
```

前端开发环境会通过 Vite proxy 将 `/api` 和 `/uploads` 转发到 `http://127.0.0.1:8080`。

## 已覆盖

- 前台：首页、产品中心、产品详情弹层、关于我们、解决方案、新闻资讯、联系我们。
- 询盘：联系人、邮箱、公司、国家/地区、意向产品、留言、附件名演示，提交后进入后台询盘列表。
- 后台：登录演示、数据看板、产品管理、内容页面、解决方案、新闻、询盘、文件、系统配置、用户权限。
- 权限：内置超级管理员、运营人员、销售人员、只读人员四类角色的菜单可见性示例。
- 数据：当前使用 `src/data/mock.ts` 本地 mock，后续可替换为真实后端 API。

## 演示账号

| 账号 | 密码 | 角色 |
|---|---|---|
| admin | admin123 | 超级管理员 |
| operator | admin123 | 运营人员 |
| sales | admin123 | 销售人员 |
| viewer | admin123 | 只读人员 |
