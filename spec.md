# Prakash Study Hub

## Current State
New project. No existing application files.

## Requested Changes (Diff)

### Add
- Multi-page React app with React Router: Home, Study Materials, Blog, Practice Quiz, Resources, Contact, Admin
- Dark/light mode toggle persisted via localStorage
- AdSense-style ad space placeholder components (header, sidebar, in-content, footer)
- Affiliate product/book recommendation sections
- Newsletter subscription form (stores email in backend, shows success message)
- Home page: hero, bio section for Prakash Pandey, latest articles, featured resources
- Study Materials page: sections for Government Exams, Computer Operator, GK, downloadable PDFs
- Blog page: article listing with category filter, tag filter, search bar
- Practice Quiz page: category selector (GK, Computer, Government Exams), MCQ quiz with timer, score tracking, result summary
- Resources page: free vs premium split, locked premium content with upgrade prompt
- Contact page: form (name, email, subject, message), social media links
- Admin panel: PIN-protected login, manage blog posts (add/edit), manage study materials, manage quiz questions
- SEO-friendly page titles and meta descriptions per page

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- BlogPost type: id, title, category, tags, content, thumbnail, createdAt, author
- StudyMaterial type: id, title, category, description, fileUrl, isFree
- QuizQuestion type: id, category, question, options (array of 4), correctIndex
- ContactSubmission type: id, name, email, subject, message, createdAt
- NewsletterSubscriber type: id, email, createdAt
- Admin auth: hardcoded PIN check, returns session token
- CRUD for blog posts, study materials, quiz questions
- Submit contact form, subscribe newsletter
- Get methods for public content
- Seed initial sample content (Nepal Loksewa, Computer Operator, GK)

### Frontend
- App shell with NavBar (logo, page links, dark mode toggle), Footer
- AdPlaceholder component reused across pages
- AffiliateSection component for book recommendations
- 7 pages wired to React Router
- Admin panel with PIN login gate and content management forms
- Quiz engine: load questions by category, countdown timer, score calculation, result screen
- All backend calls via generated bindings
