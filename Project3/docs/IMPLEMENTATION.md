# Implementation

## Table of Contents

- [Overview](#overview)
- [Svelte Architecture](#svelte-architecture)
- [Prototype Navigation and Role Selection](#prototype-navigation-and-role-selection)
- [Business Implementation](#business-implementation)
    - [Business Dashboard](#business-dashboard)
    - [Templates](#templates)
    - [Community Impact](#community-impact)
    - [Donation Posting](#donation-posting)
- [Non-Profit Implementation](#non-profit-implementation)
    - [Matched Food](#matched-food)
    - [Pickups](#pickups)
    - [Needs Profile](#needs-profile)
- [Donation Tracking](#donation-tracking)
- [Future Work](#future-work)

## Overview

This document covers the implementation details that reflect the design decisions previously covered in the [design](./DESIGN.md) document. These details include the following:
- prototype navigation and role selection
- business role implementation
- nonprofit role implementation

Future work is also covered in this document.

## Svelte Architecture

This PlatePledge prototype is built using Svelte, JavaScript, HTML, and CSS. The `PlatePledge` component manages navigation between the homepage, nonprofit screens, and business screens. Feature screens, Modals, and helper functions are organized as child components under `src/lib/`. Shared data for donations, the nonprofit needs profile, and business templates is held in a writable Svelte store in `src/lib/backend.js`, initialized from `src/lib/mockData.js`. Changes are shared across screens during a session and reset to the seeded dataset when the page is refreshed.

## Prototype Navigation and Role Selection

The first iteration of the PlatePledge prototype allows a user to navigate between the business and nonprofit roles using the website's homepage. This homepage explains the purpose of the two roles and provides navigation to a role's dashboard. A user can also navigate back to the site's homepage by clicking on the `PlatePledge` logo or the `Logout` buttons at the top of the screen. Both roles share the same prototype dataset which allows a user to view nonprofit and business actions within the same test suite. 

<p align="center">
    <img src="screenshots/homepage.png" width="850px"></img>
</p>

## Business Implementation

To enter the role of a business organization who wants to post surplus food donations, click the `Enter Business Dashboard` button on the homepage. The top ribbon of the business screen contains three navigation tabs to achieve the following goals:
- **Dashboard**: active donation tracking
- **Templates**: create new templates and quickly repost recurring surplus food items
- **Impact & Badges**: community impact information with concrete donation metrics

### Business Dashboard

At first glance, the dashboard displays a list of active donations and their current statuses, Community Impact summary, and buttons to create a new donation listing or repost a previous listing. 

When a nonprofit adds an optional volunteer pickup note while scheduling, the note appears on the business donation card to support handoff coordination. It is not repeated on the nonprofit Pickups card.

Businesses can remove available listings after confirmation. Removing a claimed or scheduled listing cancels it and records it in the nonprofit's Completed Pickups history with a red Cancelled status. For scheduled donations, either the nonprofit or business can confirm collection; the shared status advances to Collected for both sides.

<p align="center">
    <img src="screenshots/business_dashboard.png" width="850px"></img>
</p>

### Templates

The goal of `Templates` for the business role is to allow businesses to quickly repost recurring surplus food items. As a result, donation posting effort is reduced. A business user has the option to quickly post a listing from this screen, create a template, edit a template, or delete a template. If the user needs to modify any of the template information before posting such as pickup time or quantity, the user may do so without modifying the template. Businesses can also track template usage which may also provide insight to a business' surplus profile.

<p align="center">
    <img src="screenshots/business_templates.png" width="850px"></img>
</p>

### Community Impact

The `Impact & Badges` tab is designed to provide concrete donation metrics and a community impact profile to incentivize donation participation. 

Businesses may market their `Community Impact and Recognition` profile to consumers on their website or storefront using the `Recognition Progress` feature. It's is a donation incentive that businesses can use to earn `Shareable Partner Badges`. `Donations` are tracked with each completed donation along with a `Food Rescued` metric to track diverted waste in pounds of food. Businesses can also track the number of nonprofits they interact with using the `Partners` metric.

<p align="center">
    <img src="screenshots/business_impact.png" width="850px"></img>
</p>

### Donation Posting

Posting a new donation listing is as simple as clicking on the `Post Surplus Food` button at the top of the dashboard screen. Users can select the following options for the listing:
- **Auto-fill from Template:** option to auto-fill listing with a saved template
- **Food / Produce Match Tag:** tag used to match nonprofit needs with a donation listing
- **Item Description:** short description of included items
- **Quantity:** item quantity in lbs, selectable via increment/decrement arrows or typable
- **Pickup Date:** day of pickup
- **Pickup Timeslot:** 2-hr pickup window
- **Handling / Storage:** recommended handling and storage flags set by the business
- **Pickup Location:** location set by the business to indicate where the nonprofit should pickup the items
- **Optional Notes:** additional information regarding the listing
- **Save as Template Option:** checkbox to save posting as a template

Users also have the option to either cancel or publish the final listing.

<p align="center">
    <img src="screenshots/component_post.png" width="450px"></img>
</p>

## Non-Profit Implementation

To enter the Non-Profit section of the application, a user that wants to claim surplus food from a business, click `Enter Nonprofit Dashboard` from the home screen. The header of the Nonprofit landing page contains three tabs:
- **Matched Food**: shows nearby posted donations that match with the non-profit's needs profile
- **Pickups**: list of completed pickups, and a window to manage upcoming pickups
- **Needs Profile**: selection box for desired food types, used by the matching process

### Matched Food

At first glance, the dashboard displays a list of nearby matched food donations, with a `Review & Claim` button attached to each item. Clicking this button brings up a window with more details and the option to schedule a pickup. This screen also displays upcoming pickups and active needs, pulling basic information from the other two tabs. 

<p align="center">
    <img src="screenshots/nonprofit_dashboard.png" width="850px"></img>
</p>
<p align="center">
    <img src="screenshots/component_claim.png" width="450px"></img>
</p>

### Pickups

The `Pickups` tab shows a list of all donations currently in the claim process for the non-profit. Each donation shows it's status and includes a button to move that donation into the next stage of the claim process. Once an item has been claimed, the non-profit must schedule a time for pickup. After pickup, the non-profit is asked to confirm the collection before marking that claim as complete, which moves the item down to the Completed Pickups list at the bottom of the page. 

After claiming, the pickup tile displays a red 24-hour countdown to schedule a pickup. If the countdown expires, the shared donation store releases the claim and returns the donation to Available. Before collection, the nonprofit can unclaim a donation after confirming; this returns the listing to Available and clears its scheduled time and volunteer note. For scheduled pickups, the nonprofit can also edit the pickup time, confirm collection, or confirm an unclaim. Business-removed claimed or scheduled pickups move out of Upcoming Pickups and appear in Completed Pickups with a red Cancelled status.

Business listings define a two-hour pickup window. Nonprofits choose one of four 30-minute arrival slots within that window.

<p align="center">
    <img src="screenshots/nonprofit_pickups.png" width="850px"></img>
</p>

### Needs Profile

The `Needs Profile` tab lets a nonprofit describe the food its pantry can use by selecting produce categories and staples, adding custom food needs, and entering its pantry distribution day and capacity. A live preview shows available business listings that match the current selections. Saving the profile updates the shared data used by the Matched Food screen; custom needs are matched against listing titles and categories.

<p align="center">
    <img src="screenshots/nonprofit_needsprofile.png" width="850px"></img>
</p>



## Donation Tracking

To alleviate communication overhead between the business and nonprofit associated with a donation, a five-step donation process tracks each donation from the time it is listed to the final acknowledgement of completion from either the business or nonprofit. These steps are the following:

| Step | Completion Metric |
| ---- | ----------------- |
| Available | Business publishes a listing |
| Claimed | Nonprofit clicks `Review & Claim` and confirms claim |
| Pickup Scheduled | Nonprofit clicks `Schedule Pickup Time` and confirms time |
| Collected | Nonprofit or business clicks `Confirm Collection` |
| Completed | Business clicks `Close out Donation` or Nonprofit clicks `Mark Completed` |

Rather than being marked as `Completed`, a donation may also be marked as `Cancelled`. This can only occur if a nonprofit had claimed a donation that the business later removed.

## Future Work

The primary features that do not yet exist in the first iteration of the PlatePledge prototype are a login screen and an account creation feature. The final prototype would allow the login page to automatically distinguish between a business or a nonprofit account using the profile's role flag. This role flag would be set when a user creates either a business or nonprofit account. In addition to the role flag, a user would have the ability to fill various profile parameters such as the following:
- Name of nonprofit or business
- Location of the nonprofit or business (used to distance filtering purposes)
- Initial Needs Profile for a nonprofit

Additional future work could include, but is not limited to:
- Adding an interactive map for nonprofits to more easily browse local donation matches
- Adding a proper backend for scalability and refresh-persistence
- More detailed badges and clear business incentives
- More targeted business-side UI/UX research
