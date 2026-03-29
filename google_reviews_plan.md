# Google Reviews Integration Plan & Analysis

This document outlines the analysis, feasibility, and technical requirements for integrating Google Reviews into your Next.js and Payload CMS application for the veterinary clinic.

## 1. Answers to Your Questions

### Is it possible to filter the reviews by rates?

**Yes, but it must be done on your end (in code).**
The Google Places API does not provide a direct parameter to say "only return 5-star reviews". Instead, the API returns a list of reviews for a specific place. You will need to filter these reviews programmatically (e.g., in your Next.js backend or Payload CMS) to only keep the ones with a specific rating (like 4 or 5 stars) before displaying them to the user.

_Note: The standard Google Places API typically only returns up to 5 reviews per request (either the most relevant or newest). Getting all historical reviews requires more complex workarounds, but 5 is usually enough for a landing page._

### Is it possible to select exact reviews that I want to display on the page?

**Yes, absolutely.**
Since you are using Payload CMS, the most robust way to handle this is to fetch the reviews from Google and store them in a Payload CMS collection (e.g., `Reviews`). From there, you can add a boolean field like `showOnWebsite` to the collection.

This allows the clinic administrators to log into Payload, read through the incoming reviews, and manually toggle which specific reviews they want to highlight on the landing page.

### What are the technical requirements of this feature?

To build this feature properly, you will need the following:

1. **Google Cloud Console Setup:**
   - A Google Cloud project with billing enabled.
   - The **Places API** (preferably the New Places API) enabled.
   - An API Key restricted to your server's IP or specific HTTP referrers.
2. **Place ID:**
   - The unique Google `Place ID` for the veterinary clinic.
3. **Backend Integration (Payload CMS / Next.js API Route):**
   - **Never fetch reviews directly from the frontend**, as this would expose your Google API key and could lead to high billing costs.
   - **Option A (Automated):** A scheduled task (Cron job) or a Payload hook that periodically calls the Google Places API, fetches new reviews, and saves them into a Payload `Reviews` collection.
   - **Option B (Manual Fetch):** A custom button in Payload CMS that admins can click to "Sync Latest Reviews" from Google.
4. **Payload CMS Schema:**
   - A `Reviews` collection with fields for: `authorName`, `authorPhotoUrl`, `rating`, `text`, `publishTime`, `googleReviewId` (to prevent duplicates), and `isApproved` (boolean for selecting which to show).
5. **Frontend Component (Next.js):**
   - A React component (e.g., a carousel or grid) on the landing page that queries your Payload CMS for reviews where `isApproved === true`.

---

## 2. Implementation Plan

### Phase 1: Google Cloud Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (or use the existing one if you have one for the Calendar API).
3. Enable the **Places API**.
4. Generate an API Key and restrict it to prevent unauthorized use.
5. Find the clinic's Place ID using Google's Place ID finder tool.

### Phase 2: Payload CMS Configuration

1. Create a new Collection in Payload called `Reviews`.
2. Define fields to store the review data (author, text, rating, date) and an `isApproved` toggle.
3. Add a Global configuration or a custom endpoint in Payload to trigger the Google Places API fetch. This script will:
   - Make a GET request to `https://maps.googleapis.com/maps/api/place/details/json?place_id=YOUR_PLACE_ID&fields=reviews&key=YOUR_API_KEY` (or the newer Places API equivalent).
   - Parse the response.
   - Create new documents in the `Reviews` collection for any reviews that don't already exist.

### Phase 3: Next.js Frontend Development

1. Create a `ReviewsSection` component for the landing page.
2. Fetch the approved reviews from your Payload CMS (e.g., using a local API call or Server Component fetch).
3. Style the reviews (stars, author image, text snippet) to match the clinic's branding.

## 3. Potential Limitations to Keep in Mind

- **Review Limit:** The standard Places Details API only returns the top 5 reviews. If you continuously sync this to your database over time, you can build up a larger repository of reviews.
- **Author Photos:** Google provides URLs for author profile photos, but these URLs can expire or change. It's generally safe to use them directly, but if strict stability is needed, you might need to download and host the images locally.
- **Cost:** The Places API has a cost associated with it, though small-scale usage (fetching occasionally) usually falls well within the $200 monthly free tier provided by Google Maps Platform.

## 4. Summary Recommendation

Use a **hybrid approach**: Fetch reviews automatically via a server-side script and store them in a **Payload CMS `Reviews` Collection**. By doing this, you solve both of your main requirements—you can programmatically filter out low-rated reviews before saving them, and you give the clinic staff a user-friendly interface in Payload to manually select the absolute best ones for the landing page.
