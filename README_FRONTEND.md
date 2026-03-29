# Document Processing Frontend

A modern Next.js frontend for the Document Processing application. Upload documents, track processing progress, review extracted data, and export results.

## Features

✅ **Upload Screen** - Drag-and-drop or click to upload documents (PDF, DOCX, XLSX, CSV, JSON, TXT)  
✅ **Jobs Dashboard** - View all uploaded documents and their processing status  
✅ **Progress Tracking** - Real-time progress updates with status messages  
✅ **Detail/Review Screen** - View extracted data (title, category, summary, keywords)  
✅ **Edit Workflow** - Update extracted data before finalizing  
✅ **Finalize & Export** - Lock document and export as JSON or CSV  

## Tech Stack

- **Framework**: Next.js 16 with TypeScript
- **Styling**: Tailwind CSS 4
- **API Client**: Native Fetch API
- **State Management**: React Hooks
- **Real-time Updates**: Server-Sent Events (SSE)

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure API endpoint in `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. Start development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx           # Root layout with navigation
│   ├── page.tsx             # Dashboard (list documents)
│   ├── upload/
│   │   └── page.tsx         # Upload new document
│   └── jobs/
│       └── [id]/
│           └── page.tsx     # Job detail, progress, results
├── components/
│   ├── Navigation.tsx       # Top navigation bar
│   ├── UploadForm.tsx       # File upload form
│   ├── JobCard.tsx          # Document card in dashboard
│   ├── ProgressTracker.tsx  # Real-time progress display
│   ├── DocumentDetail.tsx   # Result display
│   ├── EditForm.tsx         # Edit extracted data
│   └── ExportButton.tsx     # Export to JSON/CSV
├── lib/
│   ├── api.ts              # Backend API client functions
│   └── types.ts            # TypeScript interfaces
└── .env.local              # Environment variables
```

## API Client Functions

All API calls are centralized in `lib/api.ts`:

```typescript
// Upload a document
uploadDocument(file: File) => UploadResponse

// Get all documents
getAllDocuments() => Document[]

// Get document details
getDocument(documentId: number) => Document

// Get extraction result
getResult(documentId: number) => Result

// Update extraction result
updateResult(documentId: number, data: Partial<Result>) => Result

// Finalize (lock) document
finalizeResult(documentId: number) => Result

// Track job progress (SSE)
getJobProgress(jobId: number, onProgress: callback)

// Export result
exportResultJSON(documentId: number) => Blob
exportResultCSV(documentId: number) => Blob
```

## Pages

### Dashboard (`/`)
- Displays all uploaded documents
- Shows document status and creation date
- Click to view details and results

### Upload (`/upload`)
- File input with drag-drop support
- Displays selected filename
- Handles upload and redirects to job detail

### Job Detail (`/jobs/[id]`)
- **Processing**: Shows real-time progress tracker
- **Completed**: Displays extracted data (title, category, keywords, summary)
- **Editing**: Form to modify extracted data
- **Actions**: Edit, Finalize, Export (JSON/CSV)
- **Failed**: Retry button for failed jobs

## Components

### UploadForm
- Accepts PDF, DOCX, XLSX, CSV, JSON, TXT files
- Shows selected filename
- Displays error messages
- Calls `onSuccess` callback with document and job IDs

### ProgressTracker
- Real-time SSE updates from backend
- Shows progress percentage and status message
- Auto-completes when job finishes
- Calls `onComplete` callback

### DocumentDetail
- Shows title, category, summary, keywords
- Edit button (if not finalized)
- Finalize button (if not finalized)
- Export buttons (if finalized)

### EditForm
- Text inputs for title and keywords
- Select dropdown for category
- Textarea for summary
- Save, Cancel, and Finalize buttons

### ExportButton
- Exports result to JSON or CSV format
- Shows loading state
- Auto-downloads file

## Building for Production

```bash
npm run build
npm start
```

## Environment Variables

Create `.env.local` in the root directory:

```env
# Backend API URL (adjust if running on different host/port)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Troubleshooting

**Issue**: Upload fails with "API not reachable"
- Solution: Verify backend is running at `http://localhost:8000`
- Update `NEXT_PUBLIC_API_URL` in `.env.local` if needed

**Issue**: Progress not updating
- Solution: Backend may not have JobID, frontend SSE may timeout
- Check if backend is sending progress updates correctly

**Issue**: Export button doesn't work
- Solution: Document must be finalized first
- Check if result is properly saved in database

## Performance Tips

- Images and static assets are in `/public`
- CSS is automatically optimized by Tailwind
- API calls use native Fetch (no extra dependencies)
- Components use React.lazy for code splitting (if needed)

## Future Enhancements

- [ ] Bulk upload support
- [ ] Search and filter documents
- [ ] Download history
- [ ] User authentication
- [ ] Document annotations
- [ ] Advanced keyboard shortcuts
