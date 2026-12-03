# Fortune sharing compatibility — 2026-10-27

PC opens an accessible native HTML dialog with the full fortune and a direct copy action. It no longer depends on automatic clipboard writes or an OS share chooser appearing. If copying is unavailable or denied, text is selected and explicit Ctrl+C / Cmd+C instructions appear. An optional device-share action remains available where supported. Mobile direct device sharing is preserved, with a visible cancellation message and the dialog fallback on unsupported/failed sharing. Browsers without dialog support get selected inline text.

No external message is sent automatically; users paste the result into their own chat/email. No reading/ranking/selection or storage schema changes. Cache v81.

Validation: verify-fortune-share.cjs, verify-fortune.cjs, verify-friend-feedback.cjs, JS syntax and diff checks. Browser desktop panel and denied-clipboard/manual-copy path inspected. Native iOS/Windows share choosers are covered by handler simulations, not a real-device end-to-end test.
