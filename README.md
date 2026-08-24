# 🛒 Voice Command Shopping Assistant

A voice-activated smart shopping list manager with real-time NLP intent parsing, intelligent product recommendations, seasonal produce detection, substitute suggestions, and voice-guided product search.

---

## 🌟 Key Features

### 1. 🎙️ Voice Input & NLP
- **Natural Voice Recognition**: Native Web Speech API integration with real-time interim transcription.
- **Two-Tier Hybrid NLP**:
  - **Tier 1 (Instant Local Regex)**: Zero-latency offline pattern matching for simple & compound shopping commands.
  - **Tier 2 (Google Gemini 2.0 Flash AI)**: Complex conversational parsing, recipe ingredient expansion, and dietary substitutions.
- **Multilingual Support**: Switch seamlessly between **English (US)**, **Hindi (IN)**, **Spanish (ES)**, **French (FR)**, and **German (DE)**.
- **Voice Confirmation (TTS)**: Spoken audio confirmation acknowledging items added, checked, or removed.

### 2. 💡 Smart Suggestions Engine
- **🌿 Seasonal Produce**: Recommends in-season fruits and vegetables based on the current calendar month (e.g. *Strawberries in May*, *Watermelon in August*).
- **🔄 Dietary & Product Substitutes**: Contextual alternatives for items in the cart (e.g., *Almond Milk* or *Oat Milk* when *Whole Milk* is present).
- **🛒 Frequently Bought Items**: Remembers past purchases and surfaces repeat essentials with a 1-tap `+ Add` button.

### 3. 📋 Smart List Management
- **Auto-Categorization**: Automatically sorts items into 10 aisles (*Produce*, *Dairy*, *Bakery*, *Meat & Seafood*, *Frozen*, *Pantry*, *Beverages*, *Snacks*, *Household*, *Personal Care*).
- **Quantity Steppers**: Quantity and unit tracking (e.g. *"2 bottles of water"*, *"1 dozen eggs"*).
- **Category Filter Tabs**: Quick filtering by aisle with real-time item count badges.
- **Zero-DB Browser Persistence**: Instant load and offline reliability using encrypted browser `localStorage`.

### 4. 🔍 Voice-Activated Product Search & Filtering
- **Voice Search**: *"Find organic apples under $5"*, *"Search for milk"*.
- **Price Range Filtering**: Live price chips and category selectors.
- **Catalog Search**: 189+ curated grocery products with realistic pricing and units.

---

## 🧠 Brief Approach Write-Up (200 Words Max)

> The Voice Command Shopping Assistant is designed around a **resilient hybrid architecture** balancing zero latency, zero hosting cost, and advanced AI capability.
>
> Voice input is captured natively using the browser **Web Speech API** for zero-friction client processing. A **two-tier NLP pipeline** parses intent: a high-speed Regex engine instantly executes common multi-item commands (e.g., *"add 2 milk, 6 eggs, and bread"*), while **Google Gemini 2.0 Flash** parses complex conversational intents, dietary substitutions, and recipe expansions into structured JSON.
>
> To ensure supermarket aisle reliability, the state layer uses **browser localStorage**, eliminating cold-start database latency and ensuring 100% offline access. The smart suggestion engine dynamically cross-references a curated 189-item grocery catalog using fuzzy matching (`thefuzz`) to recommend in-season produce, dietary substitutes, and frequently purchased essentials.
>
> The user interface is built with **React, Vite, and Tailwind CSS**, featuring animated microphone feedback, 1-tap suggestion carousels, aisle filter tabs, and full fallback text/chip controls. Spoken confirmations via the **Speech Synthesis API** deliver a hands-free shopping experience.

---

## 🏗️ Architecture Diagram

```
+--------------------------------------------------------------------------------+
|                                CLIENT (React PWA)                              |
|                                                                                |
|  [🎤 Voice Input] ---> [Web Speech API] ---> [Transcript Text]                 |
|                                                     |                          |
|         +-------------------------------------------+                          |
|         |                                           |                          |
|  (Standard Commands)                         (Complex / Recipe)                |
|         v                                           v                          |
|  [Tier 1: Regex Parser]                 [Tier 2: Gemini Flash AI]              |
|         |                                           |                          |
|         +---------------------+---------------------+                          |
|                               v                                                |
|                   [Structured JSON Intent]                                     |
|                               |                                                |
|         +---------------------+---------------------+                          |
|         v                                           v                          |
|  [Catalog Matching & Filters]               [Smart Suggestions Engine]         |
|  (Fuzzy Search / Auto-Categories)           (Seasonal / Substitutes / History) |
|         |                                           |                          |
|         v                                           v                          |
|  [localStorage State Store] <-----------------------+                          |
|         |                                                                      |
|         +---> [Dynamic Grouped List UI]                                        |
|         +---> [🔊 Speech Synthesis Voice Confirmation]                         |
+--------------------------------------------------------------------------------+
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend Setup (FastAPI)
```bash
cd backend
pip install -r requirements.txt

# Optional: Add your free Gemini API key to .env for Tier 2 AI
echo "GEMINI_API_KEY=your_key_here" > .env

# Run FastAPI Server
python main.py
```
*Backend runs at: `http://localhost:8000` (Swagger docs: `http://localhost:8000/docs`)*

### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install

# Run Development Server
npm run dev
```
*Frontend runs at: `http://localhost:5173`*

---

## 🗣️ Voice Command Reference

| Intent | Sample Voice Commands | Action |
| :--- | :--- | :--- |
| **Add Single Item** | *"Add whole milk"*, *"Buy apples"*, *"I need bread"* | Adds item to category |
| **Add Multi / Quantities** | *"Add 2 bottles of water, 6 eggs, and bread"* | Parses quantities, units & categories |
| **Check / Mark Done** | *"Check milk"*, *"Mark eggs done"*, *"Got the bread"* | Toggles completion |
| **Remove Item** | *"Remove apples"*, *"Delete water from list"* | Removes item |
| **Voice Search** | *"Find organic apples under $5"*, *"Search for milk"* | Opens filtered search drawer |
| **Clear Cart** | *"Clear list"*, *"Empty the cart"*, *"Reset everything"* | Clears list with confirmation |

---

## 📦 Tech Stack Summary

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend API**: Python 3.11, FastAPI, Uvicorn, TheFuzz, Google GenAI SDK
- **Speech Engine**: Web Speech API (`SpeechRecognition` & `SpeechSynthesis`)
- **NLP**: Hybrid Regex + Google Gemini 2.0 Flash
- **Deployment**: Vercel (Frontend) + Render / Railway (Backend)
