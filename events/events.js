const EVENTS_DB_URL = '/data/events.json';
const ITEMS_PER_PAGE = 12;

let allEvents = [];
let currentPage = 1;

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeAssetPath(path) {
    const trimmed = String(path ?? '').trim();
    if (!trimmed) return '';
    if (/^(https?:\/\/|\/)/i.test(trimmed)) return trimmed;
    return `/${trimmed.replace(/^\.\//, '')}`;
}

function escapeCssUrl(url) {
    return String(url ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n|\r|\f/g, '');
}

function getCategorySlug(category) {
    const slug = String(category ?? 'event')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return slug || 'event';
}

function getEventDetailUrl(eventItem) {
    if (eventItem.detailUrl) {
        return String(eventItem.detailUrl);
    }
    return `event.html?id=${encodeURIComponent(eventItem.id)}`;
}

function createEventCard(eventItem) {
    const categorySlug = getCategorySlug(eventItem.category);
    const editionSummary = `${escapeHtml(eventItem.edition)} | ${escapeHtml(eventItem.versionInfo || 'Vanilla')}`;
    const detailUrl = getEventDetailUrl(eventItem);
    const thumbUrl = normalizeAssetPath(eventItem.thumbnail);

    const hasThumbAttr = thumbUrl ? ' data-has-thumb="true"' : '';
    const bannerStyle = thumbUrl
        ? ` style="--card-banner-img: url('${escapeHtml(escapeCssUrl(thumbUrl))}'); background-image: var(--card-banner-img); background-size: cover; background-position: center;"`
        : '';

    const article = document.createElement('article');
    article.className = 'card';
    article.innerHTML = `
        <div class="card-banner ${escapeHtml(categorySlug)}"${hasThumbAttr}${bannerStyle}>
            <span class="card-tag tag-event">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#a855f7" aria-hidden="true">
                    <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
                </svg>${escapeHtml(eventItem.badgeText || 'Event')}
            </span>
            <div class="banner-title">${escapeHtml(eventItem.category || 'Event')}</div>
        </div>
        <div class="card-body">
            <div class="card-title">${escapeHtml(eventItem.name)}</div>
            <ul class="card-details">
                <li>🌐 ${escapeHtml(eventItem.language)}</li>
                <li>⚙️ ${editionSummary}</li>
                <li>🔒 ${escapeHtml(eventItem.access)}</li>
            </ul>
            <div class="f_link">
                <a href="${escapeHtml(detailUrl)}" class="card_button card_button_purple">View Event &gt;</a>
            </div>
        </div>
    `;
    return article;
}

function renderPagination(totalPages) {
    const paginationEl = document.getElementById('eventsPagination');
    if (!paginationEl) return;

    paginationEl.innerHTML = '';
    if (totalPages <= 1) return;

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = '<';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
        currentPage -= 1;
        renderEventsPage();
    });
    paginationEl.appendChild(prevBtn);

    for (let page = 1; page <= totalPages; page += 1) {
        const pageBtn = document.createElement('button');
        pageBtn.type = 'button';
        pageBtn.textContent = String(page);
        if (page === currentPage) {
            pageBtn.classList.add('active');
            pageBtn.setAttribute('aria-current', 'page');
        }
        pageBtn.addEventListener('click', () => {
            currentPage = page;
            renderEventsPage();
        });
        paginationEl.appendChild(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.textContent = '>';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        currentPage += 1;
        renderEventsPage();
    });
    paginationEl.appendChild(nextBtn);
}

function renderEventsPage() {
    const grid = document.getElementById('eventsGrid');
    const status = document.getElementById('eventsStatus');
    if (!grid) return;

    const totalPages = Math.max(1, Math.ceil(allEvents.length / ITEMS_PER_PAGE));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = allEvents.slice(start, start + ITEMS_PER_PAGE);

    grid.innerHTML = '';

    if (pageItems.length === 0) {
        if (status) status.textContent = 'No events found in data/events.json.';
        renderPagination(1);
        return;
    }

    if (status) status.textContent = '';

    const fragment = document.createDocumentFragment();
    pageItems.forEach((eventItem) => {
        fragment.appendChild(createEventCard(eventItem));
    });
    grid.appendChild(fragment);
    renderPagination(totalPages);
}

async function initEventsPage() {
    const status = document.getElementById('eventsStatus');
    try {
        const response = await fetch(EVENTS_DB_URL, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        allEvents = Array.isArray(data) ? data : [];
        renderEventsPage();
    } catch (error) {
        console.error('Failed to load events:', error);
        if (status) {
            status.textContent = 'Unable to load /data/events.json';
        }
    }
}

document.addEventListener('DOMContentLoaded', initEventsPage);