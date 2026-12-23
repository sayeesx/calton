---
name: marketplace-messaging
description: >-
  Governs secure Buyer-Supplier conversations, enquiry creation, access control, rate limiting,
  polling fallback, and abuse reporting in Wezten. Activate when modifying messaging or enquiries.
---

# Marketplace Messaging & Enquiry Management

## Purpose
Enable private, context-linked B2B negotiations tied to specific products, RFQs, or quotations while protecting participant privacy and preventing spam.

## Constraints
- Every conversation links to a `buyerCompanyId`, `supplierCompanyId`, and `contextType` (`product`, `rfq`, `quotation`, `general`) with optional `productId`/`rfqId`/`quotationId`.
- Enforce strict RLS on `conversations`, `messages`, and `enquiries` so only participating company members and administrators can read or post.
- Apply rate limiting on enquiry creation, conversation creation, and message sending (`src/lib/rate-limit.ts`).
- Use efficient 15-second client polling in `MessagingPanel` as a free-tier-safe default instead of high-cost persistent realtime connections.
- Support message reporting (`/api/messages/[id]/report`) that flags messages and logs an audit event for admin moderation.

## Workflow
1. Creating an enquiry (`POST /api/enquiries`) atomically creates the linked conversation and initial message.
2. Reading messages (`GET /api/conversations/[id]/messages`) updates `conversation_participants.lastReadAt`.
3. Never expose raw personal contact details unnecessarily outside authenticated trade threads.

## Quality Checks
- Non-participating companies receive `404`/empty results when attempting to read or post to another company's conversation.

## Common Mistakes to Avoid
- Allowing any authenticated user to post into a conversation ID guessed via IDOR.

## References
- `src/components/messaging/messaging-panel.tsx`
- `src/app/api/conversations/`
- `src/app/api/enquiries/route.ts`
