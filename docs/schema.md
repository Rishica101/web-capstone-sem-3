# FindIt database schema

## User

- `name`: user's display name
- `email`: unique account email
- `password`: bcrypt password hash
- `role`: `user` or `admin`
- `refreshTokenHash`: hashed refresh token used for revocation and rotation

## Item

- `title`, `description`, `type`, `category`, `place`
- `itemDate`: date the item was lost or found
- `photoUrl`: optional image URL
- `owner`: reference to `User`
- `status`: `open` or `resolved`

Indexes include email uniqueness, type/category/date/status filters, and text search on title, description, and place.

## Claim

- `item`: reference to `Item`
- `requester`: reference to `User`
- `message`: claimant's explanation
- `status`: `pending`, `approved`, or `rejected`
- `decidedAt`: decision timestamp

A compound unique index on `item` and `requester` allows one claim per user per item.

## Relationships

- One `User` can own many `Item` documents.
- One `Item` can have many `Claim` documents.
- One `User` can submit many claims as `requester`.
- Approving a claim changes the item to `resolved` and rejects other pending claims for that item.
