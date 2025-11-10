# Kali Tools Dashboard

A professional, modern dashboard for managing and executing Kali Linux penetration testing tools.

## Features

- **Tool Management**: Add, list, and delete Kali Linux tools
- **Command Execution**: Run tools with multiple arguments
- **Real-time Output**: Display stdout and stderr in a terminal-style interface
- **Status Tracking**: Monitor command execution status (running, success, error)
- **Responsive Design**: Fully responsive UI built with Tailwind CSS
- **Smooth Animations**: GSAP-powered animations for modals, buttons, and transitions
- **Toast Notifications**: Real-time feedback for all operations
- **Dark Theme**: Professional cybersecurity-inspired dark theme

## API Endpoints

The dashboard expects the following REST API endpoints:

- `GET /api/tools/list` - List all available tools
- `POST /api/command/add` - Add a new tool
- `DELETE /api/command/delete/{id}` - Delete a tool by ID
- `POST /api/command` - Execute a command with arguments

## Configuration

Set the API base URL using the environment variable:

\`\`\`bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
\`\`\`

## Getting Started

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **GSAP** - Animations
- **shadcn/ui** - UI components
- **Lucide React** - Icons
