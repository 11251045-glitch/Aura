# Security Specification for Aura

## Data Invariants
- **Projects**: Each project must be owned by the authenticated user who created it (`ownerId == request.auth.uid`). Users can only access and modify their own projects.
- **Messages**: Messages are nested subcollections of projects. Access is inherited from the parent project (must be the owner).
- **Users**: User profiles are stored at `/users/{userId}`. Users can only read and write their own profile where `{userId} == request.auth.uid`.

## The "Dirty Dozen" Payloads (Denial Expected)

1. **Identity Spoofing (Project)**: Create a project with an `ownerId` that doesn't match `request.auth.uid`.
2. **Privilege Escalation (Project)**: Attempt to update the `ownerId` of an existing project to take ownership or transfer it.
3. **Cross-Tenant Read (Project)**: Attempt to `get` or `list` projects where `ownerId != request.auth.uid`.
4. **Unauthorized Deletion (Project)**: Attempt to delete a project owned by another user.
5. **Orphaned Message Write**: Attempt to write a message to a project ID that the user does not own.
6. **Cross-Tenant Read (Messages)**: Attempt to list messages from a project ID owned by another user.
7. **Identity Spoofing (User Profile)**: Attempt to write to `/users/other-uid`.
8. **Malicious Payload (Size)**: Attempt to update project name with a string exceeding 100 characters.
9. **Malicious Payload (Type)**: Attempt to set `lastModified` to a string instead of a timestamp.
10. **State Corruption**: Attempt to modify `createdAt` of a project after it has been created.
11. **ID Poisoning**: Attempt to create a project with a document ID containing malicious characters or exceeding size limits.
12. **Anonymous Access**: Attempt any read/write without being authenticated.

## Implementation Plan
- Define `isValidId`, `isSignedIn`, `isOwner`, `incoming`, `existing`.
- Implement `isValidProject` and `isValidMessage` helpers.
- Use `hasOnly()` for updates to prevent unauthorized field modification.
