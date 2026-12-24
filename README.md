# 本地运行

```bash
npm install
env -u DATABASE_URL HOST_PASSCODE="$HOST_PASSCODE" npm run dev
```

本地没有 `DATABASE_URL` 时，数据存在 `.pglite/`。发布后的应用使用平台提供的 Postgres。

主办人在后台添加朋友后，系统会生成随机永久邀请码和邀请链接。邀请码只在主办人登录后显示。

## 主办人口令

`HOST_PASSCODE` 由应用密钥提供，不要写进代码。未配置时 `/admin` 保持锁定。
