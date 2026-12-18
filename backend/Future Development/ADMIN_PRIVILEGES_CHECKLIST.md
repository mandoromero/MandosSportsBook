# Administrator Privilege Protection Checklist

MandosSportsBook — Security implementation and verification

## Database

- [ ] Add `"isAdmin" BOOLEAN NOT NULL DEFAULT FALSE` to
  `public.members`.
- [ ] Verify all existing members have `isAdmin = false` after
  migration.
- [ ] Verify new members automatically receive `isAdmin = false`.
- [ ] Use a separate privileged PostgreSQL role for manual administrator
  assignment and revocation through `psql`.
- [ ] Ensure the Express database role is not a superuser or table owner
  and cannot inherit privileged roles.
- [ ] Remove table-level INSERT and UPDATE privileges from the
  application role (including inherited grants), then grant only
  necessary column-level privileges, excluding `"isAdmin"`.
- [ ] Allow the backend to read `"isAdmin"` for authorization checks.
- [ ] Verify the application database role cannot insert or update
  `"isAdmin"` explicitly.

## Registration and profile protection

- [ ] Do not include an administrator privilege field in the signup
  form.
- [ ] Ensure the signup API explicitly lists permitted registration
  fields and never accepts `isAdmin` from the request.
- [ ] Do not allow members to edit administrator privileges on the
  profile page.
- [ ] Ensure the profile update API uses an explicit allowlist that
  excludes `isAdmin`.
- [ ] Verify malicious signup and profile requests containing
  `isAdmin: true` cannot elevate privileges.

## Backend authorization

- [ ] Require authentication for protected administrator endpoints.
- [ ] Verify administrator status server-side using the authenticated
  member ID and current database value.
- [ ] Return HTTP 401 for unauthenticated requests and HTTP 403 for
  authenticated non-administrators.
- [ ] Do not rely on frontend visibility, localStorage, or
  client-supplied administrator flags for authorization.
- [ ] Do not expose an API endpoint that grants or revokes administrator
  privileges.
- [ ] Verify revoked administrators immediately lose access to protected
  operations.

## Manual administrator management

- [ ] Verify the target member ID or username before changing
  privileges.
- [ ] Grant or revoke administrator privileges only through the
  authorized PostgreSQL command-line workflow.
- [ ] Verify the updated privilege value after each change.
- [ ] Record administrative privilege changes securely for auditing.

## PostgreSQL reference commands

Add the column (run once):

``` sql
ALTER TABLE public.members
ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT FALSE;
```

Grant administrator privileges (example member ID):

``` sql
UPDATE public.members
SET "isAdmin" = TRUE
WHERE id = 1;
```

Revoke administrator privileges:

``` sql
UPDATE public.members
SET "isAdmin" = FALSE
WHERE id = 1;
```

Verify privileges:

``` sql
SELECT id, username, "isAdmin"
FROM public.members
ORDER BY id;
```

**Security note:** PostgreSQL defaults do not prevent explicit privilege
changes. Database permissions restrict which roles can change the
column, not which client software they use. Keep privileged credentials
out of the application and use them only for authorized manual
administration. All checklist items are unchecked until verified.
