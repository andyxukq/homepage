// Store all publications and heights globally
let allPublications = [];
let isExpanded = false;
let collapsedHeight = null;
let expandedHeight = null;
const isChinese = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
const labelMore = isChinese ? '显示更多' : 'show more';
const labelLess = isChinese ? '收起' : 'show less';

// Render all publications once
function renderAllPublications() {
	const publicationList = document.querySelector('.publication-list');
	if (!publicationList) {
		console.error('Publication list container not found');
		return;
	}
	
	// Clear existing content
	publicationList.innerHTML = '';
	
	// Render all publications
	allPublications.forEach((publication) => {
		const entry = document.createElement('div');
		entry.className = 'publication-entry';
		
		const venue = document.createElement('div');
		venue.className = 'venue';
		venue.textContent = publication.venue;
		
		const title = document.createElement('div');
		title.className = 'title';
		
		const link = document.createElement('a');
		link.href = publication.pdf;
		// Keep the last three words together, so a wrapped title never
		// leaves one or two words alone on its second line
		const words = publication.title.split(' ');
		if (words.length > 5) {
			const tail = document.createElement('span');
			tail.style.whiteSpace = 'nowrap';
			tail.textContent = words.slice(-3).join(' ');
			link.append(words.slice(0, -3).join(' ') + ' ', tail);
		} else {
			link.textContent = publication.title;
		}
		// Open every real paper link in a new tab ("#" marks a paper with no link yet)
		if (publication.pdf && publication.pdf !== '#') {
			link.target = '_blank';
			link.rel = 'noopener';
		}
		
		title.appendChild(link);
		entry.appendChild(venue);
		entry.appendChild(title);
		
		publicationList.appendChild(entry);
	});
	
	// Calculate heights after rendering
	calculateHeights();
}

// Calculate collapsed and expanded heights
function calculateHeights() {
	const publicationList = document.querySelector('.publication-list');
	if (!publicationList) return;
	
	// Calculate expanded height (all publications)
	expandedHeight = publicationList.scrollHeight;
	
	// Calculate collapsed height: the first 8 publications fully visible, cut cleanly (no fade).
	// Measured from positions so it holds for one-line (desktop) and two-line (mobile) entries.
	const entries = publicationList.querySelectorAll('.publication-entry');
	const visibleCount = 9;
	if (entries.length > visibleCount) {
		const listTop = publicationList.getBoundingClientRect().top;
		const last = entries[visibleCount - 1].getBoundingClientRect();
		collapsedHeight = last.bottom - listTop;
	} else {
		// Few publications: collapsed = expanded
		collapsedHeight = expandedHeight;
	}
}

// Toggle between expanded and collapsed view with slide animation
function togglePublications() {
	const publicationList = document.querySelector('.publication-list');
	const fullListLink = document.querySelector('.full-publications-link');

	if (!publicationList) return;

	// Clean up any previous transition listener
	publicationList.removeEventListener('transitionend', handleTransitionEnd);

	if (!isExpanded) {
		// Expand: animate from collapsedHeight -> expandedHeight
		// Remove fade effect
		publicationList.classList.remove('has-fade');
		
		// Start from collapsed height
		publicationList.style.maxHeight = collapsedHeight + 'px';
		// Force reflow
		publicationList.offsetHeight;
		// Animate to expanded height
		publicationList.style.maxHeight = expandedHeight + 'px';

		publicationList.addEventListener('transitionend', handleTransitionEnd);

		function handleTransitionEnd(e) {
			if (e.propertyName !== 'max-height') return;
			publicationList.removeEventListener('transitionend', handleTransitionEnd);
			isExpanded = true;
			if (fullListLink) {
				fullListLink.textContent = labelLess;
			}
		}
	} else {
		// Collapse: animate from expandedHeight -> collapsedHeight
		// Add fade effect
		publicationList.classList.add('has-fade');
		
		// Start from expanded height
		publicationList.style.maxHeight = expandedHeight + 'px';
		// Force reflow
		publicationList.offsetHeight;
		// Animate to collapsed height
		publicationList.style.maxHeight = collapsedHeight + 'px';

		publicationList.addEventListener('transitionend', handleTransitionEnd);

		function handleTransitionEnd(e) {
			if (e.propertyName !== 'max-height') return;
			publicationList.removeEventListener('transitionend', handleTransitionEnd);
			isExpanded = false;
			if (fullListLink) {
				fullListLink.textContent = labelMore;
			}
		}
	}
}

// Load and render publications from JSON file
async function loadPublications() {
	try {
		const response = await fetch('publications.json');
		if (!response.ok) {
			throw new Error('Failed to load publications');
		}
		// Entries marked "homepage": false appear only on the publications page
		allPublications = (await response.json()).filter(pub => pub.homepage !== false);
		
		// Render all publications once
		renderAllPublications();
		
		// Set initial collapsed state with fade
		const publicationList = document.querySelector('.publication-list');
		if (publicationList && collapsedHeight) {
			publicationList.classList.add('has-fade');
			publicationList.style.maxHeight = collapsedHeight + 'px';
		}
		
		// Set up click handler for full publications link
		const fullListLink = document.querySelector('.full-publications-link');
		if (fullListLink) {
			fullListLink.addEventListener('click', function(e) {
				e.preventDefault();
				togglePublications();
			});
		}
	} catch (error) {
		console.error('Error loading publications:', error);
	}
}

// Load publications when DOM is ready
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', loadPublications);
} else {
	loadPublications();
}
