# File Zero

Free cybersecurity courses: landing page, accounts, course library, career paths, ratings, blog.
React and Vite, frontend only.

    npm install
    npm run dev

Then open the address it prints.

## Where things are

- `src/data/courses.js`: every course and career path. Add an object to the list to add a course.
- `src/data/content.js`: site name, FAQ and blog posts.
- `src/lib/api.js`: accounts, progress and ratings. Uses localStorage for now. Replace the function bodies with `fetch()` calls when there is a backend.
- `src/components/Badge.jsx`: draws the cover art. Set `image` on a course to use a real picture.
- `src/styles.css`: colours and fonts are the variables at the top.

Accounts are for preview only. Real sign-in has to be done by a server.
When hosting, send unknown URLs to `index.html` so page links work after a refresh.
