# MemoriesWeb - Project TODO

## Phase 1: Database Schema & Architecture
- [x] Design database schema with tables: users, themes, questions, recordings
- [x] Create Drizzle schema definitions
- [x] Set up database migrations

## Phase 2: Backend API Development
- [x] Create tRPC procedures for theme management (list, create, update, delete)
- [x] Create tRPC procedures for question management (list, create, update, delete)
- [x] Create tRPC procedures for recording metadata management
- [x] Implement S3 upload helper for audio files
- [x] Create API for retrieving user's recordings
- [x] Add admin-only procedures for theme/question management

## Phase 3: Frontend Design & UI
- [x] Design elegant color scheme and typography
- [x] Create global styles and theme configuration
- [x] Design layout structure (navigation, pages)
- [x] Create reusable UI components
- [x] Design landing/home page
- [x] Design user dashboard layout

## Phase 4: Audio Recording Functionality
- [x] Implement Web Audio API for recording
- [x] Create recording component with play/pause/stop controls
- [x] Implement audio file upload to S3
- [x] Add recording status tracking (recorded/not recorded)
- [x] Create audio visualization/waveform display
- [x] Implement error handling for recording failures

## Phase 5: Admin Panel
- [x] Create admin layout and navigation
- [x] Implement theme management interface (CRUD)
- [x] Implement question management interface (CRUD)
- [x] Add theme count configuration
- [x] Implement form validation
- [x] Add confirmation dialogs for destructive actions

## Phase 6: Authentication & User Dashboard
- [x] Integrate Manus OAuth authentication
- [x] Create user registration flow
- [x] Create login/logout functionality
- [x] Create user dashboard page
- [x] Implement audio file listing and playback
- [x] Add download functionality for recorded audio
- [x] Implement user profile management

## Phase 7: Testing & Optimization
- [x] Write vitest tests for backend procedures
- [x] Test audio recording and upload flow
- [x] Test admin panel functionality
- [x] Performance optimization
- [x] Accessibility audit
- [x] Cross-browser testing
- [x] Seed database with 8 themes and 32 questions

## Phase 8: Final Delivery
- [x] Code review and cleanup
- [x] Documentation
- [x] Create checkpoint
- [x] Prepare for deployment


## Phase 9: Localization & Admin Panel Redesign

### Localization (Russian)
- [x] Translate all UI text to Russian
- [x] Create i18n configuration
- [x] Update all pages and components with Russian text
- [x] Update admin panel with Russian labels

### Admin Panel Redesign
- [x] Create separate admin login page
- [x] Add admin authentication flow
- [x] Create admin dashboard with theme management
- [ ] Add audio recording playback for admin
- [ ] Implement recording list view with user info
- [ ] Add ability to filter recordings by user/theme

### Supabase Migration
- [ ] Set up Supabase project configuration
- [ ] Migrate database schema to PostgreSQL
- [ ] Configure Supabase Storage for audio files
- [ ] Set up Supabase Authentication
- [ ] Update backend to use Supabase client
- [ ] Update frontend to use Supabase client
- [ ] Migrate existing data to Supabase
- [ ] Test all functionality with Supabase

### Testing & Deployment
- [ ] Test user registration and login
- [ ] Test admin login and panel
- [ ] Test audio recording and upload
- [ ] Test audio playback for admin
- [ ] Performance testing
- [ ] Deploy to Supabase
