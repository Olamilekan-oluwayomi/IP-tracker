# Frontend Mentor - IP Address Tracker

This is a solution to the [IP address tracker challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/ip-address-tracker-I8-0yYAH0). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- View the optimal layout for each page depending on their device's screen size
- See hover states for all interactive elements on the page
- See their own IP address on the map on the initial page load
- Search for any IP addresses or domains and see the key information and location

### Screenshot

![Design preview for the IP address tracker coding challenge](./preview.jpg)

### Links

- Solution URL: [Frontend Mentor Solution](https://www.frontendmentor.io/solutions)
- Live Site URL: [Live Demo](https://ip-tracker-demo.vercel.app/) *(Please update this with your actual live URL if different)*

## My process

### Built with

- Semantic HTML5 markup
- CSS custom properties
- Flexbox
- Mobile-first workflow
- Vanilla JavaScript
- [LeafletJS](https://leafletjs.com/) - Mapping API
- [IP Geolocation API by IPify](https://geo.ipify.org/) - IP Geolocation API

### What I learned

Working on this project reinforced my knowledge in integrating external APIs into a front-end application. I learned how to fetch data from the IPify API based on user input and simultaneously pass the latitude and longitude coordinates to LeafletJS to render a dynamic, interactive map. 

I also improved my asynchronous JavaScript skills and DOM manipulation, particularly in updating the UI state when a user searches for an IP address or a domain name.

### Continued development

In future projects, I would like to focus on:
- Improving error handling for network requests.
- Exploring frontend frameworks like React or Vue for better state management.
- Adding comprehensive test coverage for API interactions.

### Useful resources

- [LeafletJS Documentation](https://leafletjs.com/reference.html) - This helped me understand how to initialize the map, add markers, and update the view programmatically.
- [IPify API Documentation](https://geo.ipify.org/docs) - Excellent guide on how to structure API requests and interpret the geolocation JSON data.

## Author

- GitHub - [Olamilekan-oluwayomi](https://github.com/Olamilekan-oluwayomi)
- Frontend Mentor - [@Olamilekan-oluwayomi](https://www.frontendmentor.io/profile/Olamilekan-oluwayomi)
