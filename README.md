# GavRan Farm 

Create a complete, working Marathi Poultry Farm Management mobile web app (PWA) for my farm named "GavRanFarm" that matches the exact UI design, green and cream color theme, card layout, fonts, and icons shown in the attached screenshot.



Include these exact features in Marathi:

1. Top green header with app name "GavRanFarm" and profile icon.

2. Farm Banner Card with chicken farm background image, farm name "माझा पोल्ट्री फार्म", village name, and current month/year.

3. "आजचा फार्म आढावा" (Today's Overview) section with 5 clean white cards in a 2-column grid showing live auto-calculated numbers:

   - एकूण पक्षी (Total Birds)

   - आजची अंडी (Today's Eggs)

   - शिल्लक अंडी (Available Eggs Stock)

   - खाद्य शिल्लक (Feed Stock in kg)

   - येणे बाकी (Pending Customer Credit in ₹)

4. "रोजच्या नोंदी - एक क्लिकमध्ये" section with 2 quick action buttons ("अंडी / खाद्य नोंद" and "विक्री नोंद") that open clean popup forms to add daily entries.

5. Working forms for Daily Eggs & Feed entry, Batch management (adding/viewing poultry batches), Feed stock purchase, and Customer Credit/Sales tracking. All calculations on the home dashboard must update automatically when new entries are saved (store data locally in the browser so it works offline too).

6. Bottom navigation bar with 5 tabs: मुख्य (Home), आढावा (Reports), नोंद भरा (Add Entry), हिशोब (Accounts/Credit), and अधिक (Batches & Settings).

7.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gavran-farm.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/94346ef1-ff3f-47ab-a897-cd00ae24af75).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
