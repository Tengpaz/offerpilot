# OfferPilot

OfferPilot 是一个面向求职者、招聘方和管理员的三端 Web 应用平台。核心目标是帮助求职者高效管理求职流程，包括职位筛选、简历分析优化、岗位匹配评估和投递跟踪；同时为招聘方提供职位发布与候选人初筛工具。平台集成了多项智能辅助能力，如简历解析、分析、匹配和知识问答，并强调用户偏好多轮记忆。项目采用前后端分离架构，MVP 优先保证核心流程可运行、可演示。

## 核心功能 (MVP)

- **用户管理**：注册、登录、基于角色的权限控制（求职者/招聘方/管理员）
- **职位浏览与搜索**：关键词搜索、多条件筛选、排序
- **简历管理**：上传 PDF/DOCX 简历、基础结构化解析、版本管理
- **简历分析**：基于规则的评分与优化建议生成
- **岗位匹配分析**：简历与岗位匹配度评估、匹配项与缺失项分析
- **投递管理**：创建投递记录、状态流转管理
- **招聘方职位管理**：发布、编辑、下线职位
- **招聘方候选人管理**：查看候选人列表、状态标记
- **管理端审计**：查看用户、职位、任务日志
- **用户偏好记忆**：记录并应用用户的目标岗位、技能方向等偏好
- **基础问答服务**：基于规则的求职知识问答，支持多轮上下文

## 技术栈

- **后端**: Python, FastAPI, SQLAlchemy, Alembic, Pydantic, JWT
- **数据库**: SQLite (开发/演示), PostgreSQL (可选生产环境)
- **前端**: React, Axios, React Router, Tailwind CSS
- **文件处理**: python-multipart, PyPDF2 / python-docx (Mock 解析)
- **测试**: pytest, pytest-cov, React Testing Library / Jest
- **容器化**: Docker, Docker Compose
- **开发工具**: Black, Flake8, Prettier, ESLint

## 项目结构

```
offerpilot/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── main.py         # FastAPI 应用入口
│   │   ├── config.py       # 配置管理
│   │   ├── models/         # SQLAlchemy 数据模型
│   │   ├── routes/         # API 路由
│   │   ├── services/       # 业务逻辑服务
│   │   ├── utils/          # 工具函数
│   │   └── db/             # 数据库连接与迁移
│   ├── tests/              # 后端测试
│   ├── requirements.txt    # Python 依赖
│   ├── pyproject.toml      # Python 项目配置
│   └── Dockerfile
├── frontend/               # 前端应用
│   ├── public/
│   ├── src/
│   │   ├── components/     # 可复用组件
│   │   ├── pages/          # 页面组件
│   │   ├── services/       # API 服务封装
│   │   ├── utils/          # 前端工具函数
│   │   └── App.js          # 应用根组件
│   ├── package.json        # Node.js 依赖
│   └── Dockerfile
├── docker-compose.yml      # 容器编排配置
├── README.md               # 本文档
└── .gitignore
```

## 快速开始 (本地开发)

### 前提条件

- Python 3.9+
- Node.js 16+
- Docker & Docker Compose (可选，用于容器化运行)

### 1. 克隆项目

```bash
git clone <repository-url>
cd offerpilot
```

### 2. 后端设置

```bash
cd backend
pip install -r requirements.txt

# 初始化数据库（使用 SQLite）
alembic upgrade head

# 启动后端开发服务器（默认端口 8000）
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

后端 API 文档将在 [http://localhost:8000/docs](http://localhost:8000/docs) 自动生成。

### 3. 前端设置

```bash
cd frontend
npm install

# 启动前端开发服务器（默认端口 3000）
npm start
```

前端应用将在 [http://localhost:3000](http://localhost:3000) 运行。

### 4. 使用 Docker Compose (推荐用于演示)

```bash
# 在项目根目录下运行
docker-compose up --build
```

这将同时启动后端和前端服务。访问 [http://localhost:3000](http://localhost:3000) 使用应用。

## 测试

### 后端测试

```bash
cd backend
pytest
```

### 前端测试

```bash
cd frontend
npm test -- --watchAll=false
```

## 核心 API 接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息
- `GET /api/jobs` - 获取职位列表（支持搜索、筛选、分页）
- `POST /api/jobs` - 创建职位（仅招聘方）
- `GET /api/jobs/:id` - 获取职位详情
- `PUT /api/jobs/:id` - 更新职位（仅招聘方）
- `DELETE /api/jobs/:id` - 下线职位（仅招聘方）
- `POST /api/resumes/upload` - 上传简历文件
- `GET /api/resumes/:id` - 获取简历详情
- `PUT /api/resumes/:id` - 更新简历信息
- `POST /api/resumes/:id/analyze` - 分析简历
- `POST /api/jobs/:jobId/match` - 分析岗位-简历匹配度
- `POST /api/applications` - 创建投递记录
- `GET /api/applications` - 获取投递记录列表
- `PUT /api/applications/:id/status` - 更新投递状态
- `GET /api/admin/users` - 获取用户列表（仅管理员）
- `GET /api/admin/jobs` - 获取所有职位列表（仅管理员）
- `GET /api/admin/task-logs` - 获取任务日志（仅管理员）
- `POST /api/qa/ask` - 提问求职问题
- `GET /api/user/preferences` - 获取用户偏好
- `PUT /api/user/preferences` - 更新用户偏好

## 数据模型

- **User**: 用户信息（邮箱、手机号、密码哈希、角色等）
- **Job**: 职位信息（标题、描述、公司、城市、薪资、要求等）
- **Resume**: 简历信息（文件路径、解析后的结构化数据、版本等）
- **Application**: 投递记录（关联用户、职位、简历、状态等）
- **TaskLog**: 任务日志（记录分析、匹配等任务的输入输出）
- **UserPreference**: 用户偏好（目标岗位、技能方向等）
- **QASession**: 问答会话（记录用户的问题与回答，支持多轮上下文）

## 智能模块 (MVP 阶段为 Mock)

- **简历解析器**: 模拟从 PDF/DOCX 文件中提取教育经历、项目经历、技能等字段
- **简历分析器**: 基于规则对简历完整性、表达质量、关键词覆盖进行评分并提供建议
- **岗位匹配引擎**: 计算简历与岗位要求的匹配度，输出匹配项、缺失项和建议
- **问答引擎**: 基于预置知识库和规则回答求职问题，支持多轮对话上下文

## 部署与演示

### 本地演示环境

1. 确保已安装 Docker 和 Docker Compose
2. 在项目根目录运行：`docker-compose up --build`
3. 等待所有服务启动完成
4. 访问 [http://localhost:3000](http://localhost:3000)
5. 使用以下测试账户登录：
   - 求职者: `candidate@example.com` / `password123`
   - 招聘方: `recruiter@example.com` / `password123`
   - 管理员: `admin@example.com` / `password123`

### 核心流程演示步骤

#### 求职者流程
1. 注册求职者账号
2. 登录后进入求职者首页
3. 浏览职位列表，使用搜索和筛选功能
4. 上传一份简历（PDF 或 DOCX）
5. 查看并确认简历解析结果
6. 对简历进行分析，查看评分和建议
7. 选择一个职位，进行匹配度分析
8. 创建投递记录
9. 在投递管理页面查看并更新投递状态

#### 招聘方流程
1. 登录招聘方账号
2. 发布一个新职位
3. 在职位管理页面查看已发布的职位
4. 查看投递该职位的候选人列表
5. 对候选人进行状态标记（如待沟通、不合适）

#### 管理员流程
1. 登录管理员账号
2. 查看用户列表
3. 查看职位列表
4. 查看任务日志（简历分析、匹配分析等）

## 注意事项

- MVP 阶段所有智能功能（解析、分析、匹配、问答）均为基于规则的 Mock 实现
- 文件上传仅支持 PDF 和 DOCX 格式，单个文件不超过 10MB
- 系统使用 SQLite 数据库，数据存储在本地文件中
- 密码使用 bcrypt 加密存储，API 使用 JWT 进行认证
- 前端兼容 Chrome、Edge 最新两个版本

## 故障排除

### 后端启动失败
- 检查 Python 版本是否为 3.9+
- 确保已安装所有依赖：`pip install -r requirements.txt`
- 检查数据库迁移：`alembic upgrade head`

### 前端启动失败
- 检查 Node.js 版本是否为 16+
- 确保已安装所有依赖：`npm install`
- 检查后端服务是否已启动（端口 8000）

### Docker Compose 启动失败
- 检查 Docker 和 Docker Compose 是否已安装并运行
- 检查端口冲突（3000, 8000）
- 查看容器日志：`docker-compose logs`

## 后续开发

MVP 完成后，可考虑以下方向：

1. 替换智能模块的 Mock 实现为真实 AI 模型
2. 增加更复杂的简历解析（支持更多格式和字段）
3. 实现更精准的匹配算法
4. 集成第三方服务（如邮件通知、短信验证）
5. 增加数据分析与报表功能
6. 优化移动端体验

## 许可证

[待定]
