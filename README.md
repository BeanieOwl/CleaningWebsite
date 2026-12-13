# Brightly

A static home cleaning website. Open `index.html` in a browser to preview it. All fonts, photos and icons are local.

## Before publishing

1. Replace the sample phone number and email address in `settings.js`. The `.example` email address cannot receive enquiries.
2. Set your prices in Australian dollars. Each base rate covers one bedroom and one bathroom. Recurring discounts apply to regular cleaning before extras. Oven cleaning is already included in end of lease cleans.
3. Review the sample business name, Melbourne location, descriptions and FAQs in `index.html`. Check service inclusions in `site.js`. The images are AI-generated examples.
4. Try a quote. Check the phone link, email recipient, service and total before sharing the site.

## Deploy to Vercel

Use the project root containing `index.html` as the site root. Choose the **Other** framework preset and leave the build command empty. No dependencies, API keys or environment variables are needed.

## How enquiries work

Visitors see an estimate immediately. The second step prepares an email with the selected service, rooms, extras, estimate, suburb and optional date. They can send it from their email app or copy the request into webmail. The site does not store submissions, take payment or reserve appointments.

## Files

- `index.html` contains the page, form, icons and text.
- `styles.css` sets the colours, typography and responsive layouts.
- `settings.js` holds public business contact details and pricing. Keep secrets out of this file.
- `site.js` handles navigation, checklists, estimates and enquiries.
- `assets/` includes the logo, WebP images and Inter font with its licence.
