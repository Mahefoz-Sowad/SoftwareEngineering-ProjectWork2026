const EVENTS_DB_URL = '/data/events.json';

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

function renderEventDetail(eventItem) {
    const root = document.getElementById('eventDetailRoot');
    if (!root) return;

    document.title = `PlayPals - ${eventItem.name}`;

    const paragraphsHtml = (Array.isArray(eventItem.description) ? eventItem.description : [])
        .map((text) => `<p>${escapeHtml(text)}</p>`)
        .join('');

    const safeUrl = getSafeExternalUrl(eventItem.joinUrl);
    const joinLead = String(eventItem.joinText || 'Join the event Discord at').trim();
    const joinTrail = String(eventItem.joinAfterLink || '');
    const thumbnailSrc = normalizeAssetPath(eventItem.thumbnail);

    const joinLinkHtml = safeUrl
        ? ` <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer"><b><em>${escapeHtml(eventItem.joinLinkLabel || eventItem.joinUrl)}</em></b></a>`
        : '';

    const closingDateRow = eventItem.closingDate
        ? `
            <li>
                <div class="veriable_value">
                    <div class="veriable_side">
                        <p class="veriable"><span>&#11088;</span> Closing date</p>
                    </div>
                    <div class="value_side">
                        <p class="value">${escapeHtml(eventItem.closingDate)}</p>
                    </div>
                </div>
            </li>`
        : '';

    root.innerHTML = `
        <div class="featured_title" id="featured_title">
            <h2>${escapeHtml(eventItem.name)}</h2>
            <p>${escapeHtml(eventItem.tagline || 'A game event')}</p>
        </div>

        <div class="featured_body">
            <section class="featured_welcome">
                <div class="featured_thumbnail">
                    <img src="${escapeHtml(thumbnailSrc)}" alt="${escapeHtml(eventItem.name)} thumbnail">
                    <span class="thumbnail_badge not_green">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="#a855f7" aria-hidden="true">
                            <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
                        </svg> ${escapeHtml(eventItem.badgeText || 'Event')}
                    </span>
                </div>
                <div class="featured_description">
                    ${paragraphsHtml}
                </div>
            </section>

            <section class="featured_info">
                <div class="featured_join_guide">
                    <div class="featured_join_guide_text">
                        <h3>How to Join Event</h3>
                        <p>
                            ${escapeHtml(joinLead)}${joinLinkHtml}${escapeHtml(joinTrail)}
                        </p>
                    </div>
                </div>

                <div class="featured_data">
                    <div class="featured_data_text">
                        <h3>Event Information</h3>
                        <ul class="featured_data_list">
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Category</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(eventItem.category)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Language</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(eventItem.language)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Edition</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(eventItem.edition)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Game version/Mods/<br>Modpacks</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(eventItem.versionInfo)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Access</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(eventItem.access)}</p>
                                    </div>
                                </div>
                            </li>
                            <li>
                                <div class="veriable_value">
                                    <div class="veriable_side">
                                        <p class="veriable"><span>&#11088;</span> Participants</p>
                                    </div>
                                    <div class="value_side">
                                        <p class="value">${escapeHtml(eventItem.participants)}</p>
                                    </div>
                                </div>
                            </li>
                            ${closingDateRow}
                        </ul>
                    </div>
                </div>
            </section>
        </div>

        <div class="featured_ending">
            <div class="featured_disclaimer">
                <a href="#" id="featured_ending_icon" aria-label="Information">i</a>
                <h2>PlayPals only displays listing information and does not host this event.</h2>
            </div>
            <a href="events.html" id="back_btn">Back</a>
        </div>
    `;
}

async function initEventDetailPage() {
    const status = document.getElementById('detailStatus');
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        if (status) status.textContent = 'No event selected.';
        return;
    }

    try {
        const response = await fetch(EVENTS_DB_URL, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const events = await response.json();
        const match = Array.isArray(events)
            ? events.find((item) => item.id === id)
            : null;

        if (!match) {
            if (status) status.textContent = 'Event not found.';
            return;
        }

        renderEventDetail(match);
    } catch (error) {
        console.error('Error loading event detail:', error);
        if (status) {
            status.textContent = 'Unable to load event data. Run via a local web server.';
        }
    }
}

document.addEventListener('DOMContentLoaded', initEventDetailPage);