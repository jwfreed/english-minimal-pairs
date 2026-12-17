# Domain — GA4 and Search Console

## Facts (stable)
- GA4 property "Soundwise - getsoundwise.co" (536565930), web stream
  "Soundwise Landing Page", measurement ID G-FTKLKBSY0K.
- Search Console property: `sc-domain:getsoundwise.co`.
- Organic funnel events: Organic Search → exercise_start → exercise_complete → app_store_click.
- GA4 filter `exclude_developer_traffic` has been ACTIVE since Aug 20 2026. Data from before
  then is contaminated by Jon's own Singapore traffic. Filters do not apply retroactively.
- The default `Internal Traffic` filter stays in Testing. Do not add IP rules (WARP
  changes the IP). Do not exclude Singapore. Do not filter Search Console by Singapore.
- Local read-only Search Console MCP: project `search-console-mcp`.

## Rules
- Read-only. Any change to filters, events or property settings is Jon's call.
- When comparing periods, flag any window that crosses Aug 20 2026.
