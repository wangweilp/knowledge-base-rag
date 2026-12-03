<h1 align="center">Knowledge Base RAG Platform</h1>

<p align="center">
  An enterprise-oriented retrieval-augmented generation platform for knowledge bases
</p>

<p align="center">
  <img alt="Backend: Go" src="https://img.shields.io/badge/Backend-Go-00ADD8?logo=go&logoColor=white">
  <img alt="Frontend: React + TypeScript" src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?logo=react&logoColor=black">
  <img alt="Deploy: Docker" src="https://img.shields.io/badge/Deploy-Docker-2496ED?logo=docker&logoColor=white">
  <a href="./LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-2e6cc4"></a>
</p>

<p align="center">
  <strong>English</strong> |
  <a href="./README_zh.md">简体中文</a> |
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

## Overview

This project is a retrieval-augmented generation platform built for enterprise knowledge bases. It brings document ingestion, parsing and chunking, indexing and retrieval, agent workflows, and knowledge compilation into one deployable service, helping teams turn scattered material into searchable, traceable, and reusable knowledge assets.

The backend is written in Go and the frontend uses React + TypeScript. The platform can be deployed with Docker Compose or built and run from source. It is organized and re-documented from an open-source RAG core under the Apache-2.0 license.

## Capabilities

### Document understanding and parsing

- Accepts PDF, Word, PowerPoint, Excel, plain text, images, scanned pages, web pages, and structured data.
- Uses DeepDoc for layout analysis, OCR, and table recognition to preserve the structure of complex documents.
- Provides dedicated parsers and post-processing paths for different file families.

### Controllable chunking

- Offers multiple chunking templates that can be selected per document type and use case.
- Chunk results can be previewed visually and adjusted manually to improve retrieval quality.
- Keeps a traceable relationship between chunks, retrieval results, and final answers.

### Hybrid retrieval

- Combines vector search, full-text search, and multi-route recall with fusion and reranking.
- Supports Elasticsearch or Infinity as the document engine.
- Allows metadata filters to narrow results by business dimensions.

### Agentic RAG

- Handles complex questions with multi-step retrieval: analyze the question, decompose it when needed, retrieve evidence, and verify the result.
- Supports different reasoning depths to balance latency and retrieval completeness.
- Suited to cross-document, multi-hop knowledge question answering.

### Knowledge compilation

- Produces structured knowledge artifacts at both document and dataset level.
- Can generate wikis, knowledge graphs, trees, PageIndex, mind maps, timelines, and skills.
- Compilation templates, models, and processing rules are configurable; artifacts can be viewed, updated, and regenerated.

### Traceable answers

- Answers include key citations and source snippets for verification.
- Retrieval and generation are decoupled so issues can be traced back to specific documents and chunks.
- Citation constraints and evidence checks help reduce hallucination.

### Data sources and integration

- Supports local files, web pages, sitemaps, and Google BigQuery as data sources.
- Provides a REST API and client SDK for integration with existing systems.
- Allows flexible configuration of model providers, embedding models, and rerankers.

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Go single-process service with Admin, API, Ingestor, Syncer, and Chatter |
| Frontend | React, TypeScript, Vite |
| Document parsing | DeepDoc, OCR, table recognition, and native static libraries |
| Search and indexing | Elasticsearch, Infinity |
| Data and messaging | MySQL/PostgreSQL, MinIO, Kvrocks, NATS, ClickHouse |
| Deployment | Docker Compose or source build |

## Repository layout

```text
.
├── cmd/            # Service entrypoints and CLI
├── internal/       # Go backend core
├── web/            # React frontend
├── conf/           # Configuration templates
├── docker/         # Docker Compose and deployment configuration
├── docs/           # User and developer documentation
├── sdk/            # Client SDKs
├── tools/          # Build and helper scripts
└── test/           # Tests
```

## Quick start (Docker)

### Requirements

- Recommended starting point: 4 CPU cores, 16 GB RAM, and 50 GB free disk. Actual requirements depend on document volume, parsing workload, and concurrency.
- Docker 24.0.0 or later.
- Docker Compose v2.26.1 or later.
- macOS deployment is not supported in the current release.

### Startup

1. Clone the repository and enter the deployment directory:

   ```bash
   git clone https://github.com/wangweilp/knowledge-base-rag.git
   cd knowledge-base-rag/docker
   ```

2. Check out the current release tag:

   ```bash
   git checkout v1.0.0
   ```

3. If you use Elasticsearch, set `vm.max_map_count` on the host to at least `262144`. Skip this step for Infinity:

   ```bash
   sudo sysctl -w vm.max_map_count=262144
   ```

4. Adjust the image, ports, passwords, and document engine in `docker/.env` as needed. To use a different image source, change `RAGFLOW_IMAGE`.

5. Start the services:

   ```bash
   docker compose -f docker-compose.yml up -d
   ```

   With the default configuration, the container entrypoint runs database migrations before starting Admin, API, Ingestor, Syncer, and related services.

6. Check dependency containers and API health:

   ```bash
   docker ps
   curl -f http://localhost/api/v1/system/healthz
   ```

   After an HTTP 200 response, open the server address in a browser and sign in. The default HTTP port is `80`; if you have not changed it, no port is needed in the URL.

7. After signing in, configure an LLM, an embedding model, and a reranker on the model provider page, then create a knowledge base.

   If startup fails, inspect the container logs:

   ```bash
   docker logs --tail 50 ragflow-cpu
   ```

### Stop and clean up

```bash
cd knowledge-base-rag/docker
docker compose -f docker-compose.yml down
```

To remove data volumes as well, back up your data first, then run `docker compose -f docker-compose.yml down -v`.

## Run from source

Running from source is intended for local development, debugging, and customization. Docker deployment does not require a Go compiler; a source build needs the following dependencies.

### Prerequisites

- Go 1.27 (see `go.mod` for the exact version)
- Clang 20 and LLD 20
- CMake 4.0 or later
- PCRE2 development files
- Python and `uv` for dependency preparation
- Node.js and npm only for frontend development

### Build and run

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/wangweilp/knowledge-base-rag.git
   cd knowledge-base-rag
   ```

2. Download native libraries, models, and vocabulary files:

   ```bash
   uv run tools/scripts/download_dev_deps.py
   ```

   The script downloads native static libraries to `~/ragflow-native-libs` and writes the cl100k vocabulary, DeepDoc models, and tokenizer assets into `deps/`. Re-running it skips files that already exist.

3. Build the backend:

   ```bash
   ./build.sh --all
   ```

4. Start the local dependencies:

   ```bash
   sudo sysctl -w vm.max_map_count=262144
   docker compose --env-file docker/.env -f docker/docker-compose-base.yml up -d --wait es01 mysql minio nats kvrocks
   ```

5. Start the server:

   ```bash
   ./bin/ragflow_server
   ```

   The open-source build runs Admin, API, Ingestor, Syncer, and Chatter in one Go process. Admin listens on `9381` and the API on `9380` by default. Run `./bin/ragflow_server --help` to see startup options.

6. Verify API readiness:

   ```bash
   curl -f http://127.0.0.1:9380/api/v1/system/healthz
   ```

7. Frontend development:

   ```bash
   cd web
   npm install
   npm run dev
   ```

For the complete source startup and verification flow, see [Launch from source](./docs/develop/launch_ragflow_from_source.md).

## Documentation

- [Quickstart](./docs/quickstart.mdx)
- [Docker configuration](./docker/README.md)
- [Source startup and verification](./docs/develop/launch_ragflow_from_source.md)
- [Docker image build](./docs/develop/build_docker_image.mdx)
- [FAQ](./docs/faq.mdx)
- [Development and contribution](./docs/develop/contributing.md)

## Contributing

Issues and pull requests are welcome:

- Report an issue: https://github.com/wangweilp/knowledge-base-rag/issues
- Submit a pull request: https://github.com/wangweilp/knowledge-base-rag/pulls

Please read the [contribution guide](./docs/develop/contributing.md) before submitting changes.

## License and acknowledgements

This project is released under the [Apache-2.0](./LICENSE) license.

It is organized and refactored from the RAGFlow open-source edition. Copyright for the original work remains with its authors; use, modification, and distribution must comply with the license and the original copyright notices.

This repository corresponds to version `v1.0.0` (tag `v1.0.0`).
