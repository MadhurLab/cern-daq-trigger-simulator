# CERN DAQ Level-1 Trigger Simulator

> A high-performance C++17 simulation of a CERN-inspired Level-1 Data Acquisition (DAQ) Trigger system featuring multithreading, lock-free synchronization, HTTP telemetry, and a real-time React dashboard.

---

## 📌 Overview

The CERN DAQ Level-1 Trigger Simulator demonstrates how high-throughput event processing systems work by simulating detector events and processing them concurrently across multiple worker threads.

The project focuses on modern systems programming concepts including:

- Modern C++17
- Multithreading
- Lock-free Atomics
- Producer-Consumer Architecture
- HTTP APIs
- Real-time Dashboard
- Concurrent Programming

---

## 🏗️ System Architecture

The simulator is divided into three major components:

- **C++17 Backend Engine** – Processes particle events concurrently using multiple worker threads.
- **Embedded HTTP Server** – Exposes telemetry and configuration APIs.
- **React Dashboard** – Displays real-time statistics and allows runtime calibration.

![System Architecture](docs/architecture.png)

## ✨ Highlights

- High-throughput concurrent event processing
- Automatic CPU core discovery
- Lock-free atomic statistics
- Runtime calibration through HTTP
- Interactive React dashboard
- Thread-safe telemetry
- Modern C++17 implementation

## 🛠️ Tech Stack

### Backend
- Modern C++17
- Multithreading
- Lock-Free Atomics
- cpp-httplib

### Frontend
- React
- Vite
- Tailwind CSS

### Concepts
- Concurrent Programming
- Producer–Consumer Pipeline
- Runtime Configuration
- HTTP REST APIs

---

## 🧠 How the Pipeline Works (ELI5)

Imagine this application as a high-performance **baking kitchen** tasked with baking **5 million cookies** as fast as humanly possible. 

1. **Counting the Helpers (CPU Topology Discovery):** Before mixing any dough, the program automatically inspects the kitchen's processor to count exactly how many helper-bakers (CPU threads) are available. It divides the incoming workflow evenly so no single worker is left sitting idle.
2. **Magical Clicker Buttons (Lock-Free Atomics):** Every time a cookie is baked, the master scoreboard needs an update. Instead of forcing workers to wait in a single-file line to use one marker (standard thread mutex locking), every baker is given a rapid clicker button. They can all mash their buttons at the exact same millisecond without blocking one another. This allows the system to evaluate massive streams with absolute synchronization stability.
3. **The Remote Control (Live Calibration UI):** While the kitchen is running at full velocity in the background, a web-based dashboard sits in the living room. If an operator updates the baking rules (e.g., raising the filtering thresholds), a message flies into the kitchen, mutating the processing logic **live at runtime** without needing to pause or reboot the system.

---

## ⚙️ Technical Components

* **High-Velocity Data Streamer:** Generates an infinite real-time synthetic feed of `ParticleEvent` structures containing multi-layered silicon tracker hits, spatial positioning angles ($\eta, \phi$), and raw transverse momentum ($p_T$) telemetry metrics.
* **Thread-Safe Pipeline Queue:** Implements an optimized condition-variable data queue to safely move incoming network events from generation rings into worker spaces.
* **Embedded Telemetry Node (`cpp-httplib`):** Hosts a background micro-HTTP orchestration layer on port `8085` to interface with standard REST tracking APIs and intercept live frontend mutation payloads safely.

---

## 📁 Project Structure

```text
cern-daq-trigger-simulator/

├── src/
├── include/
├── dashboard/
├── docs/
├── assets/
├── benchmarks/
├── tests/
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- C++17 compatible compiler (GCC/MinGW)
- Node.js (v18+ recommended)
- npm

### Backend

```bash
g++ -std=c++17 -O3 src/trigger.cpp -I include -D_WIN32_WINNT=0x0A00 -o cern_trigger_core.exe -lws2_32

./cern_trigger_core.exe
```

### Frontend

```bash
cd dashboard
npm install
npm run dev
```

Open:

```
http://localhost:5173
```

---

## 📈 Performance

Coming Soon

---

## 📸 Screenshots

### Dashboard

The React dashboard displays real-time telemetry, event processing statistics, and runtime controls.

![Dashboard](assets/dashboard.png)

---

### Backend Engine

The C++ backend initializes the worker pool, processes simulated detector events, and exposes telemetry through an embedded HTTP server.

![Backend Terminal](assets/backend-terminal.png)

---

## 🛣️ Future Improvements

- CMake build system
- Docker support
- GitHub Actions
- Performance benchmarks
- Unit tests

---

## 📄 License

License to be added. 