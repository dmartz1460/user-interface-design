# Design

> *Good food deserves a destination.*

## Table of Contents

- [Overview](#overview)
- [Problem Framing](#problem-framing)
    - [The Problem](#the-problem)
    - [Design Opportunity](#design-opportunity)
- [Target Users and Personas](#target-users-and-personas)
    - [Persona A --- Independent Food Business](#persona-a-----independent-food-business)
    - [Persona B --- Small Community Food Organization](#persona-b-----small-community-food-organization)
- [User Interview](#user-interview)
    - [Findings](#findings)
    - [Takeaways](#takeaways)
- [Product Principles](#product-principles)
- [Core Product Concept](#core-product-concept)
    - [Business Experience](#business-experience)
    - [Nonprofit Experience](#nonprofit-experience)
    - [Shared Donation Lifecycle](#shared-donation-lifecycle)
    - [Claim Scheduling Deadline](#claim-scheduling-deadline)
- [Business Motivation and Recognition](#business-motivation-and-recognition)
    - [Business Motivations](#business-motivations)
    - [Example Business Impact Panel](#example-business-impact-panel)
- [Matching and Donation Information](#matching-and-donation-information)
    - [Business Listing Fields](#business-listing-fields)
    - [Nonprofit Profile Fields](#nonprofit-profile-fields)
- [Project Scope](#project-scope)
- [Sketches and Mockups](#sketches-and-mockups)
    - [Initial Sketches](#initial-sketches)
    - [Sketches Feedback](#sketches-feedback)
    - [Mockups](#mockups)
    - [Mockup Feedback](#mockup-feedback)

## Overview

`PlatePledge` is a lightweight food-redistribution platform intended to make it easier for local food businesses to donate surplus food and for smaller community organizations to receive and distribute it.

Food waste and food insecurity can exist side by side. Restaurants, bakeries, grocery stores, and other food businesses may have safe, usable surplus food, while food pantries, shelters, and community programs need reliable supplies. PlatePledge aims to reduce the practical and administrative friction between those groups.

The project focuses on two experiences:

1.  **A simple business experience:** make offering surplus food quick, worthwhile, and easy to repeat.
2.  **A practical nonprofit experience:** help smaller organizations find donations they can actually accept, transport, store, and distribute.

PlatePledge is a class-project prototype, not a functioning food-safety, logistics, or donation-processing service.

## Problem Framing

### The Problem

Usable surplus food may go to waste even when nearby organizations could put it to good use. Connecting a potential donor with a recipient is not necessarily enough: both sides have operational constraints.

For a business, donation may compete with the time and attention needed to run daily operations. A complicated listing process, uncertain pickup arrangements, or unclear benefits can make throwing food away feel easier.

For a small nonprofit or community food program, a donation is only useful if it can be collected on time and safely handled. The organization may have limited volunteers, transportation, storage, refrigeration, and administrative capacity.

### Design Opportunity

Explore whether a focused, low-friction interface can make food donation easier to start and sustain---especially for independent businesses and smaller community organizations. While existing solutions for food rescue and surplus redistribution exist, PlatePledge aims to lower the barrier to entry and server smaller local organizations.

## Target Users and Personas

### Persona A --- Independent Food Business

**Example:** An owner or manager of a neighborhood bakery, café, or independent grocery store

**Context:**

- Busy operating environment and competing responsibilities
- Surplus can be unpredictable and time-sensitive
- May not have dedicated sustainability, inventory, or donation staff
- Wants to avoid waste but cannot spend a long time administering each donation

**Needs:**

- Create a listing quickly
- Reuse common donation details
- Know whether a recipient has claimed the food
- Coordinate a clear pickup window
- See that donations make a tangible difference

**Design goal:** Make donating feel nearly as straightforward as recording that surplus exists.

### Persona B --- Small Community Food Organization

**Example:** A volunteer-run neighborhood pantry, church food program, or small community food bank

**Context:**

- Limited volunteer time and transportation
- Storage capacity may be constrained
- May not have refrigeration or freezer space
- Needs vary depending on the people it serves and the supplies already available

**Needs:**
- Find donations that fit its actual capacity
- See food type, quantity, condition, pickup deadline, and handling/storage details
- Avoid claiming donations it cannot collect or distribute
- Coordinate pickup without a complicated process

**Design goal:** Make it easy to identify suitable donations and confidently manage the ones the organization accepts.

## User Interview

### Findings

We sat down an interviewed Shannon, the leader of a small local food pantry at Chester Christian Center. The pantry opens its doors on the last Friday of every month, serving 10 - 20 families from the surrounding rural communities. The pantry has canned goods, bread, frozen food, literature, everyday items, and occasionally produce (season and donation permitting). Visitors are free to browse the items like a supermarket and take as much as they need.

In our interview, Shannon identified several pain points in running the food pantry:

1. The pantry is run completely by unpaid church volunteers. One job of volunteers is to sort donations and check expiration dates. Since most donations come from individuals, many of which are emptying out pantries of decades old items, it is not uncommon to receive many expired and unusable donations. This is time consuming for volunteers, and when many items must be thrown out, leads to little community impact.
2. There are many local businesses that throw out food daily. However, it is difficult and time consuming to cold-call and try to rescue food waste. Businesses often have other priorities or don't have time to individually vet organizations who want to pick up food.
3. Existing solutions for food rescue and redistribution are inaccessible for a smaller nonprofit or have limited participation, making it not worthwhile in a rural area.

### Takeaways

Based on our conversation, we came up with several focus points for PlatePledge:

1. Target businesses with food surplus rather than soliciting donations from individuals. Businesses with large food turnover have fresher food that can minimize the "receiving 20 year old soup" issue.
2. Be the middleman that can vet organizations and nonprofits so for-profits don't have to.
3. Lower the barrier of entry for businesses. Make donating easier than disposing, and provide strong incentives to do so.
4. Be nonprofit led. Once the businesses post their surplus, its up to the nonprofit to find and retrieve what they want. PlatePledge can help ease this process for nonprofits by providing smart matching.

Furthermore, our conversation led to some ideas on how to make donating easier for businesses. Two ideas included:

1. Allow businesses to post general categories of donations, such as "5 lbs. of produce" rather than requiring hyper-specific listings like "5 red peppers, 10 carrots."
2. Create a badge that donators can use, such as on their website or storefront, to showcase their donations and waste reduction, creating positive PR.

## Product Principles

1.  **Low effort for donors.** A business should be able to create a
basic donation listing in a short workflow.
2.  **Useful matches, not just nearby matches.** Food type, quantity,
timing, storage, transport, and recipient needs all matter.
3.  **Recognition should be earned.** Badges and impact figures should
be based on clear, explainable criteria.
4.  **Respect limited capacity.** Never pressure a nonprofit to claim
food it cannot safely or practically handle.
5.  **Make the next step obvious.** Both sides should understand the
donation's current status and what they need to do.
6.  **Be transparent.** Clearly distinguish confirmed facts, estimates,
and simulated prototype data.
7.  **Avoid unnecessary complexity.** Do not add integrations,
automation, or AI simply because they are possible.

## Core Product Concept

PlatePledge has two main user experiences sharing the same donation data.

### Business Experience

A business can:

-   View an overview of active and completed donations.
-   Create a surplus-food listing.
-   Reuse a previous listing or saved template.
-   Set quantity, pickup deadline/window, and pickup instructions.
-   Track whether a donation is available, claimed, scheduled, or completed.
-   View a donation history and impact summary.
-   Earn recognition for meaningful participation.

### Nonprofit Experience

A nonprofit can:

-   Create an organization profile.
-   Describe the food categories it needs.
-   Set collection availability and service area.
-   Specify practical capacity, such as transportation and dry, refrigerated, or frozen storage.
-   Browse suitable available donations.
-   View important donation and pickup details.
-   Claim a donation and coordinate collection.
-   Track upcoming and completed pickups.

### Shared Donation Lifecycle

A simple prototype lifecycle could be:

1.  **Available** --- business has posted the donation.
2.  **Claimed** --- nonprofit has committed to collect it.
3.  **Pickup scheduled** --- pickup details have been agreed upon.
4.  **Collected** --- nonprofit or business confirms collection.
5.  **Completed** --- donation is closed and included in impact reporting.

Businesses can remove an available listing. If a listing has been claimed or scheduled, business removal cancels it and moves it to the nonprofit's pickup history with a Cancelled status.

### Claim Scheduling Deadline

After claiming a donation, the nonprofit has 24 hours to schedule a pickup time. A countdown is shown on the Pickups screen. If no time is scheduled before the deadline, the claim expires automatically and the donation returns to Available so another organization can claim it. A nonprofit may also unclaim an item at any time before collection. For a scheduled pickup, the nonprofit can edit the time or unclaim the donation; unclaiming clears the claim and schedule details.

## Business Motivation and Recognition

Ease is important, but it may not be enough to motivate ongoing participation. PlatePledge should explore a combination of practical value, community recognition, and visible impact.

### Business Motivations

-   **Community reputation:** demonstrate a real commitment to the local community.
-   **Visible recognition:** display earned PlatePledge badges on a business profile or share them externally.
-   **Impact reporting:** see how much food has been donated and how often the business has contributed.
-   **Employee engagement:** give staff a simple, tangible way to participate in a positive community effort.
-   **Operational convenience:** make surplus donation a repeatable process rather than an improvised task.
-   **Public appreciation:** help customers and community members discover businesses that consistently contribute.

### Example Business Impact Panel

A business dashboard might show:

-   **Donations completed:** 12
-   **Food donated:** 185 lb
-   **Community organizations supported:** 3
-   **Current recognition:** Community Contributor
-   **Next milestone:** 3 more completed donations to earn Reliable Partner

## Matching and Donation Information

A donation should be useful and feasible for the recipient, not merely geographically close.

### Business Listing Fields

**Required fields:**

- Food category or item description
- Quantity and unit
- Pickup deadline or available pickup window
- Pickup location
- Basic handling/storage information.

**Optional fields:**

- Photo
- Packaging details
- Allergen or ingredient information
- Preparation or storage notes
- Reusable listing template.

### Nonprofit Profile Fields

-   Organization name and description
-   Service area or pickup radius
-   Food categories needed
-   Food categories the organization can accept
-   Collection days and times
-   Transportation capacity
-   Dry, refrigerated, and frozen storage capacity
-   Relevant handling limitations

## Project Scope

**Business side:**

- Dashboard with active donations and impact summary
- Short "Post surplus food" flow
- One or two reusable listing templates
- Donation status tracking
- Small badge/recognition area

**Nonprofit side:**

- Dashboard with suitable available donations
- Simple needs/capacity profile
- Donation detail view
- Claim and schedule pickup flow
- Upcoming and completed pickups

**Shared:**

- Consistent donation statuses
- A small, realistic seeded dataset

## Sketches and Mockups

### Initial Sketches

Initial sketches can be found in [`initial_sketches.pdf`](/Project3/docs/initial_sketches.pdf). These sketches depicted 9 main screens and popups covering a home page, business dashboard, nonprofit dashboard, and user flows to post and claim donations. Due to limited time for user-centered design and iteration, these sketches were a combination of "sketchy" sketches and more formal vanilla sketches.

### Sketches Feedback

Due to project time constraints, we only presented these sketches to Shannon, the leader of Chester Christian Center Food Pantry who we interviewed earlier. We received several useful pieces of advice, including:

- On the business dashboard, bring some community impact statistics forward so they're not buried behind a menu option. Make it easy for businesses to see their impact and be motivated to continue donating.
- Similarly, bring forward some features of the `Pickups` and `Needs Profile` tabs to the nonprofit dashboard (`Matched Food`).
- Allow businesses and nonprofits to keep track of completed donations/pickups.
- Give businesses a quick and easy way to edit templates.

### Mockups

AI-generated mockups, based on the design documentation of this document and aforementioned sketches, can be found in [`docs/initial_mockups/`](/Project3/docs/initial_mockups/). These mockups were used as a springboard to begin implementation.

### Mockup Feedback

Similar to the sketches, we presented these mockups to Shannon. The feedback was overwhelmingly positive. We received one helpful suggestion:

- Add a way for nonprofits to reschedule, or even cancel, a claimed donation in case something goes wrong and they can no longer accept it/pick it up at the agreed upon time.

This feedback inspired a similar change on the business-side:

- Allow for businesses to rescind donation posts as needed, such as in instances of spoilage.
