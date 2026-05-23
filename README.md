# Helixar Video Analysis - Drag & Drop Version (v0.0.1)

This is the drag and drop version of the Helixar Video Analysis frontend application. Instead of accepting video URLs, this version allows users to upload video files directly through a drag and drop interface.

## Key Differences from Fe-manual

### Frontend Changes

1. **New FileDropZone Component**: Replaces the InputBar component with a drag and drop interface
   - Supports drag and drop functionality
   - File validation (video types, size limits)
   - Visual feedback for drag states
   - File preview before upload

2. **Updated Video Types**: 
   - Added 'upload' as a new VideoPlatform
   - Modified VideoInput interface to support both URL and File inputs

3. **Enhanced API Client**: 
   - Added `uploadVideoFile()` method for file uploads
   - Proper FormData handling for multipart uploads

4. **Updated Video Store**: 
   - Handles both URL and file upload workflows
   - Proper error handling for file uploads

### Backend Changes

1. **New Upload Endpoint**: `/api/videos/upload-file`
   - Accepts multipart/form-data with video files
   - File validation and size limits (500MB max)
   - Direct S3 upload integration

2. **Enhanced S3Service**: 
   - Added `uploadFile()` and `deleteFile()` methods
   - Generic file upload capabilities

3. **Updated VideoProcessor**: 
   - Added `isFileUpload` parameter support
   - Handles S3-based video processing

## Supported Features

- **File Types**: MP4, WebM, MOV, AVI, WMV, FLV, MKV
- **File Size**: Up to 500MB
- **Upload Methods**: 
  - Drag and drop
  - Click to browse and select
- **Real-time Progress**: WebSocket updates during processing
- **Error Handling**: Comprehensive error messages and cleanup

## Installation & Setup

1. Install dependencies:
   ```bash
   cd Fe-drag
   npm install
   ```

2. Set up environment variables (copy from Fe-manual):
   ```bash
   cp ../Fe-manual/.env.local .env.local
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Backend Integration

The backend has been updated with the following new dependencies:
- `multer`: For handling multipart/form-data uploads
- `@types/multer`: TypeScript definitions

Make sure the backend is running with the updated code that includes the `/api/videos/upload-file` endpoint.

## Environment Variables

Same as Fe-manual, ensure these are set:
- `NEXT_PUBLIC_API_URL`: Backend API URL
- Authentication-related variables (Cognito, etc.)

## Architecture

```
User uploads file → FileDropZone → API Client → Backend /upload-file → S3 → Video Processing Pipeline
```

The flow is similar to URL-based processing but with an additional S3 upload step at the beginning.

## Development Notes

- This is version 0.0.1 - consider it a proof of concept
- File uploads are stored in S3 under `users/{userId}/uploads/`
- Processing follows the same pipeline as URL-based videos
- WebSocket updates work the same way for both upload types

