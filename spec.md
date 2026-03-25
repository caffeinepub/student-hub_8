# Student Hub

## Current State
New project — no existing application files.

## Requested Changes (Diff)

### Add
- User authentication: sign up (name, course, subjects), log in, log out
- User profile stored on backend (name, course, subjects list)
- Dashboard showing user profile summary, uploaded file count, recent community posts
- File upload system for PDFs and images with metadata (name, type, upload date)
- File management: view/preview and delete own files
- Community feed: create posts with text + optional file attachment
- Post interactions: likes (toggle), comments, author name, timestamp
- Bottom navigation bar: Home (Dashboard), Upload, Community, Profile
- Clean, calm blue/white color scheme, fully responsive/mobile-friendly

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- User profiles: store name, course, subjects; linked to principal
- Community posts: id, author principal, author name, text content, optional blob key, timestamp, likes set, comments list
- Post interactions: toggleLike, addComment
- File metadata registry: track uploaded file names, types, upload dates per user (actual blobs via blob-storage component)
- Authorization component for login/session management
- Blob-storage component for PDF/image file storage

### Frontend (React/TypeScript/Tailwind)
- Auth screens: Sign Up form (name, course, subjects), Login screen
- Bottom navigation bar (4 tabs)
- Dashboard page: profile card, file count badge, recent 3 posts preview
- Upload page: file picker (PDF/image), upload button, file list with name/type/date, preview + delete actions
- Community page: post composer (text + optional file attach), chronological feed with like/comment
- Profile page: display and edit profile info, logout button
