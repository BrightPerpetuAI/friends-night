# 本地运行

```bash
npm install
env -u DATABASE_URL HOST_PASSCODE="$HOST_PASSCODE" npm run dev
```

本地没有 `DATABASE_URL` 时，数据存在 `.pglite/`。发布后的应用使用平台提供的 Postgres。

每位朋友的名字就是自己的邀请码，输入时大小写和空格都可以。主办人仍可在后台添加或删除朋友。邀请码只在主办人登录后显示。

## 主办人口令

`HOST_PASSCODE` 由应用密钥提供，不要写进代码。未配置时 `/admin` 保持锁定。
