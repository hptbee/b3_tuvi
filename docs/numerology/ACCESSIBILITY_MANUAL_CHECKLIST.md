# Numerology manual assistive-technology checklist

These are checks to perform, not a record that they passed. Record commit, operating system, browser, assistive technology and version, date, and outcomes. Use synthetic names and dates. Automated axe results and keyboard tests do not establish screen-reader or print accessibility.

- Navigate from the skip link through the Numerology form using a keyboard and screen reader. Verify headings, fieldset legend, labels, optional fields, expected tab order and visible focus.
- Submit an impossible date and an unsupported name. Verify the alert is announced, focus moves to the relevant field, and its error description is announced. Edit while a request is pending and verify a stale error does not move focus to the old field.
- Submit a date-only calculation. Verify loading and result changes are announced, focus reaches the result heading, name-dependent numbers are described as unavailable, and Master 33 and Challenge 0 do not receive substitute interpretations.
- Traverse the report contents, core metrics and charts. Verify table captions and cell values are understandable in reading order; choose birth-grid lines with a keyboard and confirm the selection and updated description are announced without relying on color.
- Choose year and month controls and pinnacle stages. Verify their names, selected states, updates and focus position remain understandable, including after a failed request and retry.
- Import and export a synthetic report, choose whether to include the name, then calculate a second identity. Verify alerts, consent state and resulting name disclosure are understandable.
- Inspect the print preview with and without name consent. Verify the readable order and hidden-name behavior. Print emulation is not a test of tagged or accessible PDF output; evaluate any intended PDF workflow separately.

Test the actual supported browser/assistive-technology combinations once the release browser matrix is agreed. Report failures and untested combinations explicitly; do not infer certification from this checklist.
