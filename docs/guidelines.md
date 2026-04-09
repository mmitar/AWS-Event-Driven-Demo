# GitHub Pages + OIDC AWS Project — Learning & Implementation Guide

This document is a **step-by-step engineering learning guide** for building the event-driven infrastructure project using:

* GitHub Pages (frontend)
* API Gateway + Lambda (backend orchestration)
* DynamoDB (state + idempotency)
* GitHub OIDC → AWS (secure authentication without secrets)
* Terraform + GitHub Actions (CI/CD infrastructure)

## 🧭 System Philosophy

This project is designed to teach:

* Real-world serverless architecture
* Secure CI/CD without secrets (OIDC federation)
* Event-driven infrastructure provisioning
* Cost-aware AWS design
* Distributed system state management


## 🧱 Phase 1 — GitHub Pages Frontend

🎯 Deploy a static UI that acts as the **control plane interface** for the system.

### Context 

| 🧰 Technologies | 📚 Knowledge Areas | 📖 Supporting Concepts |
| --- | --- | --- |
| * GitHub Pages<br>* HTML / React / Vite (optional)<br>* Fetch API | * Static hosting fundamentals<br>* CDN behavior<br>* Browser → API communication | * REST API basics<br>* CORS (critical for API Gateway integration)

### Steps

1. Create GitHub repository
2. Build simple UI:

   * “Deploy Service” button
   * “Destroy Service” button
   * Status console panel
3. Enable GitHub Pages
4. Deploy frontend
5. Confirm public URL access

### Considerations

| ⚠️ Watch Out For | 🧪 Validation Tests | 🎥 Suggested Learning | 🚀 Future Expansion
| --- | --- | --- | --- |
| * CORS blocking API requests<br>* Hardcoding API endpoints incorrectly<br>* Browser caching old builds | * Page loads via GitHub Pages URL<br>* Buttons render correctly<br>* Console logs button events | * GitHub Pages setup tutorial (search: "GitHub Pages Vite deploy") |  * Replace static UI with React dashboard<br>* Add WebSocket real-time updates<br>* Add login gating |

## ⚡ Phase 2 — API Gateway + Lambda Orchestrator

🎯 Create a secure backend entry point for all system actions.

### Context

| 🧰 Technologies  | 📚 Knowledge Areas  | 📖 Supporting Concepts  |
| ---- | --- | --- |
| * AWS API Gateway<br>* AWS Lambda<br>* IAM Roles | * Serverless functions<br>* HTTP APIs vs REST APIs<br>* Event-driven architecture | * Request/response lifecycle<br>* CORS preflight handling |

### Steps

1. Create Lambda function (Node.js or Python)
2. Return `{"status":"ok"}`
3. Create HTTP API in API Gateway
4. Connect route → Lambda
5. Enable CORS
6. Test via browser/Postman

### Considerations

| ⚠️ Watch Out For   | 🧪 Validation Tests   | 🎥 Suggested Learning  | 🚀 Future Expansion   |
| ---- | --- | ---- | --- |
| * Missing Lambda permissions<br>* CORS misconfigurations<br>* API timeout limits | * 200 OK response<br>* CloudWatch logs appear<br>* Browser CORS success | * AWS Lambda + API Gateway intro | * Request validation schema<br>* JWT auth layer<br>* Throttling rules |

## 🧠 Phase 3 — DynamoDB State + Idempotency Layer

🎯 Maintain system state to ensure only one active deployment exists.

### Context

| 🧰 Technologies  | 📚 Knowledge Areas  | 📖 Supporting Concepts   |
| ---- | --- | ---- |
| * AWS DynamoDB<br>* AWS Lambda | * NoSQL design<br>* State machines<br>* Idempotency | * Distributed locks<br>* Event consistency |

### Steps

1. Create DynamoDB table

   * PK: `service`
   * Attributes: `status`, `timestamp`
2. Check state before deployment
3. Reject if already RUNNING
4. Implement transitions:

   `STARTING → RUNNING → STOPPING → STOPPED`

### Considerations

| ⚠️ Watch Out For  | 🧪 Validation Tests  | 🚀 Future Expansion   |
| --- | ---- | --- |
| * Race conditions<br>* Eventually consistent reads<br>* Missing condition expressions | * Concurrent requests blocked<br>* Correct state transitions | * TTL auto cleanup<br>* Multi-service support |

## 🔐 Phase 4 — GitHub OIDC → AWS Secure Authentication

🎯 Eliminate AWS secrets using federated identity authentication.

| 🧰 Technologies   | 📚 Knowledge Areas   | 📖 Supporting Concepts   |
| --- | ---- | ---- |
| * GitHub Actions<br>* AWS IAM OIDC<br>* IAM Roles | * Identity federation<br>* Temporary credentials<br>* IAM trust policies | * Zero-trust architecture<br>* Least privilege |

### Steps

1. Create AWS OIDC provider for GitHub
2. Create IAM role for GitHub Actions
3. Configure trust policy (repo + branch scoped)
4. Update GitHub Actions workflow
5. Remove static AWS keys

| ⚠️ Watch Out For   | 🧪 Validation Tests   | 🎥 Suggested Learning  | 🚀 Future Expansion   |
| ---- | --- | ---- | --- |
| * Bad trust policy JSON<br>* Over-permissive IAM roles<br>* Missing audience (`sts.amazonaws.com`) | * GitHub Actions assumes role<br>* No secrets in repo | * GitHub OIDC AWS tutorial | * Multi-account deployment<br>* Dev/prod separation |

## 🚀 Phase 5 — Terraform + Infrastructure Deployment

🎯 Deploy a fully automated Hello World API using Infrastructure as Code.

### Context

| 🧰 Technologies   | 📚 Knowledge Areas  | 📖 Supporting Concepts   |
| --- | --- | ---- |
| * Terraform<br>* AWS Lambda<br>* API Gateway<br>* S3 + DynamoDB (state) | * Infrastructure as Code<br>* Module design<br>* Remote state | * Idempotent deployments<br>* Resource lifecycle |

### Steps

1. Configure Terraform backend (S3 + DynamoDB lock)
2. Create Lambda module
3. Create API Gateway module
4. Deploy Hello World API
5. Trigger via GitHub Actions

### Considerations

| ⚠️ Watch Out For   | 🧪 Validation Tests   | 🚀 Future Expansion   |
| ---- | --- | --- |
| * State file conflicts<br>* Duplicate resources<br>* IAM permission gaps | * “Hello World” endpoint works<br>* Terraform apply is idempotent | * ECS support<br>* Blue/green deployments |

## 🔁 Phase 6 — Auto-Teardown System

🎯 Automatically destroy infrastructure after TTL expires.

### Context

| 🧰 Technologies  | 📚 Knowledge Areas   | 📖 Supporting Concepts   |
| ---- | ---- | ---- |
| * Lambda scheduler OR GitHub Actions<br>* DynamoDB TTL | * Lifecycle automation<br>* Cost control systems | * Ephemeral infrastructure<br>* Event-driven cleanup |

### Steps

1. Add timestamp to DynamoDB record
2. Configure TTL (10–15 min)
3. Trigger destroy workflow
4. Tear down all AWS resources

### Considerations

| ⚠️ Watch Out For  | 🧪 Validation Tests   | 🚀 Future Expansion   |
| --- | --- | --- |
| * Orphaned resources<br>* Partial deletion failures | * Infra disappears after TTL<br>* No leftover billing resources | * User-defined TTL slider<br>* Auto-refresh deployments |

## 🌐 Phase 7 — Frontend Integration Layer

🎯 Connect UI directly to backend system securely.

### Context

| 🧰 Technologies  | 📚 Knowledge Areas  | 📖 Supporting Concepts  |
| ---- | --- | --- |
| * Fetch API<br>* JWT (optional Cognito)<br>* API Gateway | * Auth flows<br>* Async UI state management | * Token-based auth<br>* Client-server synchronization |

### Steps

1. Connect UI buttons → API Gateway
2. Add loading states
3. Display deployment status
4. Poll backend for updates

### Considerations

| ⚠️ Watch Out For  | 🧪 Validation Tests   | 🚀 Future Expansion   |
| --- | --- | --- |
| * Excessive polling (cost)<br>* CORS issues | * UI reflects backend state<br>* Unauthorized users blocked | * WebSockets real-time updates<br>* Multi-user dashboards |

## 🧠 Final Outcome

You will have built:

* A secure event-driven AWS system
* A GitHub Pages control interface
* A fully serverless orchestration backend
* A zero-secret CI/CD pipeline using OIDC
* A cost-controlled infrastructure lifecycle engine

## 🏁 End Goal Vision

This project evolves into:

> A self-provisioning cloud control plane triggered from a browser UI with full lifecycle automation and zero-trust authentication.
