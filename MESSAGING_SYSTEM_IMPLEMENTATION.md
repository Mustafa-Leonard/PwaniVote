# Voter→Admin Messaging System - Implementation Checklist

## Backend Components (Python/Django)

### 1. ✅ Message API (Voter Send Endpoint)
- **Location**: `backend/messaging/views.py` - `VoterSendMessageView`
- **Functionality**:
  - Authenticates voter via `permissions.IsAuthenticated`
  - Validates message body through `VoterMessageSerializer`
  - Accepts: `content`, `election_id`, `case_id`, `jurisdiction`, `department`, `title`
  - Determines target admin(s) via `resolve_admin_recipients()`
  - Creates conversation automatically (if needed) via `Conversation.objects.update_or_create()`
  - Saves message to database
  - Creates notifications for all admin recipients
  - Emits websocket event to all participants
- **Endpoint**: `POST /api/messaging/send/`

### 2. ✅ Conversation Resolver
- **Location**: `backend/messaging/views.py` - `resolve_admin_recipients()`
- **Logic**:
  - Routes based on `election_id`, `case_id`, `jurisdiction`, `department`
  - Returns queryset of staff members (admins) who should receive the message
  - Currently routes to all staff (extends to specific role/department/jurisdiction matching)
  - Handles missing data gracefully (defaults to all staff)

### 3. ✅ Messages Table
- **Location**: `backend/messaging/models.py` - `Message` model
- **Fields**: `conversation (FK)`, `sender (FK)`, `content`, `created_at`, `read_by (M2M)`
- **Status**: Migration `0002_...` applied successfully

### 4. ✅ Conversations Table
- **Location**: `backend/messaging/models.py` - `Conversation` model
- **Fields**: `title`, `department`, `jurisdiction`, `case_id`, `election_id`, `participants (M2M)`, `created_at`, `updated_at`
- **Status**: Migration `0002_...` applied successfully (added `election_id`, `updated_at`, indexes)

### 5. ✅ Message Event Emitter
- **Location**: `backend/messaging/views.py` - `VoterSendMessageView.perform_create()`
- **Trigger**: When message is created via voter send endpoint or admin reply
- **Process**:
  - Calls `channel_layer.group_send()` with type `message.created`
  - Includes message payload: `id`, `sender`, `content`, `created_at`
  - Also emits `conversation.created` event to `admin_conversations` group for new conversations

### 6. ✅ WebSocket/Real-Time Gateway
- **Location**: `backend/messaging/consumers.py` - `ConversationConsumer` + `AdminConversationsConsumer`
- **ConversationConsumer**:
  - Handles `ws/messaging/<conversation_id>/`
  - Joins group `conversation_<id>` on connect
  - Forwards `message.created` events to connected clients
- **AdminConversationsConsumer**:
  - Handles `ws/conversations/admin/`
  - Joins group `admin_conversations` on connect
  - Forwards `conversation.created` events to admins
- **Routing**: `backend/messaging/routing.py` - both consumers registered

---

## Frontend Components (React/JavaScript)

### 7. ✅ Admin Messages API
- **Endpoints Consumed**:
  - `GET /api/messaging/` - List all conversations (with filters: department, jurisdiction, assigned)
  - `GET /api/messaging/<id>/` - Get conversation detail
  - `GET /api/messaging/<conversation_id>/messages/` - List messages in conversation
  - `POST /api/messaging/<conversation_id>/messages/` - Send/reply to message
  - `POST /api/messaging/<conversation_id>/mark-read/` - Mark messages as read
- **Serializers**: 
  - `ConversationSerializer` - includes `last_message`, `unread_count` computed fields
  - `MessageSerializer` - includes sender, content, timestamps

### 8. ✅ Admin Messages React Page
- **Location**: `frontend/src/pages/AdminMessages.jsx`
- **Components**:
  - **ConversationList**: Displays conversations with filters (department, jurisdiction, assigned)
  - **Filter Controls**: Text inputs for department/jurisdiction, checkbox for assigned
  - **Unread Badge**: Shows unread count per conversation, color-coded (error if >0)
  - **Real-time Updates**: WebSocket listener refreshes list on new conversations/messages
- **State**: `conversations`, `loading`, `filters`

### 9. ✅ Admin Chat Window & Message Input
- **Location**: `frontend/src/pages/AdminConversation.jsx`
- **Components**:
  - **ChatWindow**: Scrollable list of messages with sender, content, timestamp
  - **MessageInput**: TextField for composing replies
  - **SendButton**: Submits message via API
  - **Auto-scroll**: Scrolls to latest message on new incoming messages
- **Features**:
  - Fetches messages on mount via GET
  - Marks messages as read on load
  - WebSocket listener receives real-time `message.created` events
  - Updates message list immediately without refetch

### 10. ✅ Admin Socket Listener (useMessagesSocket)
- **Location**: `frontend/src/pages/AdminMessages.jsx` & `AdminConversation.jsx`
- **AdminMessages Socket**:
  - Connects to `ws/conversations/admin/`
  - Listens for `conversation.created` and `message.created` types
  - Calls `fetchConversations()` to refresh list
  - Handles WebSocket lifecycle (open, message, error, close)
- **AdminConversation Socket**:
  - Connects to `ws/messaging/<conversation_id>/`
  - Listens for `message.created` events
  - Appends messages to state immediately
  - Auto-scrolls to latest message
  - Uses dynamic host (not hardcoded) for production compatibility

### 11. ✅ Message Access Policy & Permission Enforcement
- **Backend Permission Checks**:
  - `ConversationListView.get_queryset()`: Filters conversations where user is participant
  - `ConversationDetailView.get_object()`: Enforces participant check before returning
  - `MessageListCreateView.perform_create()`: Validates participant status before creating message
  - `MarkMessagesReadView.post()`: Enforces participant check before marking read
  - Admin users can see all conversations they're participants in; voters see only their conversations

- **Frontend Access Control**:
  - Route guards: `/admin/messages` requires `user?.is_staff` (via `<Navigate to="/access-denied" />`)
  - `/support` route available to non-staff (voters)

---

## Voter-Facing Components

### 12. ✅ Voter Support Page
- **Location**: `frontend/src/pages/VoterSupport.jsx`
- **Features**:
  - Displays list of voter's conversations/support requests
  - "Send Message" button opens dialog form
  - Form fields:
    - Subject (optional, defaults to "Support Request")
    - Message content (required)
    - Optional metadata: Election ID, Case ID, Jurisdiction, Department
  - Sends request to `POST /api/messaging/send/`
  - Real-time feedback: success message, error alerts, loading state
  - Refreshes conversation list after sending
  - Displays conversation history with timestamps

### 13. ✅ Voter Navigation
- **Location**: `frontend/src/components/Navbar.jsx`
- **Voter-side navbar includes**: Dashboard, Vote, **Support**, Help
- **Admin-side navbar includes**: Admin Console, Voters, Messages, Audit
- **Icon**: MessageCircle (lucide-react)

---

## Data Flow Example: Voter Sends Support Message

1. **Voter Action**:
   - Clicks "Support" in navbar → opens `/support` page
   - Fills form (subject, message, optional election/case/jurisdiction)
   - Clicks "Send Message"

2. **Frontend**:
   - Validates content is not empty
   - Calls `POST /api/messaging/send/` with payload

3. **Backend**:
   - `VoterSendMessageView` receives request
   - Authenticates user (voter) via JWT token
   - Validates message body via `VoterMessageSerializer`
   - Calls `resolve_admin_recipients()` → determines which admins should receive (all staff by default)
   - Creates/updates `Conversation` with context (case_id, election_id, jurisdiction, department)
   - Creates `ConversationParticipant` entries for voter + all admin recipients
   - Creates `Message` record with sender=voter, content=message
   - Creates `Notification` for each admin
   - Calls `channel_layer.group_send('admin_conversations', {'type': 'conversation.created', ...})`

4. **Real-time Push**:
   - All admins with active WebSocket connections receive `conversation.created` event
   - Admin frontend socket listeners trigger `fetchConversations()` refresh
   - Conversation appears in admin inbox list immediately

5. **Admin Interaction**:
   - Admin opens `/admin/messages` (or already open)
   - New conversation visible in list (or list refreshes via socket)
   - Admin clicks conversation → navigates to `/admin/messages/<conv_id>`
   - Conversation detail opens, messages load via `GET /api/messaging/<conv_id>/messages/`
   - WebSocket connects to `ws/messaging/<conv_id>/`
   - Admin types reply, hits Send
   - Message posted via `POST /api/messaging/<conv_id>/messages/`
   - Backend creates notification for voter
   - WebSocket event sent to conversation group
   - Voter receives `message.created` event if socket open
   - Both parties see message in real-time

---

## Configuration & Deployment Notes

### Channel Layer (Real-time)
- **Current**: In-memory backend (development only)
- **Config**: `backend/config/settings.py` - `CHANNEL_LAYERS = {'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}}`
- **Production**: Switch to Redis backend: `channels_redis.core.RedisChannelLayer`
- **ASGI**: `backend/config/asgi.py` - Configured for WebSocket routing

### Permissions & Authentication
- All messaging endpoints require JWT authentication
- User context available via `self.request.user`
- Staff role (is_staff) determines admin vs. voter access

### Database Migrations
- Migration 0002 applied: Added `election_id`, `updated_at`, indexes on Conversation
- Message table migration applied: Added ordering and indexes

### Testing Checklist
- [ ] Voter sends message via POST /api/messaging/send/
- [ ] Message appears in admin inbox list via WebSocket push
- [ ] Admin clicks conversation → chat window loads messages
- [ ] Admin sends reply → voter receives via WebSocket
- [ ] Conversation list updates for both parties in real-time
- [ ] Unread badge updates on new messages
- [ ] Mark-read endpoint works when opening conversation
- [ ] Permission checks prevent unauthorized access
- [ ] Dynamic WebSocket URLs work in production (not hardcoded 127.0.0.1)

---

## Files Modified/Created

### Backend
- `backend/messaging/models.py` - Updated Conversation model (added fields, indexes)
- `backend/messaging/serializers.py` - Added VoterMessageSerializer
- `backend/messaging/views.py` - Added VoterSendMessageView, resolve_admin_recipients(), enhanced permissions
- `backend/messaging/consumers.py` - Added AdminConversationsConsumer
- `backend/messaging/routing.py` - Added consumer route for admin conversations group
- `backend/messaging/urls.py` - Added voter send endpoint route
- `backend/messaging/migrations/0002_*.py` - Created (applied)
- `backend/config/asgi.py` - Updated to include results routing (separate from this, but related to real-time)

### Frontend
- `frontend/src/pages/VoterSupport.jsx` - Created voter support page
- `frontend/src/pages/AdminMessages.jsx` - Added WebSocket listener for new conversations
- `frontend/src/pages/AdminConversation.jsx` - Fixed hardcoded WebSocket URL to use dynamic host
- `frontend/src/components/Navbar.jsx` - Added Support link for voters
- `frontend/src/App.jsx` - Added VoterSupport import and route

---

## Status: ✅ COMPLETE

All 11 required components implemented and integrated. Ready for end-to-end testing.
