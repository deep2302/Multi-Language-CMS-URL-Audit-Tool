# 🚀 Multi-Language CMS URL Audit Tool

An automated system to generate and validate large volumes of CMS-based routes using WordPress REST APIs.  
Built to eliminate manual URL testing by dynamically fetching content, constructing routes, and auditing their health in bulk.

The tool is reusable and configurable, making it suitable for any CMS-driven platform with dynamic routing rules.

---

## 🎯 Project Motivation

Large content-driven websites continuously generate thousands of pages across multiple languages and categories.  
Manually verifying these routes is time-consuming, repetitive, and not scalable.

This project was built to:

- Automatically fetch content from CMS APIs  
- Dynamically generate all possible content URLs  
- Validate each route in bulk against application servers  
- Completely remove the need for manual link testing  

---

## ⚙️ Features

### 🔹 URL Generation Engine
- Fetches content from WordPress REST APIs  
- Handles pagination automatically  
- Builds URLs using language and category-based routing rules  

### 🔹 URL Validation Engine
- Sends bulk HTTP requests to application server  
- Detects and classifies:
  - Broken routes  
  - Authorization issues  
  - Server failures  
  - Timeouts and unreachable endpoints  

### 🔹 Reporting
- Generates structured CSV and JSON reports  
- Human-readable error explanations  

---

## 🧠 System Workflow

CMS API → URL Generator → CSV Output
↓
URL Validator
↓
Health Reports (CSV/JSON)


---

## 🛠 Tech Stack

- Node.js  
- Axios  
- csv-writer  
- csv-parser  

---


---

## 🚀 Getting Started

### Install dependencies

```bash
npm install

Generate URLs
node generator/generateUrls.js

Validate URLs
node validator/checkUrls.js

