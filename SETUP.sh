#!/bin/bash

# Frontend Setup Guide
# Run this from the frontend directory

echo "📦 Installing dependencies..."
npm install

echo ""
echo "✅ Frontend setup complete!"
echo ""
echo "Next steps:"
echo "1. Make sure backend is running on http://localhost:8000"
echo "2. Verify .env.local has NEXT_PUBLIC_API_URL=http://localhost:8000"
echo "3. Run: npm run dev"
echo "4. Open: http://localhost:3000"
echo ""
echo "Features available:"
echo "✅ Upload documents (PDF, DOCX, XLSX, CSV, JSON, TXT)"
echo "✅ View all documents in dashboard"
echo "✅ Check real-time processing progress"
echo "✅ Review extracted data (title, category, keywords, summary)"
echo "✅ Edit extracted data before finalizing"
echo "✅ Export results as JSON or CSV"
