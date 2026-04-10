# e-Hotels TODO

## PDF requirements snapshot

### Database design and implementation
- ER diagram for the described domain
- Relational schema matching the ER design
- Integrity constraints: PKs, FKs, domain constraints, user-defined constraints
- Implement the database in PostgreSQL
- Populate 5 hotel chains, 8+ hotels each, 3+ categories, 2+ hotels in same area, 5+ rooms per hotel
- At least 4 queries, including:
  - 1 aggregation query
  - 1 nested query
- At least 2 triggers for modifications / user-defined constraints
- At least 3 indexes with justification
- 2 required views:
  - available rooms per area
  - aggregated capacity of all rooms per hotel

### Web application requirements
- Customer can search available rooms using:
  - start date
  - end date
  - room capacity
  - area
  - hotel chain
  - hotel category
  - total number of rooms in hotel
  - room price
- Search results update when criteria change
- Customer can book a room
- Employee can:
  - transform booking into renting
  - create direct renting for walk-ins
  - insert a payment for a renting
- UI must allow insert/delete/update of:
  - customers
  - employees
  - hotels
  - rooms
- UI must display the two SQL views
- UI should use forms and not require SQL knowledge

### Deliverables outside code
- Deliverable 1 report:
  - ER diagram
  - relational schema
  - constraints with justifications
- Deliverable 2 package:
  - implementation report
  - installation steps
  - DDL list
  - SQL code
  - app code
  - project video
  - Table 1 PDF with timestamps

## What is done

### Database
- Full PostgreSQL schema implemented
- Room amenities normalized with `amenity` and `room_amenity`
- Booking/renting archive tables implemented
- Required views implemented
- Indexes implemented
- Seed data implemented and loading successfully
- Trigger coverage implemented for:
  - overlap prevention
  - archive capture
  - manager-role consistency
  - mandatory manager enforcement

### Application
- Next.js app wired to PostgreSQL
- Shared validation implemented with Zod
- Customer search and booking flow implemented
- Employee workflows implemented:
  - walk-in renting
  - booking check-in conversion
  - payment entry
- CRUD screens implemented for:
  - customers
  - employees
  - hotels
  - rooms
- Required SQL views surfaced in UI
- UI split into reusable components under `components/dashboard/`
- Main UI primitives generated with shadcn

### Verification already completed
- `pnpm build`
- `pnpm lint`
- Docker rebuild and app startup
- Seeded DB sanity checks
- live app responds on `http://localhost:3000`
- live room search API responds with seeded data

## Still missing or needs follow-up

### Must still produce
- ER diagram artifact
- Deliverable 1 writeup
- Deliverable 2 report and packaging
- install/setup instructions for submission
- video and timestamp table

### Needs one more implementation review
- Confirm hotel-chain and hotel contact modeling is acceptable as single email/phone rather than multiple contacts
- Run manual end-to-end testing of every mutation flow in the browser
- Tighten remaining UX density in employee tables/forms if needed
- Confirm all report-side justifications are written for:
  - constraints
  - indexes
  - views
  - trigger choices

### Nice to do
- Add a curated page or doc with demo steps for the presentation video
- Add screenshots / evidence notes while testing flows
