# FindIt Entity Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ ITEM : owns
  USER ||--o{ CLAIM : submits
  ITEM ||--o{ CLAIM : receives

  USER {
    ObjectId _id PK
    string name
    string email UK
    string password "bcrypt hash"
    string role "user or admin"
    string refreshTokenHash
    datetime createdAt
  }

  ITEM {
    ObjectId _id PK
    ObjectId owner FK
    string title
    string description
    string type "lost or found"
    string category
    string place "reported location"
    string handoverPlace "suggested return location"
    datetime itemDate
    string photoUrl
    string status "open or resolved"
    datetime createdAt
  }

  CLAIM {
    ObjectId _id PK
    ObjectId item FK
    ObjectId requester FK
    string message
    string status "pending approved rejected"
    datetime decidedAt
    datetime createdAt
  }
```

`Claim` has a unique compound index on `(item, requester)`, enforcing one claim per user per item. `Item` includes indexes for type/category/date/status queries and a text index over title, description, and place. `User.email` is unique.
