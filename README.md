# InnoVyne - Interactive Data Table with AI Assistant

A modern web application for uploading, viewing, editing, and analyzing data files (CSV/JSON) with integrated AI assistance.

## Features

- **File Upload**: Support for CSV and JSON file formats
- **Interactive Table**: 
  - Filter data by column
  - Edit cells inline
  - Add new rows
  - Delete rows
- **AI Assistant**:
  - Data summarization with key statistics and insights
  - Q&A about your data
  - Pre-defined helpful prompts
  - Custom prompt support
- **Data Export**: Download updated data and AI summaries in CSV or JSON format

## Project Structure

```
InnoVyne/
├── backend/          # Node.js Express API server
│   ├── src/
│   │   ├── index.ts      # Express server setup
│   │   └── aiService.ts   # OpenAI integration
│   └── package.json
├── frontend/         # React TypeScript application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API service layer
│   │   └── App.tsx        # Main application
│   └── package.json
└── package.json      # Root workspace configuration
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenAI API key (for backend AI features)

## Installation

1. Clone the repository and navigate to the project directory:
```bash
cd InnoVyne
```

2. Install all dependencies:
```bash
npm run install:all
```

3. Set up backend environment variables:
```bash
cd backend
cp env.example .env
```

4. Edit `backend/.env` and add your OpenAI API key:
```
PORT=3001
OPENAI_API_KEY=your_openai_api_key_here
```

## Running the Application

### Development Mode

From the root directory, run:
```bash
npm run dev
```

This will start both the backend (port 3001) and frontend (port 3000) servers concurrently.

## Usage

1. **Upload Data**: 
   - Click "Select File" or drag and drop a CSV or JSON file
   - The data will be displayed in an interactive table

2. **Filter Data**:
   - Use the filter inputs in the table header to filter by any column

3. **Edit Data**:
   - Click on any cell to edit it
   - Press Enter to save or Escape to cancel
   - Use "Add New Row" to insert a new row
   - Click the × button to delete a row

4. **AI Assistant**:
   - Uses the backend OpenAI integration (prompts are sanitized)
   - Click "Generate Summary" to get data insights
   - Use predefined prompts or ask your own questions

5. **Download Data**:
   - Click "Download as CSV" to export the current data
   - Click "Download as JSON" to export data with AI summary included


## Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Backend**: Node.js, Express, TypeScript
- **AI Integration**: OpenAI GPT-5.1 nano (via backend)
- **Styling**: CSS3 with modern design patterns