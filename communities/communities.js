const COMMUNITIES_DB_URL = '/data/communities.json';
const ITEMS_PER_PAGE = 12;

let allCommunities = [];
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
    const slug = String(category ?? 'community')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return slug || 'community';
}

function getCommunityDetailUrl(community) {
    if (community.detailUrl) {
        return String(community.detailUrl);
    }
    return `community.html?id=${encodeURIComponent(community.id)}`;
}

function createCommunityCard(community) {
    const categorySlug = getCategorySlug(community.category);
    const editionSummary = `${escapeHtml(community.edition)} | ${escapeHtml(community.versionInfo || 'Vanilla')}`;
    const detailUrl = getCommunityDetailUrl(community);
    const thumbUrl = normalizeAssetPath(community.thumbnail);

    const bannerStyle = thumbUrl
        ? ` style="--card-banner-img: url('${escapeHtml(escapeCssUrl(thumbUrl))}'); background-image: var(--card-banner-img); background-size: cover; background-position: center;"`
        : '';

    const article = document.createElement('article');
    article.className = 'card';
    article.innerHTML = `
        <div class="card-banner ${escapeHtml(categorySlug)}"${bannerStyle}>
            <span class="card-tag tag-community">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#6ed302" aria-hidden="true">
                    <path
                        d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                </svg>${escapeHtml(community.badgeText || 'Community')}
            </span>
            <div class="banner-title">${escapeHtml(community.category || 'Community')}</div>
        </div>
        <div class="card-body">
            <div class="card-title">${escapeHtml(community.name)}</div>
            <ul class="card-details">
                <li>🌐 ${escapeHtml(community.language)}</li>
                <li>⚙️ ${editionSummary}</li>
                <li>🔒 ${escapeHtml(community.access)}</li>
            </ul>
            <div class="f_link">
                <a href="${escapeHtml(detailUrl)}" class="card_button card_button_green">View Community &gt;</a>
            </div>
        </div>
    `;
    return article;
}

function renderPagination(totalPages) {
    const paginationEl = document.getElementById('communitiesPagination');
    if (!paginationEl) return;

    paginationEl.innerHTML = '';
    if (totalPages <= 1) return;

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = '<';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
        currentPage -= 1;
        renderCommunitiesPage();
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
            renderCommunitiesPage();
        });
        paginationEl.appendChild(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.textContent = '>';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        currentPage += 1;
        renderCommunitiesPage();
    });
    paginationEl.appendChild(nextBtn);
}

function renderCommunitiesPage() {
    const grid = document.getElementById('communitiesGrid');
    const status = document.getElementById('communitiesStatus');
    if (!grid) return;

    const totalPages = Math.max(1, Math.ceil(allCommunities.length / ITEMS_PER_PAGE));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = allCommunities.slice(start, start + ITEMS_PER_PAGE);

    grid.innerHTML = '';

    if (pageItems.length === 0) {
        if (status) status.textContent = 'No communities found in data/communities.json.';
        renderPagination(1);
        return;
    }

    if (status) status.textContent = '';

    const fragment = document.createDocumentFragment();
    pageItems.forEach((community) => {
        fragment.appendChild(createCommunityCard(community));
    });
    grid.appendChild(fragment);
    renderPagination(totalPages);
}

async function initCommunitiesPage() {
    const status = document.getElementById('communitiesStatus');
    try {
        const response = await fetch(COMMUNITIES_DB_URL, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        allCommunities = Array.isArray(data) ? data : [];
        renderCommunitiesPage();
    } catch (error) {
        console.error('Failed to load communities:', error);
        if (status) {
            status.textContent = 'Unable to load /data/communities.json';
        }
    }
}

document.addEventListener('DOMContentLoaded', initCommunitiesPage);