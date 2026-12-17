# NEONCORE Gamer Sign-Up Form

A responsive, frontend-only sign-up form for NEONCORE, built for the [Frontend Mentor Gamer sign-up form challenge](https://www.frontendmentor.io/challenges/gamer-sign-up-form).

## Features

- Responsive desktop and mobile layouts
- Custom validation for callsign, email, password, password confirmation, and terms acceptance
- Inline errors, first-invalid-field focus, and an error summary on submit
- Show/hide controls for both password fields
- Live password-strength meter
- Operator readout that reflects field validation and account status
- Simulated transmitting and success states; no account is sent to a server
- Keyboard-accessible controls and input descriptions for assistive technology

## Run locally

No build step or package installation is required. Clone the repository and open `index.html` in a browser, or use a local server such as the VS Code Live Server extension.

```text
git clone https://github.com/Pardhasarathireddy/gamer-sign-up-form.git
cd gamer-sign-up-form
```

The page uses Google Fonts for Orbitron and JetBrains Mono; the CSS includes fallback fonts.

## Project files

```text
index.html
style.css
script.js
assets/
  fonts/
  images/
```

## Implementation notes

- Callsigns are trimmed and must be 3–20 characters using only letters, numbers, `_`, or `-`.
- Passwords must be at least 8 characters. The strength meter is advisory and does not change that validation rule.
- The success state uses a short client-side delay to demonstrate submission. This project has no backend and does not create an account.

## What I learned

This project helped me practice semantic form markup, custom validation, event listeners, and updating the page from input state. I also worked with responsive CSS Grid and Flexbox, accessible error messages, password visibility controls, and a strength meter.

## Links

- **Repository:** [github.com/Pardhasarathireddy/gamer-sign-up-form](https://github.com/Pardhasarathireddy/gamer-sign-up-form)
- **Live site:** Not deployed
- **Frontend Mentor challenge:** [Gamer sign-up form](https://www.frontendmentor.io/challenges/gamer-sign-up-form)

## AI collaboration

I used GitHub Copilot to review the markup, troubleshoot behavior, and help implement and test parts of the interface. I reviewed the changes and tested the form in a browser.

## Acknowledgments

Thanks to Frontend Mentor for the challenge and the supplied design and asset files.
