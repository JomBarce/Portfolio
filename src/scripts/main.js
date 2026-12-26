import { loadPage } from './pages.js';
import HomeView from './graphics/views/homeView.js';
import WorksView from './graphics/views/worksView.js';
import AboutView from './graphics/views/aboutView.js';
import MoreView from './graphics/views/moreView.js';

const canvas = document.getElementById('canvas');
const logo = document.getElementById('logo');
const settingsButton = document.getElementById('settingsBtn');
const hideButton = document.getElementById('hideBtn');
const viewButton = document.getElementById('viewBtn');
const pageContent = document.getElementById('pageContent');
const hamburger = document.getElementById('hamburger');
const settings = document.getElementById('settings');
const closeButton = document.getElementById('closeBtn');
const themeSettings = document.getElementById('themeSettings');
const lightButton = document.getElementById('lightBtn');

let currentView = null;
let currentPage = 'home';

window.addEventListener('DOMContentLoaded', async () => {
    initializeTheme();

    try {
        loadPage('home');

        await switchView('home');

        await new Promise((resolve) =>
            requestAnimationFrame(() =>
                requestAnimationFrame(resolve)
            )
        );
    } catch (error) {
        console.error('Failed to load:', error);
    }
});

// Logo click
logo?.addEventListener('click', () => {
  handlePageSwitch('home');
});

// Navbar buttons
document.querySelectorAll('.navbar-menu button').forEach(button => {
  button.addEventListener('click', () => {
    const page = button.getAttribute('data-page');
    handlePageSwitch(page);
  });
});

// Menu buttons
document.querySelectorAll('.menu button').forEach(button => {
  button.addEventListener('click', () => {
    const page = button.getAttribute('data-page');
    handlePageSwitch(page);
    toggleMenuOverlay();
  });
});

// Hamburger toggle
hamburger?.addEventListener('click', toggleMenuOverlay);

// Theme settings toggle
settingsButton.addEventListener('click', () => {
  settingsButton.classList.toggle('rotate');
  themeSettings.classList.toggle('open');
});

// View toggle
hideButton.addEventListener('click', () => {
  pageContent.style.display = 'none';
  hideButton.style.display = 'none';
  viewButton.style.display = 'block';
});

viewButton.addEventListener('click', () => {
  pageContent.style.display = 'block';
  hideButton.style.display = 'block';
  viewButton.style.display = 'none';
});

lightButton?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark-theme');

    setTheme(isDark ? 'light' : 'dark');
    lightButton.classList.toggle('rotate');
    
    currentView?.refreshTheme();
});

closeButton?.addEventListener('click', () => {
  bgEditOverlay.classList.remove('open');
  themeSettings?.classList.remove('open');
  settingsButton?.classList.remove('hide');
  closeButton?.classList.add('hide');
});

// Switch views
async function switchView(viewName) {
  closeButton?.classList.add('hide');
  
  settingsButton.classList.remove('hide');
  
  if (viewButton.style.display !== 'block'){
    hideButton.style.display = 'block';
    viewButton.style.display = 'none';
  }
  
  if (currentView) await currentView.cleanup();

  const views = {
    home: HomeView,
    works: WorksView,
    about: AboutView,
    more: MoreView
  };

  const ViewClass = views[viewName];
  if (!ViewClass) return;

  currentView = new ViewClass(canvas);
  await currentView.init();
  currentView.animate();
}

// Navigation handler
function handlePageSwitch(page) {
  if (page && currentPage !== page) {
    currentPage = page;
    loadPage(page);
    switchView(page);
  }
}

function setTheme(theme) {
    const root = document.documentElement;

    root.classList.remove('light-theme', 'dark-theme');
    root.classList.add(`${theme}-theme`);

    localStorage.setItem('theme', theme);
}

function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme) {
      setTheme(savedTheme);
      return;
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
}

function toggleMenuOverlay() {
  const overlay = document.getElementById('menuOverlay');
  
  overlay.classList.toggle('open');
  hamburger?.classList.toggle('open');
  logo?.classList.toggle('hide');
  settings?.classList.toggle('hide');
}

// Console message
var consoleSytle = [
  'display: block',
  'padding: 20px',
  'background: var(--bg-color)',
  'font-size: 20px',
  'color: var(--text-color)'
].join(";");

console.log(
  "%cHi! \ud83d\udc4b I'm Jomer Barcenilla!\u{1f604}" +
  "\nWelcome to my code!\u{2699} Let's code and learn together.\u{2328}" +
  "\nCheck out my Repository \u{1f4c1}: https://github.com/JomBarce" +
  "\n\"Anyone can write code that a computer can understand. Great programmers write code that humans can understand.\"",
  consoleSytle
);
