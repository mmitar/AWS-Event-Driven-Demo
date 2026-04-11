# Event-Driven Infrastructure Portfolio Project (GitHub Pages + OIDC)

## 🎯 Objective

Design and implement a **secure, cost-controlled, event-driven system** where a **GitHub Pages frontend** can trigger infrastructure provisioning and teardown using AWS-native services and CI/CD tooling **without exposing secrets**.

---

# 🧭 Why This Architecture

## Chosen Stack

* GitHub Pages (static frontend)
* API Gateway (HTTP API)
* Lambda (orchestration layer)
* DynamoDB (state management)
* GitHub Actions (CI/CD + Terraform + Docker)
* GitHub OIDC → AWS authentication (no secrets required)

## Why This Route

### ✅ Cost Efficiency

* Eliminates always-on compute (no ECS runtime required)
* Serverless pricing scales to near-zero
* Predictable monthly cost (~$5–10/month)

### ✅ Reduced Tech Debt

* Avoids committing secrets in repo
* Simple orchestration with Lambda-driven backend
* Easier to maintain while still extensible

### ✅ Production-Oriented Design

* Uses GitHub OIDC for secure identity federation to AWS
* Enforces authentication + rate limiting
* Implements idempotency via DynamoDB
* Infrastructure lifecycle control (create/destroy)

---

# 🏗️ High-Level Architecture

```mermaid
flowchart TD
    A[User - GitHub Pages Frontend] --> B[API Gateway HTTP API]
    B --> C[Lambda Orchestrator]
    C --> D[DynamoDB State Table]
    C --> E[GitHub Actions Trigger via OIDC]
    E --> F[Terraform + Docker]
    F --> G[Deployed API - Lambda]
    C --> H[Response to Frontend]
```

---

# 🔐 Security Model

## Core Protections

### 1. GitHub OIDC Authentication

* GitHub Actions authenticate to AWS using OIDC
* No long-lived secrets or tokens in repo

### 2. API Gateway Protection

* JWT verification (Cognito optional for extra layer)
* Rate limiting + request validation

### 3. Idempotency Control

* DynamoDB ensures only ONE active deployment

```json
{
  "service": "hello-api",
  "status": "RUNNING | STOPPED | STARTING | STOPPING"
}
```

### 4. Secrets Management

* All secrets handled by GitHub Actions or AWS Secrets Manager
* No credentials exposed to frontend

---

# 🔁 Auto-Teardown Strategy

* Each deployment has TTL (10–15 minutes)
* Enforced via Lambda or GitHub Actions destroy workflow
* DynamoDB tracks timestamps and triggers teardown

---

# 🧪 Distributed System Validation Flow

1. Frontend → API Gateway
2. API Gateway → Lambda
3. Lambda → DynamoDB
4. Lambda → GitHub Actions (via OIDC)
5. DynamoDB confirms no active instance
6. Lambda relays state back to frontend

---

# 🧱 Implementation Roadmap (GitHub Pages + OIDC)


```mermaid
flowchart TD

%% =========================
%% Phase 1: Frontend
%% =========================
A[Phase 1: GitHub Pages Frontend] --> A1[Static UI Deployed]
A --> A2[Button + Status Console]
A --> A3[Calls API Gateway]

%% =========================
%% Phase 2: API Layer
%% =========================
A3 --> B[Phase 2: API Gateway HTTP API]
B --> B1[JWT / Auth Validation]
B --> B2[Rate Limiting / WAF Rules]
B --> C[Lambda Orchestrator]

%% =========================
%% Phase 3: State Layer
%% =========================
C --> D[Phase 3: DynamoDB State Table]
D --> D1[Track RUNNING / STOPPED / STARTING]
D --> D2[Idempotency Guard]

%% =========================
%% Phase 4: Secure CI/CD Trigger
%% =========================
C --> E[Phase 4: GitHub Actions via OIDC]
E --> E1[AssumeRole via GitHub OIDC]
E --> E2[No Long-Lived Secrets]

%% =========================
%% Phase 5: Infrastructure Provisioning
%% =========================
E --> F[Phase 5: Terraform + Docker]
F --> F1[Deploy Lambda Hello World API]
F --> F2[Optional ECS / Container Support]

%% =========================
%% Phase 6: Runtime API
%% =========================
F --> G[Deployed API Endpoint]
G --> G1["Hello World Response"]

%% =========================
%% Phase 7: Auto Teardown
%% =========================
C --> H[Phase 7: Auto-Teardown System]
H --> H1[TTL Timer / Scheduler]
H --> H2[Destroy Workflow Trigger]
H --> H3[Cleanup AWS Resources]

%% =========================
%% Feedback Loop
%% =========================
G --> I[Frontend Polling / Status Updates]
D --> I
I --> A2
```

## Phase 1 — GitHub Pages Frontend Deployment

### Tasks

* Deploy frontend to GitHub Pages
* Configure public access
* Frontend to display button and status console

### Checkpoint ✅

* Website loads and renders correctly

### Regression Tests

* Verify static assets load
* Button visible and interactive
* Demo console displays placeholder state

---

## Phase 2 — API Gateway + Lambda

### Tasks

* Create HTTP API
* Create Lambda orchestration function
* Connect API Gateway → Lambda
* Validate JWT / OIDC auth

### Checkpoint ✅

* Endpoint returns "healthy" only with authorized requests

### Regression Tests

* API returns 200 for valid JWT
* 401/403 for unauthorized calls
* Lambda logs visible

---

## Phase 3 — DynamoDB State Table

### Tasks

* Create state table for active deployments
* Lambda integration to read/write

### Checkpoint ✅

* Lambda reads/writes state successfully

### Regression Tests

* State updates accurately
* Prevents duplicate deployments

---

## Phase 4 — GitHub OIDC → AWS Integration

### Tasks

* Configure GitHub Actions workflow with OIDC
* Grant temporary AWS role to workflow
* Test secure authentication

### Checkpoint ✅

* Actions authenticate to AWS without secrets

### Regression Tests

* Role assumptions verified
* Deployment triggers succeed
* Secrets not exposed in logs

---

## Phase 5 — GitHub Actions + Terraform Deployment

### Tasks

* Define Terraform modules for Hello World API (Lambda-based)
* Build Docker image if needed
* Trigger via Lambda + OIDC

### Checkpoint ✅

* API endpoint deployed
* Lambda function responds with "Hello World"

### Regression Tests

* Endpoint reachable
* State updated in DynamoDB
* No duplicate infra created

---

## Phase 6 — Auto-Teardown

### Tasks

* Implement TTL logic via Lambda or GitHub Actions destroy workflow
* Remove infra after timeout

### Checkpoint ✅

* Active deployment automatically destroyed after TTL

### Regression Tests

* Confirm teardown execution
* Validate no orphaned resources

---

## Phase 7 — Frontend Integration

### Tasks

* Button triggers Lambda securely
* Display state console (RUNNING / STOPPING / STOPPED)

### Checkpoint ✅

* UI reflects backend state transitions

### Regression Tests

* Correct response from backend
* Only authorized users can trigger actions
* Error handling displayed on frontend

---

# 💡 Key Engineering Concepts Demonstrated

* Event-driven architecture
* Serverless CI/CD with GitHub OIDC
* Infrastructure as Code (Terraform)
* Secure API design with JWT/OIDC
* Distributed system validation
* Cost-aware cloud engineering

---

# ✅ Summary

This GitHub Pages + AWS OIDC approach delivers:

* Publicly demoable frontend
* Production-grade backend orchestration
* Secure authentication with no secrets in repo
* Minimal cost footprint (~$5–10/month)
* Clear system observability and regression checkpoints
