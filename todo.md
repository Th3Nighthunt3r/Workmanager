# WorkManager - Project TODO

## Phase 1: Setup & Design System
- [x] Design system and brutalist typography setup (index.css)
- [x] Database schema design (users, teams, tasks, channels, messages, pages, addons)
- [x] Schema migration and database initialization

## Phase 2: Backend API
- [x] Database query helpers (db.ts)
- [x] tRPC procedures for tasks, channels, messages, pages, users
- [x] Authentication and permission middleware (publicProcedure / protectedProcedure / adminProcedure)
- [x] LLM integration wired up (generateTask, generateBreakdown, summarizeThread)
- [x] task.delete and page.delete procedures added
- [x] notification.markAllRead procedure added
- [x] team.updateMemberRole procedure added
- [ ] File storage integration setup (S3)

## Phase 3: Core UI & Navigation
- [x] Brutalist main layout and navigation structure
- [x] Dashboard layout with sidebar
- [x] Main navigation (Tasks, Channels, Planner, Team, Addons, Search, Settings)
- [x] User profile and settings pages

## Phase 4: Task Board
- [x] Task board component with columns (To Do, In Progress, Done)
- [x] Drag-and-drop card functionality
- [x] Task creation with full fields (title, description, priority, due date, assignee)
- [x] Priority levels display
- [x] Due date display and status management
- [x] Task detail view modal (click card to view/edit/delete)

## Phase 5: Channels & Messaging
- [x] Channels list and creation
- [x] Message input and display
- [x] Threaded replies functionality (collapse/expand threads)
- [x] Real-time message updates (polling every 5s)
- [ ] Message history and pagination (load more)
- [ ] Channel member management UI

## Phase 6: Work Planner
- [x] Page creation and editing
- [x] Page editor with full content editing (click page to open)
- [x] Page delete functionality
- [x] Auto-save with Ctrl+S
- [ ] Rich text editor (markdown / block-based)
- [ ] Nested sections and hierarchy UI
- [ ] Drag-and-drop block organization
- [ ] Page templates and quick actions

## Phase 7: User Management
- [x] Team member list and profiles
- [x] Role assignment UI (Admin, Manager, Member)
- [ ] Permission system per resource (task/channel/page access control)
- [ ] User settings and preferences (notification preferences)

## Phase 8: Addon System
- [x] Addon registry database structure
- [x] Addon list and discovery interface
- [x] Enable/disable toggle functionality
- [ ] Addon settings configuration panel
- [ ] Addon marketplace UI

## Phase 9: LLM Features
- [x] Task description auto-generation from brief input (wired to real LLM API)
- [x] Task breakdown suggestion for complex projects (wired to real LLM API)
- [x] Thread discussion summarization (wired to real LLM API)
- [x] Integration with LLM API (invokeLLM in server/_core/llm.ts)

## Phase 10: File Storage
- [ ] File upload UI for tasks, pages, and messages
- [ ] File attachment display and management
- [ ] S3 storage integration
- [ ] File preview and download functionality

## Phase 11: Notifications
- [x] In-app notification system (list, unread count, mark read/all read)
- [x] Notification bell in header with badge count (polls every 30s)
- [x] Notification list in Settings page
- [ ] Email notification integration
- [ ] Task assignment notifications (trigger on task.create/update)
- [ ] Deadline approaching alerts
- [ ] Mention notifications in channels

## Phase 12: Search
- [x] Global search page (/search route)
- [x] Search across tasks (by title + description)
- [x] Search across planner pages (by title + content)
- [x] Search type filters (All / Task / Page)
- [ ] Search across messages
- [ ] Advanced filters (date range, priority, status)

## Phase 13: Dashboard
- [x] Assigned task stats (total, in-progress, high-priority, overdue)
- [x] My tasks list with status + priority display
- [x] Recent activity log (team-level)
- [x] Quick team overview with navigation

## Phase 14: Polish & Integration
- [ ] UI/UX refinement
- [ ] Cross-module integration testing
- [ ] Performance optimization
- [ ] Error handling and edge cases
- [ ] Accessibility improvements

## Phase 15: Delivery
- [ ] Final testing and QA
- [ ] Documentation
- [ ] Checkpoint and deployment
