# Google AI Studio React App

This is a React application exported from Google AI Studio, powered by Vite and styled with Tailwind CSS (v3).

## Prerequisites

- Node.js (v18 or newer recommended)
- npm or yarn

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file in the root directory (you can use `.env.example` as a template) and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   This will start the local development server, typically at `http://localhost:3000`.

## Project Structure

- `src/`: Contains the React components and main application logic (`App.tsx`, `main.tsx`).
- `src/index.css`: The main CSS entry point, configured with Tailwind directives and custom theme variables.
- `tailwind.config.js` & `postcss.config.js`: Tailwind CSS v3 configuration files.
- `vite.config.js`: Configuration for the Vite build tool.

## View in AI Studio

You can view the original application in Google AI Studio here: [AI Studio App](https://ai.studio/apps/f91b495d-f644-49bc-8375-f78b12d887ce)
