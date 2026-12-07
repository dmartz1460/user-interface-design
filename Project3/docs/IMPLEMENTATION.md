# Implementation

## Table of Contents

- [Overview](#overview)
- [Svelte Architecture](#svelte-architecture)
- [Prototype Navigation and Role Selection](#prototype-navigation-and-role-selection)
- [Business Implementation](#business-implementation)
- [Non-Profit Implementation](#non-profit-implementation)
- [Future Work](#future-work)

## Overview

This document covers the implementation details that reflect the design decisions previously covered in the [design](./DESIGN.md) document. These details include the following:
- prototype navigation and role selection
- business role implementation
- nonprofit role implementation

Future work and the role of AI is also covered in this document.

## Svelte Architecture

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

At first glance, the dashboard displays a list of active donations and their current statuses, Community Impact summary, and buttons to create a new donation listing or repost a previous listing. 

<p align="center">
    <img src="screenshots/business_dashboard.png" width="850px"></img>
</p>

The goal of `Templates` for the business role is to allow businesses to quickly repost recurring surplus food items. As a result, donation posting effort is reduced. A business user has the option to quickly post a listing from this screen, create a template, edit a template, or delete a template. If the user needs to modify any of the template information before posting such as pickup time or quantity, the user may do so without modifying the template. Businesses can also track template usage which may also provide insight to a business' surplus profile.

<p align="center">
    <img src="screenshots/business_templates.png" width="850px"></img>
</p>

The `Impact & Badges` tab is designed to provide concrete donation metrics and a community impact profile to incentivize donation participation. 

Businesses may market their `Community Impact and Recognition` profile to consumers on their website or storefront using the `Recognition Progress` feature. It's is a donation incentive that businesses can use to earn `Shareable Partner Badges`. `Donations` are tracked with each completed donation along with a `Food Rescued` metric to track diverted waste in pounds of food. Businesses can also track the number of nonprofits they interact with using the `Partners` metric.

<p align="center">
    <img src="screenshots/business_impact.png" width="850px"></img>
</p>

Posting a new donation listing is as simple as clicking on the `Post Surplus Food` button at the top of the dashboard screen. 

<p align="center">
    <img src="screenshots/component_post.png" width="450px"></img>
</p>

## Non-Profit Implementation

## Future Work

## Role of AI

