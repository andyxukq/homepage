/**
 * Renders the full publications list on the publications page from publications.json.
 * Each entry shows: title (linked to PDF), authors, venue, venueFull.
 */
const authorLinks = {
	'Zhenghang Ren': 'https://home.cse.ust.hk/~zrenak/',
	'Kai Chen': 'https://home.cse.ust.hk/~kaichen/',
	'Junxue Zhang': 'https://snowzjx.me/',
	'Di Chai': 'https://di-chai.github.io/',
	'Binhang Yuan': 'https://binhangyuan.github.io/',
	'Yilun Jin': 'https://kl4805.github.io/',
	'Han Tian': 'https://tianhan4.github.io/',
	'Fan Lai': 'https://www.fanlai.me/',
	'Hao Wang': 'https://whwh1996.github.io/',
	'Wenxue Li': 'https://leewxgit.github.io/index.html',
	'Xinyang Huang': 'https://huangxy-minel.github.io/',
	'Xinyu Yang': 'https://xinyu-yang.github.io/',
	'Yifan Sui': 'https://wisley1998.github.io/',
	'Junyan Cheng': 'https://junyan.ch/'
};

async function renderPublicationsPage() {
	const container = document.querySelector('.publication-list');
	if (!container) return;
	// Entries marked "journal" or "arxiv" go to their own sections below the main list
	const groups = {
		journal: [document.querySelector('.journal-list'), document.querySelector('.journal-heading')],
		arxiv: [document.querySelector('.arxiv-list'), document.querySelector('.arxiv-heading')]
	};

	try {
		const response = await fetch('publications.json');
		if (!response.ok) throw new Error('Failed to load publications');
		const publications = await response.json();

		publications.forEach((pub) => {
			const entry = document.createElement('div');
			entry.className = 'publication-entry';

			const venueLine = document.createElement('div');
			venueLine.className = 'venue';
			if (pub.venueFull) {
				venueLine.appendChild(document.createTextNode(pub.venue + '   '));
				const venueFull = document.createElement('span');
				venueFull.className = 'venue-full';
				venueFull.textContent = pub.venueFull;
				venueLine.appendChild(venueFull);
			} else {
				venueLine.textContent = pub.venue;
			}
			entry.appendChild(venueLine);

			const title = document.createElement('div');
			title.className = 'title';
			const link = document.createElement('a');
			link.href = pub.pdf;
			link.textContent = pub.title;
			link.rel = pub.pdf.startsWith('http') ? 'noopener noreferrer' : 'noopener';
			if (pub.pdf && pub.pdf !== '#') link.target = '_blank';
			title.appendChild(link);
			entry.appendChild(title);

			const authors = document.createElement('div');
			authors.className = 'authors';
			authors.textContent = pub.authors;
			// Names listed in "unlinkedAuthors" are different people who share a name in authorLinks
			if (pub.unlinkedAuthors) authors.dataset.unlinked = pub.unlinkedAuthors.join('|');
			// "authorLinks" on an entry overrides the shared table for that paper only (same name, different person)
			if (pub.authorLinks) authors.dataset.links = JSON.stringify(pub.authorLinks);
			entry.appendChild(authors);


			const [groupList, groupHeading] = groups[pub.journal ? 'journal' : pub.arxiv ? 'arxiv' : ''] || [];
			if (groupList) {
				groupList.appendChild(entry);
				if (groupHeading) groupHeading.hidden = false;
			} else {
				container.appendChild(entry);
			}
		});
	} catch (err) {
		console.error('Error loading publications:', err);
		container.innerHTML = '<p class="publication-entry">Unable to load publications.</p>';
	}

	numberEntries();
	processAuthorLinks();
}

// Number each section on its own, newest entry highest; the number sits at the right end of the venue line
function numberEntries() {
	document.querySelectorAll('.publication-list').forEach((list) => {
		const entries = list.querySelectorAll('.publication-entry .venue');
		entries.forEach((venue, i) => {
			const num = document.createElement('span');
			num.className = 'pub-num';
			num.textContent = entries.length - i;
			venue.prepend(num);
		});
	});
}

function processAuthorLinks() {
	const elements = document.querySelectorAll('.authors');
	const selfName = 'Kaiqiang Xu';
	
	elements.forEach(element => {
		let content = element.innerHTML;
		// Bold + underline for self
		const selfRegex = new RegExp(`\\b${selfName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
		content = content.replace(selfRegex, `<span class="author-self">${selfName}</span>`);
		// Links for other authors
		const unlinked = (element.dataset.unlinked || '').split('|');
		const overrides = element.dataset.links ? JSON.parse(element.dataset.links) : {};
		Object.entries({ ...authorLinks, ...overrides }).forEach(([name, url]) => {
			if (unlinked.includes(name)) return;
			const regex = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
			content = content.replace(regex, `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`);
		});
		element.innerHTML = content;
	});
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', renderPublicationsPage);
} else {
	renderPublicationsPage();
}
