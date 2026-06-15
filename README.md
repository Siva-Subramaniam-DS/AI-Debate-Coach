<div align="center">

# 🎙️ AI Debate Coach

**Master rhetoric, analyze fallacies, and practice live debate strategies using an interactive Dual-Engine AI system.**

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Gemini](https://img.shields.io/badge/Gemini%203.5%20Flash-Powered-4A90E2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## 🌟 Overview

**AI Debate Coach** is an educational and logical sparring platform designed to help debaters, students, and public speakers sharpen their critical thinking and argument structuring. Powered by **Gemini 3.5 Flash**, the system utilizes a **Dual-Engine API structure** to simultaneously act as your opponent (pushing you with counterarguments) and your coach (analyzing your rhetoric, highlighting logical fallacies, and guiding your improvement).

---

## 🚀 Key Features

*   **📋 Motion Playbook Generator**: Enter any topic, motion, resolution, or policy argument. The app generates the strongest claims, suggested empirical/logical evidence types, actionable talking points, and strategic weaknesses for **both** the Pro and Con sides.
*   **⚔️ Real-Time Sparring Chamber**: Practice debating against an AI opponent with customizable personalities:
    *   **🧐 Socratic Inquirer**: Exposes logical gaps and definitions through sharp, philosophical questioning.
    *   **📊 Data-Driven Logician**: Demands empirical proofs, stats, and historical precedents to dismantle emotional arguments.
    *   **🔥 Aggressive Refuter**: Direct, bold, and intense. Flips premises and challenges structural errors head-on.
    *   **🤝 Empathetic Persuader**: Warm and humane. Finds common ground but highlights why your methods might lead to poor outcomes.
*   **🧠 Real-Time Rhetoric & Fallacy Audits**: Every time you speak, the AI Debate Coach evaluates your argument in the background:
    *   **Fallacy Spotter**: Points out exact snippets containing fallacies (e.g., *Straw Man, Appeal to Emotion, Slippery Slope, False Cause*).
    *   **Style & Strength Ratings**: Get 1-10 grades on your clarity and logical robustness.
    *   **Improved Model Responses**: Review a revised version of your argument to see how you could have formulated it for maximum impact.
*   **📖 Rhetoric & Logic Field Guide**: A built-in repository explaining common logical fallacies with clean examples.

---

## 🛠️ Tech Stack

*   **Frontend**: React 19, TypeScript, Tailwind CSS (v4), Motion (for smooth micro-animations), Lucide React (icons)
*   **Backend**: Node.js, Express, TSX (TypeScript Execute)
*   **AI Integration**: Google Gen AI SDK (`@google/genai`) using `gemini-3.5-flash` with structured JSON output schemas

---

## 🏃‍♂️ Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   A Google AI Studio API Key (Get one from [Google AI Studio](https://aistudio.google.com/))

### Installation & Local Setup

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/your-username/ai-debate-coach.git
    cd ai-debate-coach
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file in the root directory and add your API key:
    ```env
    GEMINI_API_KEY=your_gemini_api_key_here
    PORT=3000
    ```
    *(Alternatively, copy `.env.example` to `.env` and fill it in)*

4.  **Start the Development Server**:
    ```bash
    npm run dev
    ```
    Open your browser and navigate to **`http://localhost:3000`**.

---

## 🏗️ Project Structure

```text
ai-debate-coach/
├── src/
│   ├── components/
│   │   ├── DebateSparring.tsx    # Interactive debate chat & feedback UI
│   │   ├── FallacyGuide.tsx      # Logic & rhetoric study guide
│   │   └── TopicAnalysis.tsx     # Pro/Con playbook and strategic cards
│   ├── App.tsx                   # Main layout and tab controller
│   ├── types.ts                  # Shared TypeScript interfaces
│   ├── index.css                 # Global styles & Tailwind config
│   └── main.tsx                  # React entry point
├── server.ts                     # Express server & Gemini API handlers
├── vite.config.ts                # Vite configurations & plugins
├── tsconfig.json                 # TypeScript rules
├── .env.example                  # Reference environment variables config
└── README.md                     # Documentation
```

---

## 🐳 Build & Production Run

If you want to build the static bundle and run Express in production mode:

1.  **Build the Client & Server**:
    ```bash
    npm run build
    ```
2.  **Start the Production Server**:
    ```bash
    npm run start
    ```

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
