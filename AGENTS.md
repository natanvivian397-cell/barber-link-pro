<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Catalog photos use a private Storage bucket with anonymous read policy and short-lived signed URLs; this allows visitor images while keeping uploads restricted to signed-in staff.
- Date-specific barber blocks live separately from bookings and are enforced by database overlap triggers, so blocking never creates financial history and cannot be bypassed by stale availability.
- Weekly fixed-client reservations are created atomically through an authenticated invoker RPC as ordinary bookings over a bounded date range; existing overlap triggers, cancellation, realtime and financial rules remain authoritative.
- Whole-day recess uses a separate per-barber date table and mutually locked booking/recess triggers so it cannot create financial history or race with reservations.
- Device registration uses an authenticated, admin-checked RPC that binds a browser token to its current account so account switching cannot fail on the previous token owner's RLS.
- Service-worker cleanup targets only known app-shell paths and preserves active, waiting and installing messaging workers so first-time push registration is not interrupted.
- Notification recipient routing and stale-token classification live in a browser-safe module with focused tests; test sends are authenticated and target only the caller's devices.
