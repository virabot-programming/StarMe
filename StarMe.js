/**
 * StarMe - GitHub Repository Auto-Starrer
 *
 * Target: virabot-programming
 * Author: ViraBot Programming
 *
 * Run in the browser developer console on github.com.
 *
 * Warning:
 * This script depends on GitHub's HTML structure.
 * It may require updates when GitHub changes its interface.
 */

(async () => {
    "use strict";

    const CONFIG = {
        username: "virabot-programming",
        pageDelay: 1500,
        starDelay: 3000,
        maxPages: 100
    };

    if (location.hostname !== "github.com") {
        console.error("Please open github.com first.");
        return;
    }

    if (window.starMeRunning) {
        console.warn("StarMe is already running.");
        return;
    }

    window.starMeRunning = true;
    window.starMeStop = false;

    const sleep = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

    const stats = {
        found: 0,
        starred: 0,
        skipped: 0,
        failed: 0
    };

    const parser = new DOMParser();

    function log(message) {
        console.log(`[StarMe] ${message}`);
    }

    async function getPage(path) {
        const response = await fetch(path, {
            credentials: "same-origin",
            headers: {
                Accept: "text/html"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return parser.parseFromString(
            await response.text(),
            "text/html"
        );
    }

    function getRepositoryName(link) {
        const url = new URL(link.href);

        if (url.origin !== location.origin) {
            return null;
        }

        const parts = url.pathname
            .split("/")
            .filter(Boolean);

        if (parts.length !== 2) {
            return null;
        }

        if (
            parts[0].toLowerCase() !==
            CONFIG.username.toLowerCase()
        ) {
            return null;
        }

        return parts.join("/");
    }

    async function discoverRepositories() {
        const repositories = new Set();

        for (
            let page = 1;
            page <= CONFIG.maxPages;
            page++
        ) {
            if (window.starMeStop) break;

            const path =
                `/${CONFIG.username}?tab=repositories&page=${page}`;

            log(`Scanning page ${page}...`);

            const documentPage = await getPage(path);

            const items = [
                ...documentPage.querySelectorAll(
                    "#user-repositories-list li"
                )
            ];

            if (items.length === 0) {
                log("No more repository entries found.");
                break;
            }

            let added = 0;

            for (const item of items) {
                const links = [
                    ...item.querySelectorAll("a[href]")
                ];

                for (const link of links) {
                    const name = getRepositoryName(link);

                    if (!name) continue;

                    if (!repositories.has(name)) {
                        repositories.add(name);
                        added++;
                    }

                    break;
                }
            }

            log(
                `Page ${page}: ${added} new repositories discovered.`
            );

            if (added === 0) {
                break;
            }

            await sleep(CONFIG.pageDelay);
        }

        return [...repositories];
    }

    function findStarForm(doc, action) {
        return [...doc.querySelectorAll("form")]
            .find(form => {
                const url = new URL(form.action);

                return (
                    url.origin === location.origin &&
                    url.pathname.endsWith(`/${action}`)
                );
            });
    }

    async function starRepository(repo) {
        const path = `/${repo}`;

        const doc = await getPage(path);

        const unstarForm = findStarForm(
            doc,
            "unstar"
        );

        if (unstarForm) {
            return "skipped";
        }

        const starForm = findStarForm(
            doc,
            "star"
        );

        if (!starForm) {
            throw new Error(
                "Star form was not found."
            );
        }

        const response = await fetch(starForm.action, {
            method: starForm.method || "POST",
            credentials: "same-origin",
            body: new FormData(starForm),
            redirect: "follow"
        });

        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}`
            );
        }

        const verificationPage = await getPage(path);

        const verified = findStarForm(
            verificationPage,
            "unstar"
        );

        if (!verified) {
            throw new Error(
                "Star operation could not be verified."
            );
        }

        return "starred";
    }

    try {
        log("================================");
        log("StarMe Advanced Console");
        log("================================");

        log(`Target: ${CONFIG.username}`);

        const repositories =
            await discoverRepositories();

        stats.found = repositories.length;

        log(
            `Total repositories found: ${stats.found}`
        );

        if (repositories.length === 0) {
            log("No repositories were discovered.");
            return;
        }

        for (const repo of repositories) {
            if (window.starMeStop) {
                log("Operation stopped by user.");
                break;
            }

            try {
                const result =
                    await starRepository(repo);

                if (result === "starred") {
                    stats.starred++;

                    log(`STARRED: ${repo}`);
                } else {
                    stats.skipped++;

                    log(`ALREADY STARRED: ${repo}`);
                }

            } catch (error) {
                stats.failed++;

                console.error(
                    `[StarMe] FAILED: ${repo}`,
                    error.message
                );

                if (
                    /HTTP (403|429)/.test(error.message)
                ) {
                    log(
                        "Rate limit or access restriction detected."
                    );

                    log("Stopping to avoid further requests.");
                    break;
                }
            }

            await sleep(CONFIG.starDelay);
        }

    } catch (error) {
        console.error(
            "[StarMe] Fatal error:",
            error
        );

    } finally {
        window.starMeRunning = false;

        log("================================");
        log("Operation Summary");
        log("================================");

        console.table(stats);

        log("StarMe finished.");
    }
})();
