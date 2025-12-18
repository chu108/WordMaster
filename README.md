# 📚 WordMaster - 在线单词学习平台

一个帮助用户记录、学习和复习英语单词的在线平台，支持单词查询、发音播放、历史记录管理、批量导入导出等功能。

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=flat-square&logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma)

## ✨ 功能特性

### 🔍 单词查询与展示
- 输入单词后调用 Free Dictionary API 获取详细信息
- 展示单词拼写、音标（美式/英式）、中文释义、例句
- 发音播放（可调节速度 0.5x - 1.5x）
- 自动保存查询的单词到数据库
- 防抖处理（500ms）避免频繁请求

### 👤 用户认证系统
- 邮箱验证码注册
- JWT Token 认证（支持7天/30天记住我）
- 密码找回功能
- 登录失败锁定保护

### 📖 单词本管理
- 创建多个单词本
- 单词收藏功能
- 添加个人笔记
- 搜索单词（模糊匹配）
- 虚拟滚动优化性能

### 📥 批量导入导出
- TXT 格式导入（每行一个单词）
- 导出全部/当前单词本/收藏
- 自动去重处理

### 🎨 个性化设置
- 发音速度调整
- 美式/英式发音切换
- 自动播放开关
- 主题模式（浅色/深色/跟随系统）
- 字体大小调整

## 🛠️ 技术栈

### 前端
- **框架**: Next.js 16 (App Router)
- **UI**: TailwindCSS 4
- **状态管理**: Zustand
- **表单**: React Hook Form + Zod
- **HTTP**: Axios
- **图标**: Lucide React

### 后端
- **API**: Next.js API Routes
- **数据库**: PostgreSQL
- **ORM**: Prisma 7
- **认证**: JWT + bcrypt
- **邮件**: Nodemailer

### 第三方服务
- **单词API**: [Free Dictionary API](https://dictionaryapi.dev/)
- **头像**: [DiceBear Avatars](https://www.dicebear.com/)

## 🚀 快速开始

### 环境要求
- Node.js 18+
- pnpm 8+
- PostgreSQL 14+

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd WordMaster
```

2. **安装依赖**
```bash
pnpm install
```

3. **配置环境变量**
```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下变量：
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/wordmaster"

# JWT
JWT_SECRET="your-super-secret-jwt-key"

# Email (可选，用于验证码功能)
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="your-email@example.com"
SMTP_PASS="your-password"
SMTP_FROM="WordMaster <noreply@wordmaster.com>"
```

4. **初始化数据库**
```bash
pnpm db:push
```

5. **启动开发服务器**
```bash
pnpm dev
```

访问 http://localhost:3000 开始使用！

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── auth/          # 认证相关
│   │   ├── words/         # 单词相关
│   │   └── wordbooks/     # 单词本相关
│   ├── settings/          # 设置页面
│   └── page.tsx           # 首页
├── components/            # React 组件
│   ├── auth/              # 认证组件
│   ├── layout/            # 布局组件
│   ├── ui/                # UI 基础组件
│   └── word/              # 单词相关组件
├── hooks/                 # 自定义 Hooks
├── lib/                   # 工具库
├── stores/                # Zustand 状态
├── types/                 # TypeScript 类型
└── generated/             # Prisma 生成的客户端
```

## 📝 开发脚本

```bash
# 开发模式
pnpm dev

# 构建生产版本
pnpm build

# 启动生产服务器
pnpm start

# 代码检查
pnpm lint

# 数据库相关
pnpm db:generate   # 生成 Prisma Client
pnpm db:push       # 推送数据库架构
pnpm db:migrate    # 运行迁移
pnpm db:studio     # 打开 Prisma Studio
```

## 🔒 环境变量

| 变量 | 描述 | 必需 |
|------|------|------|
| `DATABASE_URL` | PostgreSQL 连接字符串 | ✅ |
| `JWT_SECRET` | JWT 签名密钥 | ✅ |
| `SMTP_HOST` | SMTP 服务器地址 | ❌ |
| `SMTP_PORT` | SMTP 端口 | ❌ |
| `SMTP_USER` | SMTP 用户名 | ❌ |
| `SMTP_PASS` | SMTP 密码 | ❌ |
| `SMTP_FROM` | 发件人地址 | ❌ |

## 📄 API 文档

### 认证
- `POST /api/auth/send-code` - 发送验证码
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/forgot-password` - 忘记密码
- `POST /api/auth/change-password` - 修改密码
- `GET /api/auth/me` - 获取当前用户

### 单词
- `GET /api/words` - 获取单词列表
- `POST /api/words` - 添加单词
- `GET /api/words/lookup` - 查询单词
- `POST /api/words/lookup` - 查询并保存单词
- `PATCH /api/words/:id` - 更新单词
- `DELETE /api/words/:id` - 删除单词
- `POST /api/words/import` - 批量导入
- `GET /api/words/export` - 导出单词

### 单词本
- `GET /api/wordbooks` - 获取单词本列表
- `POST /api/wordbooks` - 创建单词本
- `PATCH /api/wordbooks/:id` - 更新单词本
- `DELETE /api/wordbooks/:id` - 删除单词本

## 📜 License

MIT License

## 🙏 致谢

- [Free Dictionary API](https://dictionaryapi.dev/) - 免费的单词查询 API
- [DiceBear](https://www.dicebear.com/) - 头像生成服务
- [Lucide](https://lucide.dev/) - 精美的图标库
