const COMMUNITIES_DB_URL = '/data/communities.json';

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

function getSafeExternalUrl(url) {
    const trimmed = String(url ?? '').trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : '#';
}

function renderCommunityDetail(community) {
    const root = document.getElementById('communityDetailRoot');
    if (!root) return;

    document.title = `PlayPals - ${community.name}`;

    const paragraphsHtml = (Array.isArray(community.description) ? community.description : [])
        .map((text) => `<p>${escapeHtml(text)}</p>`)
        .join('');

    const safeUrl = getSafeExternalUrl(community.joinUrl);
    const joinLead = String(community.joinText || 'Join via community Discord:').trim();
    const joinTrail = String(community.joinAfterLink || '');
    const isPurple = community.badgeVariant === 'purple';
    const badgeVariant = isPurple ? 'not_green' : 'green';
    const iconColor = isPurple ? '#a855f7' : '#6ed302';
    const thumbnailSrc = normalizeAssetPath(community.thumbnail);

    const joinLinkHtml = safeUrl
        ? ` <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer"><b><em>${escapeHtml(community.joinLinkLabel || community.joinUrl)}</em></b></a>`
        : '';

    root.innerHTML = `
        <div class="featured_title" id="featured_title">
            <h2>${escapeHtml(community.name)}</h2>
            <p>${escapeHtml(community.tagline || '')}</p>
        </div>

        <div class="featured_body">
            <section class="featured_welcome">
                <div class="featured_thumbnail">
                    <img src="${escapeHtml(thumbnailSrc)}" alt="${escapeHtml(community.name)} thumbnail">
                    <span class="thumbnail_badge ${badgeVariant}">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="${iconColor}" aria-hidden="true">
                            <path
                                d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                        </svg> ${escapeHtml(community.badgeText || 'Community')}
                    </span>
                </div>
                <div class="featured_description">
                    ${paragraphsHtml}
                </div>
            </section>

            <section class="featured_info">
                <div class="featured_join_guide">
                    <div class="featured_join_guide_text">
                        <h3>How to Join Community</h3>
                        <p>
                            ${escapeHtml(joinLead)}${joinLinkHtml}${escapeHtml(joinTrail)}
                        </p>
                    </div>
                </div>

                <div class="featured_data">
                    <div class="featured_data_text">
                        <h3>Community Information</h3>
                        <ul class="featured_data_list">
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Category</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(community.category)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Language</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(community.language)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Edition</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(community.edition)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Game version/Mods/<br>Modpacks</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(community.versionInfo)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Access</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(community.access)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Participants</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(community.participants)}</p>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>

        <div class="featured_ending">
            <div class="featured_disclaimer">
                <a href="#" id="featured_ending_icon" aria-label="Information">i</a>
                <h2>PlayPals only displays listing information and does not host this community.</h2>
            </div>
            <a href="communities.html" id="back_btn">Back</a>
        </div>
    `;
}

async function initCommunityDetailPage() {
    const status = document.getElementById('detailStatus');
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        if (status) status.textContent = 'No community selected.';
        return;
    }

    try {
        const response = await fetch(COMMUNITIES_DB_URL, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const communities = await response.json();
        const match = Array.isArray(communities)
            ? communities.find((item) => item.id === id)
            : null;

        if (!match) {
            if (status) status.textContent = 'Community not found.';
            return;
        }

        renderCommunityDetail(match);
    } catch (error) {
        console.error('Error loading community detail:', error);
        if (status) {
            status.textContent = 'Unable to load community data. Run via a local web server.';
        }
    }
}

document.addEventListener('DOMContentLoaded', initCommunityDetailPage);