# **App Name**: SentinelStream

## Core Features:

- Incident Reporting Form: A user interface for submitting new traffic incidents including type (dropdown), detailed description, location via 'Use My Location' or manual pin drop on a map, and optional image upload.
- Live Incident Map Display: A map interface showing all reported traffic incidents as interactive markers, with distinct colors or icons for different incident types (e.g., Accident, Roadblock, Heavy Traffic, Hazard).
- Real-time Map Updates: New incident reports appear instantly on the live map for all active users without requiring a page refresh, utilizing real-time database listeners for dynamic data visualization.
- Geolocation & Manual Pin Drop: Allows users to set the incident location either by automatically detecting their current geographic coordinates or by manually dropping a pin on the interactive map.
- Incident Detail Popups: Clicking an incident marker on the map displays a popup dialog revealing the incident's full description, the time it was reported, and the uploaded image (if available).
- Image Upload and Display: Enables users to upload an image alongside their incident report, which is then stored (e.g., Firebase Storage) and displayed within the incident's detail popup on the map.
- AI-Powered Incident Classifier Tool: An AI tool that analyzes the user-provided brief description to suggest and automatically assign more precise incident tags, enhancing report clarity and classification accuracy.

## Style Guidelines:

- Primary Color: A vibrant, urgent Red-Orange (#E64E3E) to signify important, real-time traffic incidents and actions.
- Background Color: A soft, pale peach-tinted white (#FBF8F7) providing a clean and non-distracting canvas for the map and interface elements.
- Accent Color: A bright and clear Rose Pink (#E59FCA) used sparingly for highlights, interactive elements, or secondary calls-to-action, offering a fresh contrast to the primary.
- Body and Headline Font: 'Inter' (sans-serif), chosen for its modern, clean, and highly readable characteristics, suitable for all textual content within the application.
- Utilize distinct and clear icon sets for different incident types (e.g., car crash icon for Accident, cone icon for Roadblock) to enhance quick visual recognition on the map.
- A split layout featuring a full-width interactive map on one side, and a compact incident reporting form or details panel on the other, ensuring maximum visibility for the map while maintaining easy access to submission.