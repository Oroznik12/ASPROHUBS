# ASPRO Business Solutions - Design Guidelines

## Design Approach
**Hybrid Professional Learning Platform**: Drawing inspiration from LinkedIn Learning's professional aesthetic and Coursera's learning interface, combined with Material Design System principles for dashboard and utility areas. The design balances credibility (essential for professional certification) with modern, engaging interfaces that motivate learning.

**Core Principle**: "Professional Excellence Through Clarity" - every design decision should reinforce trust, competence, and learning focus.

## Color Palette

### Primary Colors (Dark Mode)
- **Primary Navy**: 220 65% 25% - Main brand color, navigation, primary CTAs
- **Primary Light**: 220 65% 45% - Interactive elements, links, accents
- **Surface Dark**: 220 15% 12% - Main backgrounds, cards
- **Surface Elevated**: 220 15% 18% - Elevated cards, modals, dropdowns

### Primary Colors (Light Mode)  
- **Primary Navy**: 220 65% 35% - Main brand color, navigation
- **Primary Light**: 220 65% 50% - Interactive elements
- **Background**: 220 15% 98% - Main background
- **Surface**: 0 0% 100% - Cards, elevated surfaces

### Accent & Utility Colors
- **Success Green**: 145 65% 45% - Quiz correct, progress completion
- **Warning Orange**: 35 85% 55% - Attention items, assignments due
- **Information Blue**: 210 75% 55% - Tips, informational callouts
- **Error Red**: 0 70% 50% - Quiz incorrect, errors

### Text Colors
- Dark Mode: 220 15% 95% (primary), 220 15% 70% (secondary), 220 15% 50% (muted)
- Light Mode: 220 25% 15% (primary), 220 15% 35% (secondary), 220 10% 50% (muted)

## Typography

**Font Stack**: 
- **Headings**: Inter (600-700 weights) - Professional, modern, excellent readability
- **Body**: Inter (400-500 weights) - Consistent family for cohesion
- **Monospace**: JetBrains Mono - Code examples, technical content

**Type Scale**:
- Hero/Display: text-5xl to text-6xl (48-60px) - Course landing heroes
- Section Headers: text-3xl to text-4xl (30-36px) - Course sections, dashboard headers
- Card Titles: text-xl to text-2xl (20-24px) - Course cards, module titles
- Body: text-base (16px) - Primary reading content, descriptions
- Small: text-sm (14px) - Metadata, timestamps, secondary info
- Micro: text-xs (12px) - Labels, badges, fine print

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Micro spacing: p-2, gap-2 (tight elements)
- Standard spacing: p-4, gap-4, mb-6 (common components)
- Section spacing: py-12, py-16, py-20 (vertical rhythm)
- Major spacing: py-24, mt-32 (page sections)

**Container Strategy**:
- Page containers: max-w-7xl mx-auto px-4 (main content)
- Course content: max-w-4xl mx-auto (optimal reading/video width)
- Dashboards: max-w-screen-2xl mx-auto (wider for data tables)
- Full-width: w-full (navigation, hero sections)

**Grid Patterns**:
- Course catalog: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Dashboard widgets: grid-cols-1 lg:grid-cols-3 gap-6
- Test prep questions: Single column max-w-3xl
- Course modules: Single column max-w-4xl with sidebar navigation

## Component Library

### Navigation
- **Main Header**: Sticky top navigation with logo, course catalog dropdown, user menu, CTA buttons
- **Course Navigation**: Sidebar for module navigation within LMS (collapsible on mobile)
- **Breadcrumbs**: Show learning path context (Home > Course > Module > Lesson)

### Course Components
- **Course Cards**: Image/icon, title, instructor, duration, price, rating, hover lift effect
- **Progress Indicators**: Linear progress bars with percentage, circular progress for dashboards
- **Video Player**: Custom controls, playback speed, transcript toggle, quality selector
- **Quiz Interface**: Question cards with radio/checkbox options, submit button, instant feedback with explanations
- **Assignment Submission**: File upload zone, text editor for written responses, submission status

### Dashboard Elements
- **Stats Cards**: Enrollment count, completion rate, upcoming deadlines - grid layout
- **Activity Feed**: Recent course activity, quiz results, assignment feedback
- **Course Grid**: Enrolled courses with progress overlay
- **Certificate Display**: Visual certificate cards with download/share options

### Forms & Inputs
- **Enrollment Forms**: Contact details with alternative payment flow
- **Search**: Prominent search bar with course filtering (certification type, format, price)
- **Payment Flow**: Stripe checkout modal with course summary, secure badge

### Content Display
- **PDF Viewer**: Embedded viewer with download option, page navigation
- **Video Lectures**: Theater mode option, timestamp navigation, notes panel
- **Code Blocks**: Syntax highlighted with copy button (for technical courses)

## Visual Treatments

### Course Catalog & Marketing Areas
- **Hero Section**: Full-width with professional imagery (diverse professionals in training/office setting), overlay with headline and dual CTAs (Browse Courses, Learn About On-Site Training)
- **Course Cards**: Subtle shadow, border, hover state with slight elevation and primary color accent
- **Category Badges**: Rounded pills with certification icons, colored by type (PMP=blue, ITIL=green, etc.)

### LMS Interface
- **Lesson View**: Clean, distraction-free with video/content centered, navigation sidebar, progress always visible
- **Quiz Results**: Color-coded answers (green/red), expandable explanations, performance chart
- **Dashboard**: Card-based with data visualization (progress charts, completion timelines)

### Interactions & Microanimations
- **Minimal approach**: Smooth transitions (150-200ms), subtle hover lifts, progress bar animations
- **Focus states**: Clear outline for keyboard navigation throughout LMS
- **Loading states**: Skeleton screens for course content, spinners for actions

## Images

### Required Images:
1. **Hero Image**: Professional training environment - diverse group in modern classroom/workshop setting (bright, aspirational)
2. **Course Category Icons**: Custom or premium iconography for each certification (PMP, CBAP, ITIL, etc.)
3. **Course Thumbnails**: Professional imagery representing each course topic (use stock photos - business people, data visualization, project planning)
4. **Instructor Placeholders**: Professional headshots (use placeholder services initially)
5. **Certificate Templates**: Branded ASPRO certificate designs for download
6. **About/Team Section**: Office environment, team photos (if available)

### Image Placement:
- Hero: Full-width, 60vh height with gradient overlay for text readability
- Course cards: 16:9 aspect ratio thumbnails
- Instructor profiles: Circular avatars (48px standard, 80px on profile pages)
- Dashboard: Data visualization charts (generated), achievement badges

## Key Page Layouts

**Homepage**: Hero → Featured Courses (3-col grid) → Dual Offering Explainer (2-col: On-Site vs Self-Paced) → Course Categories → Trust Signals (certifications, success rate) → CTA

**Course Catalog**: Filter sidebar + course grid (3-col), pagination, sort options

**Course Detail**: Hero with course info → Tabs (Overview, Curriculum, Instructor, Reviews) → Enrollment CTA sticky sidebar

**LMS Interface**: Course sidebar navigation + main content area (video/PDF/quiz) + progress footer

**Student Dashboard**: Stats row → Enrolled Courses grid → Recent Activity → Upcoming Deadlines

**Test Prep**: Question interface with timer → Answer feedback → Score summary → Performance analytics

This design system creates a professional, trustworthy learning platform that balances educational purpose with engaging modern design, suitable for serious professional certification training.