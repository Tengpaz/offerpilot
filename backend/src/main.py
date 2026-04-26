from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.db.init_db import init_db
from src.routes import auth, jobs, resumes, applications, admin, qa, user

app = FastAPI(title="OfferPilot API", version="1.0.0")


@app.on_event("startup")
def on_startup():
    init_db()

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # 前端开发服务器
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(auth.router, prefix="/api/auth", tags=["认证"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["职位"])
app.include_router(resumes.router, prefix="/api/resumes", tags=["简历"])
app.include_router(applications.router, prefix="/api/applications", tags=["投递"])
app.include_router(admin.router, prefix="/api", tags=["管理"])
app.include_router(qa.router, tags=["问答"])
app.include_router(user.router, tags=["用户"])


@app.get("/")
def read_root():
    return {"message": "Welcome to OfferPilot API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
