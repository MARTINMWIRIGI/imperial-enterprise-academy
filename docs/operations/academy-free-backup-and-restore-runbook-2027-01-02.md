# Academy Free-plan backup and restore runbook — 2 January 2027

## Purpose and current status

The Academy Supabase organisation is confirmed as Free. Supabase documentation states that Free projects do not have automatic daily backups or Point-in-Time Recovery. Manual exports are required. No restorable off-site backup has yet been verified for the Academy.

This runbook uses the existing Free project and a local computer. It does not create a paid project, branch, add-on or external storage subscription.

## Important security rules

- Never paste the database password, connection string, access token, service-role key or Daraja secrets into chat, GitHub issues, source code or a public repository.
- Keep the dump outside the Git repository and encrypt it before transferring/storing it.
- A database dump alone does not include Storage API object bytes.
- A dump alone does not guarantee the custom Auth/Storage policies, triggers, Vault secrets or migration history are preserved.
- Never test restoration over the live Academy project.

## 1. Prepare a local backup folder

On a trusted computer, install PostgreSQL client tools and the Supabase CLI. Use the same major PostgreSQL version as the live project (currently PostgreSQL 17).

Create a private folder outside the Academy repository, for example `academy-backup-2027-01-02`. Restrict its filesystem permissions to the owner.

## 2. Obtain a connection string privately

In Supabase Dashboard, open the Academy project, select **Connect**, and copy the direct database connection string. If the network does not support IPv6, use the Session Pooler connection string. Keep the password private and do not share it in chat.

Set it in the terminal for the current session as `SUPABASE_DB_URL`. Do not commit it or save it in a shell history file.

## 3. Export roles, schema and data

From the private backup folder, run the official Supabase CLI dump sequence (replace the placeholder with the connection string in your local terminal only):

```bash
supabase db dump --remote="$SUPABASE_DB_URL" -f roles.sql --role-only
supabase db dump --remote="$SUPABASE_DB_URL" -f schema.sql
supabase db dump --remote="$SUPABASE_DB_URL" -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
```

Check that all three files exist and are non-empty. Record their SHA-256 checksums. Keep the original files private.

## 4. Capture platform-managed customisations and assets

The standard CLI dump does not include all custom Auth/Storage schema changes, migration history, Vault secrets or Storage API object bytes. Before calling the backup restorable:

- Export the custom Auth and Storage policies/triggers/functions using the documented Supabase diff process and keep the resulting SQL.
- Export Supabase migration history separately.
- If Vault is used, export secrets securely; the export is plaintext until encrypted and must be handled as a secret.
- Download/copy every object in the private Storage bucket `academy-private` using an authenticated administrative process, preserving object paths and metadata. Verify file counts and checksums.
- Record Edge Function source versions, JWT settings, environment variable *names* and configuration requirements. Never put secret values in the backup report.

## 5. Encrypt and store off-site

Encrypt all SQL files and Storage exports with a strong, unique passphrase using a trusted local encryption tool. Store the encrypted archive in at least one location separate from the laptop/computer and separate from Supabase. Keep the passphrase separately in a secure password manager.

Do not upload unencrypted database exports or learner/payment data to GitHub, a public file host or a shared drive.

## 6. Restore test — required before release

Restore into a local disposable Supabase/PostgreSQL 17 environment, never the live project. Follow Supabase's official restore order for roles, schema and data. Restore custom Auth/Storage policies and triggers, migration history, Storage objects and Vault only after their compatibility is checked.

Verify:
- schema objects, grants, RLS policies, functions and triggers;
- course, module and lesson counts;
- enrolments, lesson progress and quiz attempts;
- payment counts/statuses and M-Pesa reconciliation references;
- certificate records and public verification behaviour;
- Storage object counts and checksums;
- login and role isolation in the local test environment.

Record the restore date, tool versions, checksums, discrepancies, elapsed time and whether the restore completed without manual data repair.

## 7. Backup acceptance record

A backup is accepted only when all items below are checked and evidenced:

- [ ] roles export completed
- [ ] schema export completed
- [ ] data export completed
- [ ] custom Auth/Storage schema changes captured
- [ ] migration history captured
- [ ] Vault secrets handled, if used
- [ ] private Storage objects copied and checksummed
- [ ] encrypted archive created
- [ ] off-site copy confirmed
- [ ] local restore completed
- [ ] academic, payment and certificate invariants checked
- [ ] recovery evidence reviewed and dated

Until this record is complete, recovery readiness remains **outstanding**.

## Official references

- Supabase Free-plan backups FAQ: https://supabase.com/kb/faqs/platform/free-plan-backups
- Supabase Database Backups: https://supabase.com/docs/guides/platform/backups
- Supabase Backup and Restore using the CLI: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

