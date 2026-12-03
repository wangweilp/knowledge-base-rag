<h1 align="center">知识库 RAG 平台</h1>

<p align="center">
  面向企业知识库场景的检索增强生成（RAG）平台
</p>

<p align="center">
  <img alt="Backend: Go" src="https://img.shields.io/badge/Backend-Go-00ADD8?logo=go&logoColor=white">
  <img alt="Frontend: React + TypeScript" src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?logo=react&logoColor=black">
  <img alt="Deploy: Docker" src="https://img.shields.io/badge/Deploy-Docker-2496ED?logo=docker&logoColor=white">
  <a href="./LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-2e6cc4"></a>
</p>

<p align="center">
  <a href="./README_en.md">English</a> |
  <strong>简体中文</strong> |
  <a href="./README_tzh.md">繁體中文</a> |
  <a href="./README_ja.md">日本語</a> |
  <a href="./README_ko.md">한국어</a> |
  <a href="./README_fr.md">Français</a> |
  <a href="./README_id.md">Bahasa Indonesia</a> |
  <a href="./README_pt_br.md">Português(Brasil)</a> |
  <a href="./README_ar.md">العربية</a> |
  <a href="./README_tr.md">Türkçe</a> |
  <a href="./README_ru.md">Русский</a>
</p>

## 项目简介

这是一个面向企业知识库场景的检索增强生成平台。它把文档接入、解析切片、索引检索、Agent 工作流和知识编译整合到一套可部署的服务中，帮助团队将分散的资料转化为可检索、可追溯、可复用的知识资产。

平台后端使用 Go 构建，前端使用 React + TypeScript，支持 Docker Compose 一键部署，也支持从源码编译运行。项目在开源 RAG 内核的基础上进行了工程整理、配置调整和文档重构，遵循 Apache-2.0 许可。

## 核心能力

### 文档理解与解析

- 支持 PDF、Word、PPT、Excel、TXT、图片、扫描件、网页和结构化数据等多种输入。
- 内置 DeepDoc 版面分析、OCR 和表格识别，尽量保留复杂文档的结构信息。
- 针对不同文件类型提供对应的解析器和后处理流程。

### 可控文本切片

- 提供多种切片模板，可按文档类型和业务场景选择策略。
- 切片结果支持可视化预览和手动调整，便于控制召回质量。
- 切片过程与最终答案之间保持可追溯关系。

### 混合检索

- 支持向量检索、全文检索和多路召回，并对结果进行融合重排序。
- 可接入 Elasticsearch 或 Infinity 作为文档引擎。
- 支持元数据过滤，便于按业务维度缩小检索范围。

### Agentic RAG

- 面向复杂问题进行多步检索：先分析问题，再按需拆解、检索和核验证据。
- 支持不同深度的推理模式，可在响应速度和检索完整性之间做取舍。
- 适合需要跨文档、多轮推理的知识问答场景。

### 知识编译

- 支持在文档级和知识库级生成结构化知识产物。
- 可输出 Wiki、知识图谱、目录树、PageIndex、思维导图、时间线和技能等多种形态。
- 编译模板、模型和处理规则可配置，产物支持查看、更新和重新生成。

### 可溯源问答

- 回答中附带关键引用和原文片段，便于核对依据。
- 检索与生成过程解耦，出现问题时可以定位到具体文档和切片。
- 通过引用约束和证据核验降低模型幻觉。

### 数据接入与集成

- 支持本地文件、网页、Sitemap 和 Google BigQuery 等数据源。
- 提供 REST API 和客户端 SDK，便于接入现有业务系统。
- 支持模型提供商、Embedding 和 Reranker 的灵活配置。

## 技术栈

| 层级 | 技术选型 |
| --- | --- |
| 后端 | Go 单进程服务，包含 Admin、API、Ingestor、Syncer 和 Chatter |
| 前端 | React、TypeScript、Vite |
| 文档解析 | DeepDoc、OCR、表格识别及原生静态库 |
| 检索与索引 | Elasticsearch、Infinity |
| 数据与消息 | MySQL/PostgreSQL、MinIO、Kvrocks、NATS、ClickHouse |
| 部署 | Docker Compose，支持从源码构建 |

## 目录结构

```text
.
├── cmd/            # 服务入口与 CLI
├── internal/       # Go 后端核心代码
├── web/            # React 前端
├── conf/           # 配置模板
├── docker/         # Docker Compose 与部署配置
├── docs/           # 使用与开发文档
├── sdk/            # 客户端 SDK
├── tools/          # 构建与辅助脚本
└── test/           # 测试用例
```

## 快速开始（Docker 部署）

### 环境要求

- 建议起步配置：4 核 CPU、16 GB 内存、50 GB 可用磁盘。实际需求取决于文档规模、解析任务和并发量。
- Docker 24.0.0 及以上版本。
- Docker Compose v2.26.1 及以上版本。
- 当前版本暂不支持 macOS 部署。

### 启动步骤

1. 获取代码并进入部署目录：

   ```bash
   git clone https://github.com/wangweilp/knowledge-base-rag.git
   cd knowledge-base-rag/docker
   ```

2. 切换到当前发布标签：

   ```bash
   git checkout v1.0.0
   ```

3. 如果使用 Elasticsearch，请把宿主机 `vm.max_map_count` 调整到至少 `262144`；使用 Infinity 时可跳过：

   ```bash
   sudo sysctl -w vm.max_map_count=262144
   ```

4. 按需修改 `docker/.env` 中的镜像、端口、密码和文档引擎配置。需要更换镜像源时，修改 `RAGFLOW_IMAGE` 即可。

5. 启动服务：

   ```bash
   docker compose -f docker-compose.yml up -d
   ```

   默认配置下，容器入口会先执行数据库迁移，然后启动 Admin、API、Ingestor、Syncer 等服务。

6. 检查依赖容器状态和 API 健康状态：

   ```bash
   docker ps
   curl -f http://localhost/api/v1/system/healthz
   ```

   返回 HTTP 200 后，在浏览器访问服务器地址并登录。默认 HTTP 端口为 `80`，未修改配置时无需在地址中写端口。

7. 登录后进入模型提供商页面，配置 LLM、Embedding 和 Reranker 的模型名称、服务地址和 API Key，即可开始创建知识库。

   如果启动异常，可以查看容器日志：

   ```bash
   docker logs --tail 50 ragflow-cpu
   ```

### 停止与清理

```bash
cd knowledge-base-rag/docker
docker compose -f docker-compose.yml down
```

如需同时删除数据卷，请确认数据已备份后再执行 `docker compose -f docker-compose.yml down -v`。

## 从源码启动

源码启动适合本地开发、调试和二次开发。Docker 部署无需安装 Go 编译器；源码启动需要准备以下依赖。

### 前置依赖

- Go 1.27（以 `go.mod` 为准）
- Clang 20、LLD 20
- CMake 4.0 及以上版本
- PCRE2 开发文件
- Python 与 `uv`（用于下载构建依赖）
- Node.js 与 npm（仅前端开发需要）

### 构建与运行

1. 获取代码并进入项目目录：

   ```bash
   git clone https://github.com/wangweilp/knowledge-base-rag.git
   cd knowledge-base-rag
   ```

2. 下载构建和运行所需的原生库、模型与词表：

   ```bash
   uv run tools/scripts/download_dev_deps.py
   ```

   脚本会把原生静态库下载到 `~/ragflow-native-libs`，把 cl100k 词表、DeepDoc 模型和分词器资源写入 `deps/`。重复运行会跳过已有文件。

3. 编译后端：

   ```bash
   ./build.sh --all
   ```

4. 启动本地依赖服务：

   ```bash
   sudo sysctl -w vm.max_map_count=262144
   docker compose --env-file docker/.env -f docker/docker-compose-base.yml up -d --wait es01 mysql minio nats kvrocks
   ```

5. 启动 RAGFlow 服务：

   ```bash
   ./bin/ragflow_server
   ```

   开源版在单个 Go 进程中运行 Admin、API、Ingestor、Syncer 和 Chatter。Admin 默认监听 `9381`，API 默认监听 `9380`。启动参数可通过 `./bin/ragflow_server --help` 查看。

6. 确认 API 就绪：

   ```bash
   curl -f http://127.0.0.1:9380/api/v1/system/healthz
   ```

7. 前端开发：

   ```bash
   cd web
   npm install
   npm run dev
   ```

完整的源码启动与验证步骤见[从源码启动服务](./docs/develop/launch_ragflow_from_source.md)。

## 文档

- [快速入门](./docs/quickstart.mdx)
- [Docker 部署配置](./docker/README.md)
- [源码启动与验证](./docs/develop/launch_ragflow_from_source.md)
- [Docker 镜像构建](./docs/develop/build_docker_image.mdx)
- [常见问题](./docs/faq.mdx)
- [开发与贡献](./docs/develop/contributing.md)

## 参与贡献

欢迎通过 Issue 反馈问题、提出建议，或通过 Pull Request 提交改进：

- 问题反馈：https://github.com/wangweilp/knowledge-base-rag/issues
- 提交代码：https://github.com/wangweilp/knowledge-base-rag/pulls

提交前请先阅读[贡献指南](./docs/develop/contributing.md)。

## 许可证与致谢

本项目遵循 [Apache-2.0](./LICENSE) 许可。

项目基于 RAGFlow 开源版整理和重构，相关版权归原作者所有。使用、修改和分发时请遵守许可证及原项目的版权声明。

当前仓库对应 `v1.0.0` 版本，标签为 `v1.0.0`。
