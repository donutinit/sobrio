/**
 * Dark Reader v4.9.135
 * https://darkreader.org/
 */

(function (global, factory) {
    typeof exports === "object" && typeof module !== "undefined"
        ? factory(exports)
        : typeof define === "function" && define.amd
          ? define(["exports"], factory)
          : ((global =
                typeof globalThis !== "undefined"
                    ? globalThis
                    : global || self),
            factory((global.DarkReader = {})));
})(this, function (exports) {
    "use strict";

    var MessageTypeUItoBG;
    (function (MessageTypeUItoBG) {
        MessageTypeUItoBG["GET_DATA"] = "ui-bg-get-data";
        MessageTypeUItoBG["GET_DEVTOOLS_DATA"] = "ui-bg-get-devtools-data";
        MessageTypeUItoBG["SUBSCRIBE_TO_CHANGES"] =
            "ui-bg-subscribe-to-changes";
        MessageTypeUItoBG["UNSUBSCRIBE_FROM_CHANGES"] =
            "ui-bg-unsubscribe-from-changes";
        MessageTypeUItoBG["CHANGE_SETTINGS"] = "ui-bg-change-settings";
        MessageTypeUItoBG["SET_THEME"] = "ui-bg-set-theme";
        MessageTypeUItoBG["TOGGLE_ACTIVE_TAB"] = "ui-bg-toggle-active-tab";
        MessageTypeUItoBG["MARK_NEWS_AS_READ"] = "ui-bg-mark-news-as-read";
        MessageTypeUItoBG["MARK_NEWS_AS_DISPLAYED"] =
            "ui-bg-mark-news-as-displayed";
        MessageTypeUItoBG["LOAD_CONFIG"] = "ui-bg-load-config";
        MessageTypeUItoBG["APPLY_DEV_FIXES"] = "ui-bg-apply-dev-fixes";
        MessageTypeUItoBG["RESET_DEV_FIXES"] = "ui-bg-reset-dev-fixes";
        MessageTypeUItoBG["START_ACTIVATION"] = "ui-bg-start-activation";
        MessageTypeUItoBG["RESET_ACTIVATION"] = "ui-bg-reset-activation";
        MessageTypeUItoBG["COLOR_SCHEME_CHANGE"] = "ui-bg-color-scheme-change";
        MessageTypeUItoBG["HIDE_HIGHLIGHTS"] = "ui-bg-hide-highlights";
    })(MessageTypeUItoBG || (MessageTypeUItoBG = {}));
    var MessageTypeBGtoUI;
    (function (MessageTypeBGtoUI) {
        MessageTypeBGtoUI["CHANGES"] = "bg-ui-changes";
    })(MessageTypeBGtoUI || (MessageTypeBGtoUI = {}));
    var DebugMessageTypeBGtoUI;
    (function (DebugMessageTypeBGtoUI) {
        DebugMessageTypeBGtoUI["CSS_UPDATE"] = "debug-bg-ui-css-update";
        DebugMessageTypeBGtoUI["UPDATE"] = "debug-bg-ui-update";
    })(DebugMessageTypeBGtoUI || (DebugMessageTypeBGtoUI = {}));
    var MessageTypeBGtoCS;
    (function (MessageTypeBGtoCS) {
        MessageTypeBGtoCS["ADD_CSS_FILTER"] = "bg-cs-add-css-filter";
        MessageTypeBGtoCS["ADD_DYNAMIC_THEME"] = "bg-cs-add-dynamic-theme";
        MessageTypeBGtoCS["ADD_STATIC_THEME"] = "bg-cs-add-static-theme";
        MessageTypeBGtoCS["ADD_SVG_FILTER"] = "bg-cs-add-svg-filter";
        MessageTypeBGtoCS["CLEAN_UP"] = "bg-cs-clean-up";
        MessageTypeBGtoCS["FETCH_RESPONSE"] = "bg-cs-fetch-response";
        MessageTypeBGtoCS["UNSUPPORTED_SENDER"] = "bg-cs-unsupported-sender";
    })(MessageTypeBGtoCS || (MessageTypeBGtoCS = {}));
    var DebugMessageTypeBGtoCS;
    (function (DebugMessageTypeBGtoCS) {
        DebugMessageTypeBGtoCS["RELOAD"] = "debug-bg-cs-reload";
    })(DebugMessageTypeBGtoCS || (DebugMessageTypeBGtoCS = {}));
    var MessageTypeCStoBG;
    (function (MessageTypeCStoBG) {
        MessageTypeCStoBG["COLOR_SCHEME_CHANGE"] = "cs-bg-color-scheme-change";
        MessageTypeCStoBG["DARK_THEME_DETECTED"] = "cs-bg-dark-theme-detected";
        MessageTypeCStoBG["DARK_THEME_NOT_DETECTED"] =
            "cs-bg-dark-theme-not-detected";
        MessageTypeCStoBG["FETCH"] = "cs-bg-fetch";
        MessageTypeCStoBG["DOCUMENT_CONNECT"] = "cs-bg-document-connect";
        MessageTypeCStoBG["DOCUMENT_FORGET"] = "cs-bg-document-forget";
        MessageTypeCStoBG["DOCUMENT_FREEZE"] = "cs-bg-document-freeze";
        MessageTypeCStoBG["DOCUMENT_RESUME"] = "cs-bg-document-resume";
    })(MessageTypeCStoBG || (MessageTypeCStoBG = {}));
    var DebugMessageTypeCStoBG;
    (function (DebugMessageTypeCStoBG) {
        DebugMessageTypeCStoBG["LOG"] = "debug-cs-bg-log";
    })(DebugMessageTypeCStoBG || (DebugMessageTypeCStoBG = {}));
    var MessageTypeCStoUI;
    (function (MessageTypeCStoUI) {
        MessageTypeCStoUI["EXPORT_CSS_RESPONSE"] = "cs-ui-export-css-response";
    })(MessageTypeCStoUI || (MessageTypeCStoUI = {}));
    var MessageTypeUItoCS;
    (function (MessageTypeUItoCS) {
        MessageTypeUItoCS["EXPORT_CSS"] = "ui-cs-export-css";
    })(MessageTypeUItoCS || (MessageTypeUItoCS = {}));

    const isNavigatorDefined = typeof navigator !== "undefined";
    const userAgent = isNavigatorDefined
        ? navigator.userAgentData &&
          Array.isArray(navigator.userAgentData.brands)
            ? navigator.userAgentData.brands
                  .map(
                      (brand) => `${brand.brand.toLowerCase()} ${brand.version}`
                  )
                  .join(" ")
            : navigator.userAgent.toLowerCase()
        : "some useragent";
    const platform = isNavigatorDefined
        ? navigator.userAgentData &&
          typeof navigator.userAgentData.platform === "string"
            ? navigator.userAgentData.platform.toLowerCase()
            : navigator.platform.toLowerCase()
        : "some platform";
    const isChromium =
        userAgent.includes("chrome") || userAgent.includes("chromium");
    const isFirefox =
        userAgent.includes("firefox") ||
        userAgent.includes("thunderbird") ||
        userAgent.includes("librewolf");
    const isSafari = userAgent.includes("safari") && !isChromium;
    const isWindows = platform.startsWith("win");
    const isMacOS = platform.startsWith("mac");
    const isMobile =
        isNavigatorDefined && navigator.userAgentData
            ? navigator.userAgentData.mobile
            : userAgent.includes("mobile") || false;
    const isShadowDomSupported = typeof ShadowRoot === "function";
    const isMatchMediaChangeEventListenerSupported =
        typeof MediaQueryList === "function" &&
        typeof MediaQueryList.prototype.addEventListener === "function";
    const isLayerRuleSupported = typeof CSSLayerBlockRule === "function";
    const isContainerRuleSupported = typeof CSSContainerRule === "function";
    (() => {
        const m = userAgent.match(/chrom(?:e|ium)(?:\/| )([^ ]+)/);
        if (m && m[1]) {
            return m[1];
        }
        return "";
    })();
    (() => {
        const m = userAgent.match(/(?:firefox|librewolf)(?:\/| )([^ ]+)/);
        if (m && m[1]) {
            return m[1];
        }
        return "";
    })();
    const isDefinedSelectorSupported = (() => {
        try {
            document.querySelector(":defined");
            return true;
        } catch (err) {
            return false;
        }
    })();
    const isCSSColorSchemePropSupported = (() => {
        try {
            if (typeof document === "undefined") {
                return false;
            }
            const el = document.createElement("div");
            if (!el || typeof el.style !== "object") {
                return false;
            }
            if (typeof el.style.colorScheme === "string") {
                return true;
            }
            el.setAttribute("style", "color-scheme: dark");
            return el.style.colorScheme === "dark";
        } catch (e) {
            return false;
        }
    })();

    async function getOKResponse(url, mimeType, origin) {
        const sameOrigin = origin && url.startsWith(`${origin}/`);
        const credentials = sameOrigin ? undefined : "omit";
        const redirect = mimeType === "text/css" ? undefined : "error";
        const response = await fetch(url, {
            cache: "force-cache",
            credentials,
            referrer: origin,
            redirect
        });
        if (
            isFirefox &&
            mimeType === "text/css" &&
            url.startsWith("moz-extension://") &&
            url.endsWith(".css")
        ) {
            return response;
        }
        const contentType = response.headers.get("Content-Type");
        if (
            mimeType &&
            !(
                contentType === mimeType ||
                contentType?.startsWith(`${mimeType};`)
            )
        ) {
            throw new Error(`Mime type mismatch when loading ${url}`);
        }
        if (
            response.redirected &&
            response.url &&
            shouldIgnoreCors(new URL(response.url))
        ) {
            throw new Error("Cross-origin limit reached");
        }
        if (!response.ok) {
            throw new Error(
                `Unable to load ${url} ${response.status} ${response.statusText}`
            );
        }
        return response;
    }
    async function loadAsDataURL(url, mimeType, origin) {
        const response = await getOKResponse(url, mimeType, origin);
        return await readResponseAsDataURL(response);
    }
    async function loadAsBlob(url, mimeType, origin) {
        const response = await getOKResponse(url, mimeType, origin);
        return await response.blob();
    }
    async function readResponseAsDataURL(response) {
        const blob = await response.blob();
        const dataURL = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
        });
        return dataURL;
    }
    async function loadAsText(url, mimeType, origin) {
        const response = await getOKResponse(url, mimeType, origin);
        return await response.text();
    }
    const MAX_CORS_HOSTS = 16;
    const corsHosts = new Set();
    const checkedOrigins = new Set();
    const localAliases = [
        "127-0-0-1.org.uk",
        "42foo.com",
        "domaincontrol.com",
        "fbi.com",
        "fuf.me",
        "lacolhost.com",
        "local.sisteminha.com",
        "localfabriek.nl",
        "localhost",
        "localhst.co.uk",
        "localmachine.info",
        "localmachine.name",
        "localtest.me",
        "lvh.me",
        "mouse-potato.com",
        "nip.io",
        "sslip.io",
        "vcap.me",
        "xip.io",
        "yoogle.com"
    ];
    const localSubDomains = [
        ".corp",
        ".direct",
        ".home",
        ".internal",
        ".intranet",
        ".lan",
        ".local",
        ".localdomain",
        ".test",
        ".zz",
        ...localAliases.map((alias) => `.${alias}`)
    ];
    function isIPHost(hostname) {
        if (hostname.startsWith("[")) {
            return true;
        }
        const labels = hostname.split(".");
        const last = labels[labels.length - 1];
        return /^(0x[0-9a-f]+|\d+)$/i.test(last);
    }
    function shouldIgnoreCors(url) {
        const {host, port, protocol} = url;
        const hostname = url.hostname.endsWith(".")
            ? url.hostname.slice(0, -1)
            : url.hostname;
        if (!corsHosts.has(host)) {
            corsHosts.add(host);
        }
        if (checkedOrigins.has(url.origin)) {
            return false;
        }
        if (
            corsHosts.size >= MAX_CORS_HOSTS ||
            protocol !== "https:" ||
            port !== "" ||
            localAliases.includes(hostname) ||
            localSubDomains.some((sub) => hostname.endsWith(sub)) ||
            isIPHost(hostname)
        ) {
            return true;
        }
        checkedOrigins.add(url.origin);
        return false;
    }

    const throwCORSError = async (url) => {
        return Promise.reject(
            new Error(
                [
                    "Embedded Dark Reader cannot access a cross-origin resource",
                    url,
                    "Overview your URLs and CORS policies or use",
                    "`DarkReader.setFetchMethod(fetch: (url) => Promise<Response>))`.",
                    "See if using `DarkReader.setFetchMethod(window.fetch)`",
                    "before `DarkReader.enable()` works."
                ].join(" ")
            )
        );
    };
    let fetcher = throwCORSError;
    function setFetchMethod$1(fetch) {
        if (fetch) {
            fetcher = fetch;
        } else {
            fetcher = throwCORSError;
        }
    }
    async function callFetchMethod(url) {
        return await fetcher(url);
    }

    if (!window.chrome) {
        window.chrome = {};
    }
    // sobrio: chrome.runtime is left as it is. The npm package has no background to talk to, so it put
    // functions of its own in place of the extension's, and everybody's messages went through them. All
    // it wanted of them is what setFetchMethod was given, and bgFetch calls that.

    var ThemeEngine;
    (function (ThemeEngine) {
        ThemeEngine["cssFilter"] = "cssFilter";
        ThemeEngine["svgFilter"] = "svgFilter";
        ThemeEngine["staticTheme"] = "staticTheme";
        ThemeEngine["dynamicTheme"] = "dynamicTheme";
    })(ThemeEngine || (ThemeEngine = {}));

    var AutomationMode;
    (function (AutomationMode) {
        AutomationMode["NONE"] = "";
        AutomationMode["TIME"] = "time";
        AutomationMode["SYSTEM"] = "system";
        AutomationMode["LOCATION"] = "location";
    })(AutomationMode || (AutomationMode = {}));

    const DEFAULT_COLORS = {
        darkScheme: {
            background: "#181a1b",
            text: "#e8e6e3"
        },
        lightScheme: {
            background: "#dcdad7",
            text: "#181a1b"
        }
    };
    const DEFAULT_THEME = {
        mode: 1,
        brightness: 100,
        contrast: 100,
        grayscale: 0,
        sepia: 0,
        useFont: false,
        fontFamily: isMacOS
            ? "Helvetica Neue"
            : isWindows
              ? "Segoe UI"
              : "Open Sans",
        textStroke: 0,
        engine: ThemeEngine.dynamicTheme,
        stylesheet: "",
        darkSchemeBackgroundColor: DEFAULT_COLORS.darkScheme.background,
        darkSchemeTextColor: DEFAULT_COLORS.darkScheme.text,
        lightSchemeBackgroundColor: DEFAULT_COLORS.lightScheme.background,
        lightSchemeTextColor: DEFAULT_COLORS.lightScheme.text,
        scrollbarColor: "",
        selectionColor: "auto",
        styleSystemControls: !isCSSColorSchemePropSupported,
        lightColorScheme: "Default",
        darkColorScheme: "Default",
        immediateModify: false
    };
    const filterModeSites = [
        "*.officeapps.live.com",
        "*.sharepoint.com",
        "docs.google.com",
        "onedrive.live.com"
    ];
    ({
        customThemes: filterModeSites.map((url) => {
            const engine = ThemeEngine.cssFilter;
            return {
                url: [url],
                theme: {...DEFAULT_THEME, engine},
                builtIn: true
            };
        }),
        automation: {
            mode: AutomationMode.NONE
        }
    });

    function getMatches(regex, input, group = 0) {
        const matches = [];
        let m;
        while ((m = regex.exec(input))) {
            matches.push(m[group]);
        }
        return matches;
    }
    function getMatchesWithOffsets(regex, input, group = 0) {
        const matches = [];
        let m;
        while ((m = regex.exec(input))) {
            matches.push({text: m[group], offset: m.index});
        }
        return matches;
    }
    function getHashCode(text) {
        const len = text.length;
        let hash = 0;
        for (let i = 0; i < len; i++) {
            const c = text.charCodeAt(i);
            hash = ((hash << 5) - hash + c) & 4294967295;
        }
        return hash;
    }
    function escapeRegExpSpecialChars(input) {
        return input.replaceAll(/[\^$.*+?\(\)\[\]{}|\-\\]/g, "\\$&");
    }
    function getParenthesesRange(input, searchStartIndex = 0) {
        return getOpenCloseRange(input, searchStartIndex, "(", ")", []);
    }
    function getOpenCloseRange(
        input,
        searchStartIndex,
        openToken,
        closeToken,
        excludeRanges
    ) {
        let indexOf;
        if (excludeRanges.length === 0) {
            indexOf = (token, pos) => input.indexOf(token, pos);
        } else {
            indexOf = (token, pos) =>
                indexOfExcluding(input, token, pos, excludeRanges);
        }
        const {length} = input;
        let depth = 0;
        let firstOpenIndex = -1;
        for (let i = searchStartIndex; i < length; i++) {
            if (depth === 0) {
                const openIndex = indexOf(openToken, i);
                if (openIndex < 0) {
                    break;
                }
                firstOpenIndex = openIndex;
                depth++;
                i = openIndex;
            } else {
                const closeIndex = indexOf(closeToken, i);
                if (closeIndex < 0) {
                    break;
                }
                const openIndex = indexOf(openToken, i);
                if (openIndex < 0 || closeIndex <= openIndex) {
                    depth--;
                    if (depth === 0) {
                        return {start: firstOpenIndex, end: closeIndex + 1};
                    }
                    i = closeIndex;
                } else {
                    depth++;
                    i = openIndex;
                }
            }
        }
        return null;
    }
    function indexOfExcluding(input, search, position, excludeRanges) {
        const i = input.indexOf(search, position);
        const exclusion = excludeRanges.find((r) => i >= r.start && i < r.end);
        if (exclusion) {
            return indexOfExcluding(
                input,
                search,
                exclusion.end,
                excludeRanges
            );
        }
        return i;
    }
    function splitExcluding(input, separator, excludeRanges) {
        const parts = [];
        let commaIndex = -1;
        let currIndex = 0;
        while (
            (commaIndex = indexOfExcluding(
                input,
                separator,
                currIndex,
                excludeRanges
            )) >= 0
        ) {
            parts.push(input.substring(currIndex, commaIndex).trim());
            currIndex = commaIndex + 1;
        }
        parts.push(input.substring(currIndex).trim());
        return parts;
    }

    let anchor;
    const parsedURLCache = new Map();
    function fixBaseURL($url) {
        if (!anchor) {
            anchor = document.createElement("a");
        }
        anchor.href = $url;
        return anchor.href;
    }
    function parseURL($url, $base = null) {
        const key = `${$url}${$base ? `;${$base}` : ""}`;
        if (parsedURLCache.has(key)) {
            return parsedURLCache.get(key);
        }
        if ($base) {
            const parsedURL = new URL($url, fixBaseURL($base));
            parsedURLCache.set(key, parsedURL);
            return parsedURL;
        }
        const parsedURL = new URL(fixBaseURL($url));
        parsedURLCache.set($url, parsedURL);
        return parsedURL;
    }
    function getAbsoluteURL($base, $relative) {
        if ($relative.match(/^data\\?\:/)) {
            return $relative;
        }
        if (/^\/\//.test($relative)) {
            return `${location.protocol}${$relative}`;
        }
        const b = parseURL($base);
        const a = parseURL($relative, b.href);
        return a.href;
    }
    function isRelativeHrefOnAbsolutePath(href) {
        if (href.startsWith("data:")) {
            return true;
        }
        const url = parseURL(href);
        if (url.protocol !== location.protocol) {
            return false;
        }
        if (url.hostname !== location.hostname) {
            return false;
        }
        if (url.port !== location.port) {
            return false;
        }
        return url.pathname === location.pathname;
    }

    const excludedSelectors = [
        "pre",
        "pre *",
        "code",
        '[aria-hidden="true"]',
        '[class*="fa-"]',
        ".fa",
        ".fab",
        ".fad",
        ".fal",
        ".far",
        ".fas",
        ".fass",
        ".fasr",
        ".fat",
        ".icofont",
        '[style*="font-"]',
        '[class*="icon"]',
        '[class*="Icon"]',
        '[class*="symbol"]',
        '[class*="Symbol"]',
        ".glyphicon",
        '[class*="material-symbol"]',
        '[class*="material-icon"]',
        "mu",
        '[class*="mu-"]',
        ".typcn",
        '[class*="vjs-"]'
    ];
    function createTextStyle(config) {
        const lines = [];
        lines.push(`*:not(${excludedSelectors.join(", ")}) {`);
        if (config.useFont && config.fontFamily) {
            lines.push(`  font-family: ${config.fontFamily} !important;`);
        }
        if (config.textStroke > 0) {
            lines.push(
                `  -webkit-text-stroke: ${config.textStroke}px !important;`
            );
            lines.push(`  text-stroke: ${config.textStroke}px !important;`);
        }
        lines.push("}");
        return lines.join("\n");
    }

    function isArrayLike(items) {
        return items.length != null;
    }
    function forEach(items, iterator) {
        if (isArrayLike(items)) {
            for (let i = 0, len = items.length; i < len; i++) {
                iterator(items[i]);
            }
        } else {
            for (const item of items) {
                iterator(item);
            }
        }
    }
    function push(array, addition) {
        forEach(addition, (a) => array.push(a));
    }
    function toArray(items) {
        const results = [];
        for (let i = 0, len = items.length; i < len; i++) {
            results.push(items[i]);
        }
        return results;
    }

    function scale(x, inLow, inHigh, outLow, outHigh) {
        return ((x - inLow) * (outHigh - outLow)) / (inHigh - inLow) + outLow;
    }
    function clamp(x, min, max) {
        return Math.min(max, Math.max(min, x));
    }
    function multiplyMatrices(m1, m2) {
        const result = [];
        for (let i = 0, len = m1.length; i < len; i++) {
            result[i] = [];
            for (let j = 0, len2 = m2[0].length; j < len2; j++) {
                let sum = 0;
                for (let k = 0, len3 = m1[0].length; k < len3; k++) {
                    sum += m1[i][k] * m2[k][j];
                }
                result[i][j] = sum;
            }
        }
        return result;
    }

    function createFilterMatrix(config) {
        let m = Matrix.identity();
        if (config.sepia !== 0) {
            m = multiplyMatrices(m, Matrix.sepia(config.sepia / 100));
        }
        if (config.grayscale !== 0) {
            m = multiplyMatrices(m, Matrix.grayscale(config.grayscale / 100));
        }
        if (config.contrast !== 100) {
            m = multiplyMatrices(m, Matrix.contrast(config.contrast / 100));
        }
        if (config.brightness !== 100) {
            m = multiplyMatrices(m, Matrix.brightness(config.brightness / 100));
        }
        if (config.mode === 1) {
            m = multiplyMatrices(m, Matrix.invertNHue());
        }
        return m;
    }
    function applyColorMatrix([r, g, b], matrix) {
        const rgb = [[r / 255], [g / 255], [b / 255], [1], [1]];
        const result = multiplyMatrices(matrix, rgb);
        return [0, 1, 2].map((i) =>
            clamp(Math.round(result[i][0] * 255), 0, 255)
        );
    }
    const Matrix = {
        identity() {
            return [
                [1, 0, 0, 0, 0],
                [0, 1, 0, 0, 0],
                [0, 0, 1, 0, 0],
                [0, 0, 0, 1, 0],
                [0, 0, 0, 0, 1]
            ];
        },
        invertNHue() {
            return [
                [0.333, -0.667, -0.667, 0, 1],
                [-0.667, 0.333, -0.667, 0, 1],
                [-0.667, -0.667, 0.333, 0, 1],
                [0, 0, 0, 1, 0],
                [0, 0, 0, 0, 1]
            ];
        },
        brightness(v) {
            return [
                [v, 0, 0, 0, 0],
                [0, v, 0, 0, 0],
                [0, 0, v, 0, 0],
                [0, 0, 0, 1, 0],
                [0, 0, 0, 0, 1]
            ];
        },
        contrast(v) {
            const t = (1 - v) / 2;
            return [
                [v, 0, 0, 0, t],
                [0, v, 0, 0, t],
                [0, 0, v, 0, t],
                [0, 0, 0, 1, 0],
                [0, 0, 0, 0, 1]
            ];
        },
        sepia(v) {
            return [
                [
                    0.393 + 0.607 * (1 - v),
                    0.769 - 0.769 * (1 - v),
                    0.189 - 0.189 * (1 - v),
                    0,
                    0
                ],
                [
                    0.349 - 0.349 * (1 - v),
                    0.686 + 0.314 * (1 - v),
                    0.168 - 0.168 * (1 - v),
                    0,
                    0
                ],
                [
                    0.272 - 0.272 * (1 - v),
                    0.534 - 0.534 * (1 - v),
                    0.131 + 0.869 * (1 - v),
                    0,
                    0
                ],
                [0, 0, 0, 1, 0],
                [0, 0, 0, 0, 1]
            ];
        },
        grayscale(v) {
            return [
                [
                    0.2126 + 0.7874 * (1 - v),
                    0.7152 - 0.7152 * (1 - v),
                    0.0722 - 0.0722 * (1 - v),
                    0,
                    0
                ],
                [
                    0.2126 - 0.2126 * (1 - v),
                    0.7152 + 0.2848 * (1 - v),
                    0.0722 - 0.0722 * (1 - v),
                    0,
                    0
                ],
                [
                    0.2126 - 0.2126 * (1 - v),
                    0.7152 - 0.7152 * (1 - v),
                    0.0722 + 0.9278 * (1 - v),
                    0,
                    0
                ],
                [0, 0, 0, 1, 0],
                [0, 0, 0, 0, 1]
            ];
        }
    };

    var FilterMode;
    (function (FilterMode) {
        FilterMode[(FilterMode["light"] = 0)] = "light";
        FilterMode[(FilterMode["dark"] = 1)] = "dark";
    })(FilterMode || (FilterMode = {}));
    function getCSSFilterValue(config) {
        const filters = [];
        if (config.mode === FilterMode.dark) {
            filters.push("invert(100%) hue-rotate(180deg)");
        }
        if (config.brightness !== 100) {
            filters.push(`brightness(${config.brightness}%)`);
        }
        if (config.contrast !== 100) {
            filters.push(`contrast(${config.contrast}%)`);
        }
        if (config.grayscale !== 0) {
            filters.push(`grayscale(${config.grayscale}%)`);
        }
        if (config.sepia !== 0) {
            filters.push(`sepia(${config.sepia}%)`);
        }
        if (filters.length === 0) {
            return null;
        }
        return filters.join(" ");
    }

    function evalMath(expression) {
        const rpnStack = [];
        const workingStack = [];
        let lastToken;
        for (let i = 0, len = expression.length; i < len; i++) {
            const token = expression[i];
            if (!token || token === " ") {
                continue;
            }
            if (operators.has(token)) {
                const op = operators.get(token);
                while (workingStack.length) {
                    const currentOp = operators.get(workingStack[0]);
                    if (!currentOp) {
                        break;
                    }
                    if (op.lessOrEqualThan(currentOp)) {
                        rpnStack.push(workingStack.shift());
                    } else {
                        break;
                    }
                }
                workingStack.unshift(token);
            } else if (!lastToken || operators.has(lastToken)) {
                rpnStack.push(token);
            } else {
                rpnStack[rpnStack.length - 1] += token;
            }
            lastToken = token;
        }
        rpnStack.push(...workingStack);
        const stack = [];
        for (let i = 0, len = rpnStack.length; i < len; i++) {
            const op = operators.get(rpnStack[i]);
            if (op) {
                const args = stack.splice(0, 2);
                stack.push(op.exec(args[1], args[0]));
            } else {
                stack.unshift(parseFloat(rpnStack[i]));
            }
        }
        return stack[0];
    }
    class Operator {
        constructor(precedence, method) {
            this.precendce = precedence;
            this.execMethod = method;
        }
        exec(left, right) {
            return this.execMethod(left, right);
        }
        lessOrEqualThan(op) {
            return this.precendce <= op.precendce;
        }
    }
    const operators = new Map([
        ["+", new Operator(1, (left, right) => left + right)],
        ["-", new Operator(1, (left, right) => left - right)],
        ["*", new Operator(2, (left, right) => left * right)],
        ["/", new Operator(2, (left, right) => left / right)]
    ]);

    const isSystemDarkModeEnabled = () =>
        matchMedia("(prefers-color-scheme: dark)").matches;

    const hslaParseCache = new Map();
    const rgbaParseCache = new Map();
    function parseColorWithCache($color) {
        $color = $color.trim();
        const key = $color;
        if (rgbaParseCache.has(key)) {
            return rgbaParseCache.get(key);
        }
        if ($color.includes("calc(")) {
            $color = lowerCalcExpression($color);
        }
        const color = parse($color);
        rgbaParseCache.set(key, color);
        return color;
    }
    function parseToHSLWithCache(color) {
        if (hslaParseCache.has(color)) {
            return hslaParseCache.get(color);
        }
        const rgb = parseColorWithCache(color);
        if (!rgb) {
            return null;
        }
        const hsl = rgbToHSL(rgb);
        hslaParseCache.set(color, hsl);
        return hsl;
    }
    function clearColorCache() {
        hslaParseCache.clear();
        rgbaParseCache.clear();
    }
    function hslToRGB({h, s, l, a = 1}) {
        if (s === 0) {
            const [r, b, g] = [l, l, l].map((x) => Math.round(x * 255));
            return {r, g, b, a};
        }
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        const [r, g, b] = (
            h < 60
                ? [c, x, 0]
                : h < 120
                  ? [x, c, 0]
                  : h < 180
                    ? [0, c, x]
                    : h < 240
                      ? [0, x, c]
                      : h < 300
                        ? [x, 0, c]
                        : [c, 0, x]
        ).map((n) => Math.round((n + m) * 255));
        return {r, g, b, a};
    }
    function rgbToHSL({r: r255, g: g255, b: b255, a = 1}) {
        const r = r255 / 255;
        const g = g255 / 255;
        const b = b255 / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const c = max - min;
        const l = (max + min) / 2;
        if (c === 0) {
            return {h: 0, s: 0, l, a};
        }
        let h =
            (max === r
                ? ((g - b) / c) % 6
                : max === g
                  ? (b - r) / c + 2
                  : (r - g) / c + 4) * 60;
        if (h < 0) {
            h += 360;
        }
        const s = c / (1 - Math.abs(2 * l - 1));
        return {h, s, l, a};
    }
    function toFixed(n, digits = 0) {
        const fixed = n.toFixed(digits);
        if (digits === 0) {
            return fixed;
        }
        const dot = fixed.indexOf(".");
        if (dot >= 0) {
            const zerosMatch = fixed.match(/0+$/);
            if (zerosMatch) {
                if (zerosMatch.index === dot + 1) {
                    return fixed.substring(0, dot);
                }
                return fixed.substring(0, zerosMatch.index);
            }
        }
        return fixed;
    }
    function rgbToString(rgb) {
        const {r, g, b, a} = rgb;
        if (a != null && a < 1) {
            return `rgba(${toFixed(r)}, ${toFixed(g)}, ${toFixed(b)}, ${toFixed(a, 2)})`;
        }
        return `rgb(${toFixed(r)}, ${toFixed(g)}, ${toFixed(b)})`;
    }
    function rgbToHexString({r, g, b, a}) {
        return `#${(a != null && a < 1
            ? [r, g, b, Math.round(a * 255)]
            : [r, g, b]
        )
            .map((x) => {
                return `${x < 16 ? "0" : ""}${x.toString(16)}`;
            })
            .join("")}`;
    }
    function hslToString(hsl) {
        const {h, s, l, a} = hsl;
        if (a != null && a < 1) {
            return `hsla(${toFixed(h)}, ${toFixed(s * 100)}%, ${toFixed(l * 100)}%, ${toFixed(a, 2)})`;
        }
        return `hsl(${toFixed(h)}, ${toFixed(s * 100)}%, ${toFixed(l * 100)}%)`;
    }
    const rgbMatch = /^rgba?\([^\(\)]+\)$/;
    const hslMatch = /^hsla?\([^\(\)]+\)$/;
    const hexMatch = /^#[0-9a-f]+$/i;
    const supportedColorFuncs = [
        "color",
        "color-mix",
        "hwb",
        "lab",
        "lch",
        "oklab",
        "oklch"
    ];
    function parse($color) {
        const c = $color.trim().toLowerCase();
        if (c.includes("(from ")) {
            if (c.indexOf("(from") !== c.lastIndexOf("(from")) {
                return null;
            }
            return domParseColor(c);
        }
        if (c.match(rgbMatch)) {
            if (c.startsWith("rgb(#") || c.startsWith("rgba(#")) {
                if (c.lastIndexOf("rgb") > 0) {
                    return null;
                }
                return domParseColor(c);
            }
            return parseRGB(c);
        }
        if (c.match(hslMatch)) {
            return parseHSL(c);
        }
        if (c.match(hexMatch)) {
            return parseHex(c);
        }
        if (knownColors.has(c)) {
            return getColorByName(c);
        }
        if (systemColors.has(c)) {
            return getSystemColor(c);
        }
        if (c === "transparent") {
            return {r: 0, g: 0, b: 0, a: 0};
        }
        if (
            c.endsWith(")") &&
            supportedColorFuncs.some(
                (fn) =>
                    c.startsWith(fn) &&
                    c[fn.length] === "(" &&
                    c.lastIndexOf(fn) === 0
            )
        ) {
            return domParseColor(c);
        }
        if (c.startsWith("light-dark(") && c.endsWith(")")) {
            const match = c.match(
                /^light-dark\(\s*([a-z]+(\(.*\))?),\s*([a-z]+(\(.*\))?)\s*\)$/
            );
            if (match) {
                const schemeColor = isSystemDarkModeEnabled()
                    ? match[3]
                    : match[1];
                return parse(schemeColor);
            }
        }
        return null;
    }
    const C_0 = "0".charCodeAt(0);
    const C_9 = "9".charCodeAt(0);
    const C_e = "e".charCodeAt(0);
    const C_DOT = ".".charCodeAt(0);
    const C_PLUS = "+".charCodeAt(0);
    const C_MINUS = "-".charCodeAt(0);
    const C_SPACE = " ".charCodeAt(0);
    const C_COMMA = ",".charCodeAt(0);
    const C_SLASH = "/".charCodeAt(0);
    const C_PERCENT = "%".charCodeAt(0);
    function getNumbersFromString(input, range, units) {
        const numbers = [];
        const searchStart = input.indexOf("(") + 1;
        const searchEnd = input.length - 1;
        let numStart = -1;
        let unitStart = -1;
        const push = (matchEnd) => {
            const numEnd = unitStart > -1 ? unitStart : matchEnd;
            const $num = input.slice(numStart, numEnd);
            let n = parseFloat($num);
            const r = range[numbers.length];
            if (unitStart > -1) {
                const unit = input.slice(unitStart, matchEnd);
                const u = units[unit];
                if (u != null) {
                    n *= r / u;
                }
            }
            if (r > 1) {
                n = Math.round(n);
            }
            numbers.push(n);
            numStart = -1;
            unitStart = -1;
        };
        for (let i = searchStart; i < searchEnd; i++) {
            const c = input.charCodeAt(i);
            const isNumChar =
                (c >= C_0 && c <= C_9) ||
                c === C_DOT ||
                c === C_PLUS ||
                c === C_MINUS ||
                c === C_e;
            const isDelimiter = c === C_SPACE || c === C_COMMA || c === C_SLASH;
            if (isNumChar) {
                if (numStart === -1) {
                    numStart = i;
                }
            } else if (numStart > -1) {
                if (isDelimiter) {
                    push(i);
                } else if (unitStart === -1) {
                    unitStart = i;
                }
            }
        }
        if (numStart > -1) {
            push(searchEnd);
        }
        return numbers;
    }
    const rgbRange = [255, 255, 255, 1];
    const rgbUnits = {"%": 100};
    function getRGBValues(input) {
        const CHAR_CODE_0 = 48;
        const length = input.length;
        let i = 0;
        let digitsCount = 0;
        let digitSequence = false;
        let floatDigitsCount = -1;
        let delimiter = C_SPACE;
        let channel = -1;
        let result = null;
        while (i < length) {
            const c = input.charCodeAt(i);
            if ((c >= C_0 && c <= C_9) || c === C_DOT) {
                if (!digitSequence) {
                    digitSequence = true;
                    digitsCount = 0;
                    floatDigitsCount = -1;
                    channel++;
                    if (channel === 3 && result) {
                        result[3] = 0;
                    }
                    if (channel > 3) {
                        return null;
                    }
                }
                if (c === C_DOT) {
                    if (floatDigitsCount > 0) {
                        return null;
                    }
                    floatDigitsCount = 0;
                } else {
                    const d = c - CHAR_CODE_0;
                    if (!result) {
                        result = [0, 0, 0, 1];
                    }
                    if (floatDigitsCount > -1) {
                        floatDigitsCount++;
                        result[channel] += d / 10 ** floatDigitsCount;
                    } else {
                        digitsCount++;
                        if (digitsCount > 3) {
                            return null;
                        }
                        result[channel] = result[channel] * 10 + d;
                    }
                }
            } else if (c === C_PERCENT) {
                if (
                    channel < 0 ||
                    channel > 3 ||
                    delimiter !== C_SPACE ||
                    !result
                ) {
                    return null;
                }
                result[channel] =
                    channel < 3
                        ? Math.round((result[channel] * 255) / 100)
                        : result[channel] / 100;
                digitSequence = false;
            } else {
                digitSequence = false;
                if (c === C_SPACE) {
                    if (channel === 0) {
                        delimiter = c;
                    }
                } else if (c === C_COMMA) {
                    if (channel === -1) {
                        return null;
                    }
                    delimiter = C_COMMA;
                } else if (c === C_SLASH) {
                    if (channel !== 2 || delimiter !== C_SPACE) {
                        return null;
                    }
                } else {
                    return null;
                }
            }
            i++;
        }
        if (channel < 2 || channel > 3) {
            return null;
        }
        return result;
    }
    function parseRGB($rgb) {
        const [r, g, b, a = 1] = getNumbersFromString($rgb, rgbRange, rgbUnits);
        if (r == null || g == null || b == null || a == null) {
            return null;
        }
        return {r, g, b, a};
    }
    const hslRange = [360, 1, 1, 1];
    const hslUnits = {"%": 100, "deg": 360, "rad": 2 * Math.PI, "turn": 1};
    function parseHSL($hsl) {
        const [h, s, l, a = 1] = getNumbersFromString($hsl, hslRange, hslUnits);
        if (h == null || s == null || l == null || a == null) {
            return null;
        }
        return hslToRGB({h, s, l, a});
    }
    const C_A = "A".charCodeAt(0);
    const C_F = "F".charCodeAt(0);
    const C_a = "a".charCodeAt(0);
    const C_f = "f".charCodeAt(0);
    function parseHex($hex) {
        const length = $hex.length;
        const digitCount = length - 1;
        const isShort = digitCount === 3 || digitCount === 4;
        const isLong = digitCount === 6 || digitCount === 8;
        if (!isShort && !isLong) {
            return null;
        }
        const hex = (i) => {
            const c = $hex.charCodeAt(i);
            if (c >= C_A && c <= C_F) {
                return c + 10 - C_A;
            }
            if (c >= C_a && c <= C_f) {
                return c + 10 - C_a;
            }
            return c - C_0;
        };
        let r;
        let g;
        let b;
        let a = 1;
        if (isShort) {
            r = hex(1) * 17;
            g = hex(2) * 17;
            b = hex(3) * 17;
            if (digitCount === 4) {
                a = (hex(4) * 17) / 255;
            }
        } else {
            r = hex(1) * 16 + hex(2);
            g = hex(3) * 16 + hex(4);
            b = hex(5) * 16 + hex(6);
            if (digitCount === 8) {
                a = (hex(7) * 16 + hex(8)) / 255;
            }
        }
        return {r, g, b, a};
    }
    function getColorByName($color) {
        const n = knownColors.get($color);
        return {
            r: (n >> 16) & 255,
            g: (n >> 8) & 255,
            b: (n >> 0) & 255,
            a: 1
        };
    }
    function getSystemColor($color) {
        const n = systemColors.get($color);
        return {
            r: (n >> 16) & 255,
            g: (n >> 8) & 255,
            b: (n >> 0) & 255,
            a: 1
        };
    }
    function lowerCalcExpression(color) {
        let searchIndex = 0;
        const replaceBetweenIndices = (start, end, replacement) => {
            color =
                color.substring(0, start) + replacement + color.substring(end);
        };
        while ((searchIndex = color.indexOf("calc(")) !== -1) {
            const range = getParenthesesRange(color, searchIndex);
            if (!range) {
                break;
            }
            let slice = color.slice(range.start + 1, range.end - 1);
            const includesPercentage = slice.includes("%");
            slice = slice.split("%").join("");
            const output = Math.round(evalMath(slice));
            replaceBetweenIndices(
                range.start - 4,
                range.end,
                output + (includesPercentage ? "%" : "")
            );
        }
        return color;
    }
    const knownColors = new Map(
        Object.entries({
            aliceblue: 0xf0f8ff,
            antiquewhite: 0xfaebd7,
            aqua: 0x00ffff,
            aquamarine: 0x7fffd4,
            azure: 0xf0ffff,
            beige: 0xf5f5dc,
            bisque: 0xffe4c4,
            black: 0x000000,
            blanchedalmond: 0xffebcd,
            blue: 0x0000ff,
            blueviolet: 0x8a2be2,
            brown: 0xa52a2a,
            burlywood: 0xdeb887,
            cadetblue: 0x5f9ea0,
            chartreuse: 0x7fff00,
            chocolate: 0xd2691e,
            coral: 0xff7f50,
            cornflowerblue: 0x6495ed,
            cornsilk: 0xfff8dc,
            crimson: 0xdc143c,
            cyan: 0x00ffff,
            darkblue: 0x00008b,
            darkcyan: 0x008b8b,
            darkgoldenrod: 0xb8860b,
            darkgray: 0xa9a9a9,
            darkgrey: 0xa9a9a9,
            darkgreen: 0x006400,
            darkkhaki: 0xbdb76b,
            darkmagenta: 0x8b008b,
            darkolivegreen: 0x556b2f,
            darkorange: 0xff8c00,
            darkorchid: 0x9932cc,
            darkred: 0x8b0000,
            darksalmon: 0xe9967a,
            darkseagreen: 0x8fbc8f,
            darkslateblue: 0x483d8b,
            darkslategray: 0x2f4f4f,
            darkslategrey: 0x2f4f4f,
            darkturquoise: 0x00ced1,
            darkviolet: 0x9400d3,
            deeppink: 0xff1493,
            deepskyblue: 0x00bfff,
            dimgray: 0x696969,
            dimgrey: 0x696969,
            dodgerblue: 0x1e90ff,
            firebrick: 0xb22222,
            floralwhite: 0xfffaf0,
            forestgreen: 0x228b22,
            fuchsia: 0xff00ff,
            gainsboro: 0xdcdcdc,
            ghostwhite: 0xf8f8ff,
            gold: 0xffd700,
            goldenrod: 0xdaa520,
            gray: 0x808080,
            grey: 0x808080,
            green: 0x008000,
            greenyellow: 0xadff2f,
            honeydew: 0xf0fff0,
            hotpink: 0xff69b4,
            indianred: 0xcd5c5c,
            indigo: 0x4b0082,
            ivory: 0xfffff0,
            khaki: 0xf0e68c,
            lavender: 0xe6e6fa,
            lavenderblush: 0xfff0f5,
            lawngreen: 0x7cfc00,
            lemonchiffon: 0xfffacd,
            lightblue: 0xadd8e6,
            lightcoral: 0xf08080,
            lightcyan: 0xe0ffff,
            lightgoldenrodyellow: 0xfafad2,
            lightgray: 0xd3d3d3,
            lightgrey: 0xd3d3d3,
            lightgreen: 0x90ee90,
            lightpink: 0xffb6c1,
            lightsalmon: 0xffa07a,
            lightseagreen: 0x20b2aa,
            lightskyblue: 0x87cefa,
            lightslategray: 0x778899,
            lightslategrey: 0x778899,
            lightsteelblue: 0xb0c4de,
            lightyellow: 0xffffe0,
            lime: 0x00ff00,
            limegreen: 0x32cd32,
            linen: 0xfaf0e6,
            magenta: 0xff00ff,
            maroon: 0x800000,
            mediumaquamarine: 0x66cdaa,
            mediumblue: 0x0000cd,
            mediumorchid: 0xba55d3,
            mediumpurple: 0x9370db,
            mediumseagreen: 0x3cb371,
            mediumslateblue: 0x7b68ee,
            mediumspringgreen: 0x00fa9a,
            mediumturquoise: 0x48d1cc,
            mediumvioletred: 0xc71585,
            midnightblue: 0x191970,
            mintcream: 0xf5fffa,
            mistyrose: 0xffe4e1,
            moccasin: 0xffe4b5,
            navajowhite: 0xffdead,
            navy: 0x000080,
            oldlace: 0xfdf5e6,
            olive: 0x808000,
            olivedrab: 0x6b8e23,
            orange: 0xffa500,
            orangered: 0xff4500,
            orchid: 0xda70d6,
            palegoldenrod: 0xeee8aa,
            palegreen: 0x98fb98,
            paleturquoise: 0xafeeee,
            palevioletred: 0xdb7093,
            papayawhip: 0xffefd5,
            peachpuff: 0xffdab9,
            peru: 0xcd853f,
            pink: 0xffc0cb,
            plum: 0xdda0dd,
            powderblue: 0xb0e0e6,
            purple: 0x800080,
            rebeccapurple: 0x663399,
            red: 0xff0000,
            rosybrown: 0xbc8f8f,
            royalblue: 0x4169e1,
            saddlebrown: 0x8b4513,
            salmon: 0xfa8072,
            sandybrown: 0xf4a460,
            seagreen: 0x2e8b57,
            seashell: 0xfff5ee,
            sienna: 0xa0522d,
            silver: 0xc0c0c0,
            skyblue: 0x87ceeb,
            slateblue: 0x6a5acd,
            slategray: 0x708090,
            slategrey: 0x708090,
            snow: 0xfffafa,
            springgreen: 0x00ff7f,
            steelblue: 0x4682b4,
            tan: 0xd2b48c,
            teal: 0x008080,
            thistle: 0xd8bfd8,
            tomato: 0xff6347,
            turquoise: 0x40e0d0,
            violet: 0xee82ee,
            wheat: 0xf5deb3,
            white: 0xffffff,
            whitesmoke: 0xf5f5f5,
            yellow: 0xffff00,
            yellowgreen: 0x9acd32
        })
    );
    const systemColors = new Map(
        Object.entries({
            "ActiveBorder": 0x3b99fc,
            "ActiveCaption": 0x000000,
            "AppWorkspace": 0xaaaaaa,
            "Background": 0x6363ce,
            "ButtonFace": 0xffffff,
            "ButtonHighlight": 0xe9e9e9,
            "ButtonShadow": 0x9fa09f,
            "ButtonText": 0x000000,
            "CaptionText": 0x000000,
            "GrayText": 0x7f7f7f,
            "Highlight": 0xb2d7ff,
            "HighlightText": 0x000000,
            "InactiveBorder": 0xffffff,
            "InactiveCaption": 0xffffff,
            "InactiveCaptionText": 0x000000,
            "InfoBackground": 0xfbfcc5,
            "InfoText": 0x000000,
            "Menu": 0xf6f6f6,
            "MenuText": 0xffffff,
            "Scrollbar": 0xaaaaaa,
            "ThreeDDarkShadow": 0x000000,
            "ThreeDFace": 0xc0c0c0,
            "ThreeDHighlight": 0xffffff,
            "ThreeDLightShadow": 0xffffff,
            "ThreeDShadow": 0x000000,
            "Window": 0xececec,
            "WindowFrame": 0xaaaaaa,
            "WindowText": 0x000000,
            "-webkit-focus-ring-color": 0xe59700
        }).map(([key, value]) => [key.toLowerCase(), value])
    );
    function getSRGBLightness(r, g, b) {
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    }
    let canvas$1;
    let context$1;
    function domParseColor($color) {
        if (!context$1) {
            canvas$1 = document.createElement("canvas");
            canvas$1.width = 1;
            canvas$1.height = 1;
            context$1 = canvas$1.getContext("2d", {willReadFrequently: true});
        }
        // sobrio: on an empty canvas: a color that lets another one through was mixed with the last one
        // read. And a text the browser does not take for a color is none, not that last one.
        context$1.clearRect(0, 0, 1, 1);
        context$1.fillStyle = "#010203";
        context$1.fillStyle = $color;
        if (context$1.fillStyle === "#010203") {
            return null;
        }
        context$1.fillRect(0, 0, 1, 1);
        const d = context$1.getImageData(0, 0, 1, 1).data;
        const color = `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${(d[3] / 255).toFixed(2)})`;
        return parseRGB(color);
    }

    function throttle(callback) {
        let pending = false;
        let frameId = null;
        let lastArgs;
        const throttled = (...args) => {
            lastArgs = args;
            if (frameId) {
                pending = true;
            } else {
                callback(...lastArgs);
                frameId = requestAnimationFrame(() => {
                    frameId = null;
                    if (pending) {
                        callback(...lastArgs);
                        pending = false;
                    }
                });
            }
        };
        const cancel = () => {
            cancelAnimationFrame(frameId);
            pending = false;
            frameId = null;
        };
        return Object.assign(throttled, {cancel});
    }
    // sobrio: with the next frame. A tab that is behind has none, and there it is in two seconds: what waits
    // keeps elements that the page may have taken out long ago. It returns what calls it off.
    function onNextFrame(callback) {
        const cancel = () => {
            cancelAnimationFrame(frameId);
            clearTimeout(timeoutId);
        };
        const run = () => {
            cancel();
            callback();
        };
        const frameId = requestAnimationFrame(run);
        const timeoutId = setTimeout(run, 2000);
        return cancel;
    }
    function createAsyncTasksQueue() {
        const tasks = [];
        let frameId = null;
        function runTasks() {
            let task;
            while ((task = tasks.shift())) {
                task();
            }
            frameId = null;
        }
        function add(task) {
            tasks.push(task);
            if (!frameId) {
                frameId = requestAnimationFrame(runTasks);
            }
        }
        function cancel() {
            tasks.splice(0);
            cancelAnimationFrame(frameId);
            frameId = null;
        }
        return {add, cancel};
    }

    function hexify(number) {
        return (number < 16 ? "0" : "") + number.toString(16);
    }
    function generateUID() {
        if ("randomUUID" in crypto) {
            const uuid = crypto.randomUUID();
            return (
                uuid.substring(0, 8) +
                uuid.substring(9, 13) +
                uuid.substring(14, 18) +
                uuid.substring(19, 23) +
                uuid.substring(24)
            );
        }
        if ("getRandomValues" in crypto) {
            return Array.from(crypto.getRandomValues(new Uint8Array(16)))
                .map((x) => hexify(x))
                .join("");
        }
        return Math.floor(Math.random() * 2 ** 55).toString(36);
    }

    let documentVisibilityListener = null;
    // sobrio: always. A tab that loads behind is the page's own affair: it asks for the theme when it wants it.
    let documentIsVisible_ = true;
    const listenerOptions = {
        capture: true,
        passive: true
    };
    function watchForDocumentVisibility() {
        document.addEventListener(
            "visibilitychange",
            documentVisibilityListener,
            listenerOptions
        );
        window.addEventListener(
            "pageshow",
            documentVisibilityListener,
            listenerOptions
        );
        window.addEventListener(
            "focus",
            documentVisibilityListener,
            listenerOptions
        );
    }
    function stopWatchingForDocumentVisibility() {
        document.removeEventListener(
            "visibilitychange",
            documentVisibilityListener,
            listenerOptions
        );
        window.removeEventListener(
            "pageshow",
            documentVisibilityListener,
            listenerOptions
        );
        window.removeEventListener(
            "focus",
            documentVisibilityListener,
            listenerOptions
        );
    }
    function setDocumentVisibilityListener(callback) {
        const alreadyWatching = Boolean(documentVisibilityListener);
        documentVisibilityListener = () => {
            if (!document.hidden) {
                removeDocumentVisibilityListener();
                callback();
                documentIsVisible_ = true;
            }
        };
        if (!alreadyWatching) {
            watchForDocumentVisibility();
        }
    }
    function removeDocumentVisibilityListener() {
        stopWatchingForDocumentVisibility();
        documentVisibilityListener = null;
    }
    function documentIsVisible() {
        return documentIsVisible_;
    }

    function getDuration(time) {
        let duration = 0;
        if (time.seconds) {
            duration += time.seconds * 1000;
        }
        if (time.minutes) {
            duration += time.minutes * 60 * 1000;
        }
        if (time.hours) {
            duration += time.hours * 60 * 60 * 1000;
        }
        if (time.days) {
            duration += time.days * 24 * 60 * 60 * 1000;
        }
        return duration;
    }

    function logInfo(...args) {}
    function logWarn(...args) {}

    function removeNode(node) {
        node && node.parentNode && node.parentNode.removeChild(node);
    }
    function watchForNodePosition(node, mode, onRestore = Function.prototype) {
        const MAX_ATTEMPTS_COUNT = 10;
        const RETRY_TIMEOUT = getDuration({seconds: 2});
        const ATTEMPTS_INTERVAL = getDuration({seconds: 10});
        let prevSibling = node.previousSibling;
        let parent = node.parentNode;
        if (!parent) {
            throw new Error(
                "Unable to watch for node position: parent element not found"
            );
        }
        if (mode === "prev-sibling" && !prevSibling) {
            throw new Error(
                "Unable to watch for node position: there is no previous sibling"
            );
        }
        let attempts = 0;
        let start = null;
        let timeoutId = null;
        const restore = throttle(() => {
            if (timeoutId) {
                return;
            }
            attempts++;
            const now = Date.now();
            if (start == null) {
                start = now;
            } else if (attempts >= MAX_ATTEMPTS_COUNT) {
                if (now - start < ATTEMPTS_INTERVAL) {
                    logWarn(
                        `Node position watcher paused: retry in ${RETRY_TIMEOUT}ms`,
                        node,
                        prevSibling
                    );
                    timeoutId = setTimeout(() => {
                        start = null;
                        attempts = 0;
                        timeoutId = null;
                        restore();
                    }, RETRY_TIMEOUT);
                    return;
                }
                start = now;
                attempts = 1;
            }
            if (mode === "head") {
                if (prevSibling && prevSibling.parentNode !== parent) {
                    logWarn(
                        "Sibling moved, moving node to the head end",
                        node,
                        prevSibling,
                        parent
                    );
                    prevSibling = document.head.lastChild;
                }
            }
            if (mode === "prev-sibling") {
                if (prevSibling.parentNode == null) {
                    logWarn(
                        "Unable to restore node position: sibling was removed",
                        node,
                        prevSibling,
                        parent
                    );
                    stop();
                    return;
                }
                if (prevSibling.parentNode !== parent) {
                    logWarn(
                        "Style was moved to another parent",
                        node,
                        prevSibling,
                        parent
                    );
                    updateParent(prevSibling.parentNode);
                }
            }
            if (mode === "head" && !parent.isConnected) {
                parent = document.head;
            }
            logWarn("Restoring node position", node, prevSibling, parent);
            parent.insertBefore(
                node,
                prevSibling && prevSibling.isConnected
                    ? prevSibling.nextSibling
                    : parent.firstChild
            );
            observer.takeRecords();
            onRestore && onRestore();
        });
        const observer = new MutationObserver(() => {
            if (
                (mode === "head" &&
                    (node.parentNode !== parent ||
                        !node.parentNode.isConnected)) ||
                (mode === "prev-sibling" &&
                    node.previousSibling !== prevSibling)
            ) {
                restore();
            }
        });
        const run = () => {
            observer.observe(parent, {childList: true});
        };
        const stop = () => {
            clearTimeout(timeoutId);
            observer.disconnect();
            restore.cancel();
        };
        const skip = () => {
            observer.takeRecords();
        };
        const updateParent = (parentNode) => {
            parent = parentNode;
            stop();
            run();
        };
        run();
        return {run, stop, skip};
    }
    // sobrio: found once for everybody who asks in the same go. Each change of the page had three or four
    // watchers looking at every element it brought, and the start of the theme five or six going through
    // the whole page: 15 ms each time in Firefox on a long article.
    let shadowHostsFound = null;
    function findShadowHosts(root, hosts) {
        // No filter for the walker. It was a call back into this script for each element of the page, more
        // than half of the walk.
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
        for (
            let node = root.shadowRoot ? walker.currentNode : walker.nextNode();
            node != null;
            node = walker.nextNode()
        ) {
            if (
                node.shadowRoot == null ||
                node.classList.contains("surfingkeys_hints_host")
            ) {
                continue;
            }
            hosts.push(node);
            findShadowHosts(node.shadowRoot, hosts);
        }
        return hosts;
    }
    function iterateShadowHosts(root, iterator) {
        // The page and its root are the same walk.
        if (root === document) {
            root = document.documentElement;
        }
        if (root == null) {
            return;
        }
        if (shadowHostsFound === null) {
            shadowHostsFound = new Map();
            queueMicrotask(() => (shadowHostsFound = null));
        }
        let hosts = shadowHostsFound.get(root);
        if (!hosts) {
            hosts = findShadowHosts(root, []);
            shadowHostsFound.set(root, hosts);
        }
        hosts.forEach(iterator);
    }
    let isDOMReady = () => {
        return (
            document.readyState === "complete" ||
            document.readyState === "interactive"
        );
    };
    function setIsDOMReady(newFunc) {
        isDOMReady = newFunc;
    }
    const readyStateListeners = new Set();
    function addDOMReadyListener(listener) {
        isDOMReady() ? listener() : readyStateListeners.add(listener);
    }
    function removeDOMReadyListener(listener) {
        readyStateListeners.delete(listener);
    }
    function isReadyStateComplete() {
        return document.readyState === "complete";
    }
    const readyStateCompleteListeners = new Set();
    function addReadyStateCompleteListener(listener) {
        isReadyStateComplete()
            ? listener()
            : readyStateCompleteListeners.add(listener);
    }
    function cleanReadyStateCompleteListeners() {
        readyStateCompleteListeners.clear();
    }
    // sobrio: this code sleeps until dark mode goes on, and the page may be parsed by then but not loaded.
    // What waited for the load (the fill of an SVG, an image) would never have come.
    if (!isReadyStateComplete()) {
        const onReadyStateChange = () => {
            if (isDOMReady()) {
                readyStateListeners.forEach((listener) => listener());
                readyStateListeners.clear();
                if (isReadyStateComplete()) {
                    document.removeEventListener(
                        "readystatechange",
                        onReadyStateChange
                    );
                    readyStateCompleteListeners.forEach((listener) =>
                        listener()
                    );
                    readyStateCompleteListeners.clear();
                }
            }
        };
        document.addEventListener("readystatechange", onReadyStateChange);
    }
    const HUGE_MUTATIONS_COUNT = 1000;
    function isHugeMutation(mutations) {
        if (mutations.length > HUGE_MUTATIONS_COUNT) {
            return true;
        }
        let addedNodesCount = 0;
        for (let i = 0; i < mutations.length; i++) {
            addedNodesCount += mutations[i].addedNodes.length;
            if (addedNodesCount > HUGE_MUTATIONS_COUNT) {
                return true;
            }
        }
        return false;
    }
    // sobrio: asked of every node that comes and goes. In Firefox an instanceof goes through a wrapper, and it
    // is three times as much.
    function isElement(node) {
        return node.nodeType === 1;
    }
    function getElementsTreeOperations(mutations) {
        const additions = new Set();
        const deletions = new Set();
        const moves = new Set();
        mutations.forEach((m) => {
            forEach(m.addedNodes, (n) => {
                if (isElement(n) && n.isConnected) {
                    additions.add(n);
                }
            });
            forEach(m.removedNodes, (n) => {
                if (isElement(n)) {
                    if (n.isConnected) {
                        moves.add(n);
                        additions.delete(n);
                    } else {
                        deletions.add(n);
                    }
                }
            });
        });
        const duplicateAdditions = [];
        const duplicateDeletions = [];
        additions.forEach((node) => {
            if (additions.has(node.parentElement)) {
                duplicateAdditions.push(node);
            }
        });
        deletions.forEach((node) => {
            if (deletions.has(node.parentElement)) {
                duplicateDeletions.push(node);
            }
        });
        duplicateAdditions.forEach((node) => additions.delete(node));
        duplicateDeletions.forEach((node) => deletions.delete(node));
        return {additions, moves, deletions};
    }
    const optimizedTreeObservers = new Map();
    const optimizedTreeCallbacks = new WeakMap();
    function createOptimizedTreeObserver(root, callbacks) {
        let observer;
        let observerCallbacks;
        let domReadyListener;
        if (optimizedTreeObservers.has(root)) {
            observer = optimizedTreeObservers.get(root);
            observerCallbacks = optimizedTreeCallbacks.get(observer);
        } else {
            let hadHugeMutationsBefore = false;
            let subscribedForReadyState = false;
            observer = new MutationObserver((mutations) => {
                if (isHugeMutation(mutations)) {
                    if (!hadHugeMutationsBefore || isDOMReady()) {
                        observerCallbacks.forEach(({onHugeMutations}) =>
                            onHugeMutations(root)
                        );
                    } else if (!subscribedForReadyState) {
                        domReadyListener = () =>
                            observerCallbacks.forEach(({onHugeMutations}) =>
                                onHugeMutations(root)
                            );
                        addDOMReadyListener(domReadyListener);
                        subscribedForReadyState = true;
                    }
                    hadHugeMutationsBefore = true;
                } else {
                    const elementsOperations =
                        getElementsTreeOperations(mutations);
                    observerCallbacks.forEach(({onMinorMutations}) =>
                        onMinorMutations(root, elementsOperations)
                    );
                }
            });
            observer.observe(root, {childList: true, subtree: true});
            optimizedTreeObservers.set(root, observer);
            observerCallbacks = new Set();
            optimizedTreeCallbacks.set(observer, observerCallbacks);
        }
        observerCallbacks.add(callbacks);
        return {
            disconnect() {
                observerCallbacks.delete(callbacks);
                if (domReadyListener) {
                    removeDOMReadyListener(domReadyListener);
                }
                if (observerCallbacks.size === 0) {
                    observer.disconnect();
                    optimizedTreeCallbacks.delete(observer);
                    optimizedTreeObservers.delete(root);
                }
            }
        };
    }

    // sobrio: iterate(item) for each item, giving the thread a chance every few of them. Stops
    // for good when stale() says the work is no longer wanted.
    function* eachSliced(items, iterate, stale) {
        let count = 0;
        for (const item of items) {
            iterate(item);
            if (++count % 16 === 0) {
                yield;
                if (stale()) {
                    return;
                }
            }
        }
    }
    const ignoredMedia = [
        "aural",
        "braille",
        "embossed",
        "handheld",
        "print",
        "projection",
        "speech",
        "tty",
        "tv"
    ];
    const shorthandVarDependantProperties = [
        "background",
        "border",
        "border-color",
        "border-bottom",
        "border-left",
        "border-right",
        "border-top",
        "outline",
        "outline-color"
    ];
    const shorthandVarDepPropRegexps = isSafari
        ? shorthandVarDependantProperties.map((prop) => {
              const regexp = new RegExp(`${prop}:\\s*(.*?)\\s*;`);
              return [prop, regexp];
          })
        : null;
    function iterateCSSDeclarations(style, iterate) {
        const cssText = style.cssText;
        if (cssText.includes("var(")) {
            if (isSafari) {
                shorthandVarDepPropRegexps.forEach(([prop, regexp]) => {
                    const match = cssText.match(regexp);
                    if (match && match[1]) {
                        const val = match[1].trim();
                        iterate(prop, val);
                    }
                });
            } else {
                shorthandVarDependantProperties.forEach((prop) => {
                    const val = style.getPropertyValue(prop);
                    if (val && val.includes("var(")) {
                        iterate(prop, val);
                    }
                });
            }
        }
        if (
            (cssText.includes("background-color: ;") ||
                cssText.includes("background-image: ;")) &&
            !style.getPropertyValue("background")
        ) {
            handleEmptyShorthand("background", style, iterate);
        }
        if (
            cssText.includes("border-") &&
            cssText.includes("-color: ;") &&
            !style.getPropertyValue("border")
        ) {
            handleEmptyShorthand("border", style, iterate);
        }
        forEach(style, (property) => {
            const value = style.getPropertyValue(property).trim();
            if (!value) {
                return;
            }
            iterate(property, value);
        });
    }
    function handleEmptyShorthand(shorthand, style, iterate) {
        const parentRule = style.parentRule;
        if (isStyleRule(parentRule)) {
            const sourceCSSText =
                parentRule.parentStyleSheet?.ownerNode?.textContent;
            if (sourceCSSText) {
                let escapedSelector = escapeRegExpSpecialChars(
                    parentRule.selectorText
                );
                escapedSelector = escapedSelector.replaceAll(/\s+/g, "\\s*");
                escapedSelector = escapedSelector.replaceAll(/::/g, "::?");
                const regexp = new RegExp(
                    `${escapedSelector}\\s*{[^}]*${shorthand}:\\s*([^;}]+)`
                );
                const match = sourceCSSText.match(regexp);
                if (match) {
                    iterate(shorthand, match[1]);
                }
            } else if (shorthand === "background") {
                iterate("background-color", "#ffffff");
                iterate("background-image", "none");
            }
        }
    }
    const cssURLRegex = /url\((('.*?')|(".*?")|([^\)]*?))\)/g;
    const cssImportRegex =
        /@import\s*(url\()?(('.+?')|(".+?")|([^\)]*?))\)? ?(screen)?;?/gi;
    function getCSSURLValue(cssURL) {
        return cssURL
            .trim()
            .replace(/[\n\r\\]+/g, "")
            .replace(/^url\((.*)\)$/, "$1")
            .trim()
            .replace(/^"(.*)"$/, "$1")
            .replace(/^'(.*)'$/, "$1")
            .replace(/(?:\\(.))/g, "$1");
    }
    function getCSSBaseBath(url) {
        const cssURL = parseURL(url);
        return `${cssURL.origin}${cssURL.pathname.replace(/\?.*$/, "").replace(/(\/)([^\/]+)$/i, "$1")}`;
    }
    function replaceCSSRelativeURLsWithAbsolute($css, cssBasePath) {
        return $css.replace(cssURLRegex, (match) => {
            try {
                const url = getCSSURLValue(match);
                const absoluteURL = getAbsoluteURL(cssBasePath, url);
                const escapedURL = absoluteURL.replaceAll("'", "\\'");
                return `url('${escapedURL}')`;
            } catch (err) {
                logWarn(
                    "Not able to replace relative URL with Absolute URL, skipping"
                );
                return match;
            }
        });
    }
    const fontFaceRegex = /@font-face\s*{[^}]*}/g;
    function replaceCSSFontFace($css) {
        return $css.replace(fontFaceRegex, "");
    }
    // sobrio: with no set of the rules already seen. Firefox keeps for good, with its rule, whatever of the
    // page's has been in one.
    function isStyleRule(rule) {
        return Boolean(rule?.selectorText);
    }
    function getRuleMediaText(rule) {
        const media = [];
        for (let {group} = rule; group; group = group.parent) {
            if (group.media) {
                media.unshift(group.media);
            }
        }
        return media.join(" and ");
    }

    const sheetsScopes = new WeakMap();
    function defineSheetScope(sheet, node) {
        sheetsScopes.set(sheet, node);
    }
    function getSheetScope(sheet) {
        if (!sheet.ownerNode) {
            return null;
        }
        if (sheetsScopes.has(sheet)) {
            return sheetsScopes.get(sheet);
        }
        let node = sheet.ownerNode;
        while (node) {
            if (node instanceof ShadowRoot || node instanceof Document) {
                defineSheetScope(sheet, node);
                return node;
            }
            node = node.parentNode;
        }
        return null;
    }

    // sobrio: there was a variable on :root for each color made, here. See modifyColorWithCache.
    function getBgPole(theme) {
        const isDarkScheme = theme.mode === 1;
        const prop = isDarkScheme
            ? "darkSchemeBackgroundColor"
            : "lightSchemeBackgroundColor";
        return theme[prop];
    }
    function getFgPole(theme) {
        const isDarkScheme = theme.mode === 1;
        const prop = isDarkScheme
            ? "darkSchemeTextColor"
            : "lightSchemeTextColor";
        return theme[prop];
    }
    const colorModificationCache = new Map();
    function clearColorModificationCache() {
        colorModificationCache.clear();
    }
    const rgbCacheKeys = ["r", "g", "b", "a"];
    const themeCacheKeys = [
        "mode",
        "brightness",
        "contrast",
        "grayscale",
        "sepia",
        "darkSchemeBackgroundColor",
        "darkSchemeTextColor",
        "lightSchemeBackgroundColor",
        "lightSchemeTextColor"
    ];
    function getCacheId(rgb, theme, poleA, poleB) {
        let resultId = "";
        rgbCacheKeys.forEach((key) => {
            resultId += `${rgb[key]};`;
        });
        themeCacheKeys.forEach((key) => {
            resultId += `${theme[key]};`;
        });
        resultId += `${poleA};${poleB}`;
        return resultId;
    }
    function modifyColorWithCache(
        rgb,
        theme,
        modifyHSL,
        poleColor,
        anotherPoleColor
    ) {
        let fnCache;
        if (colorModificationCache.has(modifyHSL)) {
            fnCache = colorModificationCache.get(modifyHSL);
        } else {
            fnCache = new Map();
            colorModificationCache.set(modifyHSL, fnCache);
        }
        const id = getCacheId(rgb, theme, poleColor, anotherPoleColor);
        if (fnCache.has(id)) {
            return fnCache.get(id);
        }
        const hsl = rgbToHSL(rgb);
        const pole = poleColor == null ? null : parseToHSLWithCache(poleColor);
        const anotherPole =
            anotherPoleColor == null
                ? null
                : parseToHSLWithCache(anotherPoleColor);
        const modified = modifyHSL(hsl, pole, anotherPole);
        const {r, g, b, a} = hslToRGB(modified);
        const matrix = createFilterMatrix({...theme, mode: 0});
        const [rf, gf, bf] = applyColorMatrix([r, g, b], matrix);
        const color =
            a === 1
                ? rgbToHexString({r: rf, g: gf, b: bf})
                : rgbToString({r: rf, g: gf, b: bf, a});
        fnCache.set(id, color);
        return color;
    }
    // sobrio: the color by itself. Each one was also kept in a variable on :root, and written as
    // var(--darkreader-text-ff0000, #ff1a1a): nothing else reads the variable, and one more on :root,
    // which every element inherits, styles the whole page again (200 ms on Wikipedia in Chrome).
    function modifyAndRegisterColor(type, rgb, theme, modifier) {
        return modifier(rgb, theme);
    }
    function modifyLightSchemeColor(rgb, theme) {
        const poleBg = getBgPole(theme);
        const poleFg = getFgPole(theme);
        return modifyColorWithCache(
            rgb,
            theme,
            modifyLightModeHSL,
            poleFg,
            poleBg
        );
    }
    function modifyLightModeHSL({h, s, l, a}, poleFg, poleBg) {
        const isDark = l < 0.5;
        let isNeutral;
        if (isDark) {
            isNeutral = l < 0.2 || s < 0.12;
        } else {
            const isBlue = h > 200 && h < 280;
            isNeutral = s < 0.24 || (l > 0.8 && isBlue);
        }
        let hx = h;
        let sx = s;
        if (isNeutral) {
            if (isDark) {
                hx = poleFg.h;
                sx = poleFg.s;
            } else {
                hx = poleBg.h;
                sx = poleBg.s;
            }
        }
        const lx = scale(l, 0, 1, poleFg.l, poleBg.l);
        // sobrio: a neutral takes the tint of its pole and never more of it. A near-white paper
        // is all saturation in HSL (#eef4ff is 100 %), and a mid gray given that turned vivid
        // blue: it keeps the pole's chroma instead, so white is still the paper itself.
        if (isNeutral) {
            const pole = isDark ? poleFg : poleBg;
            const chroma = (1 - Math.abs(2 * pole.l - 1)) * pole.s;
            sx = Math.min(sx, chroma / Math.max(1 - Math.abs(2 * lx - 1), 1e-6));
        }
        return {h: hx, s: sx, l: lx, a};
    }
    const MAX_BG_LIGHTNESS = 0.4;
    function modifyBgHSL({h, s, l, a}, pole) {
        const isDark = l < 0.5;
        const isBlue = h > 200 && h < 280;
        const isNeutral = s < 0.12 || (l > 0.8 && isBlue);
        if (isDark) {
            const lx = scale(l, 0, 0.5, 0, MAX_BG_LIGHTNESS);
            if (isNeutral) {
                const hx = pole.h;
                const sx = pole.s;
                return {h: hx, s: sx, l: lx, a};
            }
            return {h, s, l: lx, a};
        }
        let lx = scale(l, 0.5, 1, MAX_BG_LIGHTNESS, pole.l);
        if (isNeutral) {
            const hx = pole.h;
            const sx = pole.s;
            return {h: hx, s: sx, l: lx, a};
        }
        let hx = h;
        const isYellow = h > 60 && h < 180;
        if (isYellow) {
            const isCloserToGreen = h > 120;
            if (isCloserToGreen) {
                hx = scale(h, 120, 180, 135, 180);
            } else {
                hx = scale(h, 60, 120, 60, 105);
            }
        }
        if (hx > 40 && hx < 80) {
            lx *= 0.75;
        }
        return {h: hx, s, l: lx, a};
    }
    function _modifyBackgroundColor(rgb, theme) {
        if (theme.mode === 0) {
            return modifyLightSchemeColor(rgb, theme);
        }
        const pole = getBgPole(theme);
        return modifyColorWithCache(rgb, theme, modifyBgHSL, pole);
    }
    function modifyBackgroundColor(
        rgb,
        theme,
        shouldRegisterColorVariable = true
    ) {
        if (!shouldRegisterColorVariable) {
            return _modifyBackgroundColor(rgb, theme);
        }
        return modifyAndRegisterColor(
            "background",
            rgb,
            theme,
            _modifyBackgroundColor
        );
    }
    const MIN_FG_LIGHTNESS = 0.55;
    function modifyBlueFgHue(hue) {
        return scale(hue, 205, 245, 205, 220);
    }
    function modifyFgHSL({h, s, l, a}, pole) {
        const isLight = l > 0.5;
        const isNeutral = l < 0.2 || s < 0.24;
        const isBlue = !isNeutral && h > 205 && h < 245;
        if (isLight) {
            const lx = scale(l, 0.5, 1, MIN_FG_LIGHTNESS, pole.l);
            if (isNeutral) {
                const hx = pole.h;
                const sx = pole.s;
                return {h: hx, s: sx, l: lx, a};
            }
            let hx = h;
            if (isBlue) {
                hx = modifyBlueFgHue(h);
            }
            return {h: hx, s, l: lx, a};
        }
        if (isNeutral) {
            const hx = pole.h;
            const sx = pole.s;
            const lx = scale(l, 0, 0.5, pole.l, MIN_FG_LIGHTNESS);
            return {h: hx, s: sx, l: lx, a};
        }
        let hx = h;
        let lx;
        if (isBlue) {
            hx = modifyBlueFgHue(h);
            lx = scale(l, 0, 0.5, pole.l, Math.min(1, MIN_FG_LIGHTNESS + 0.05));
        } else {
            lx = scale(l, 0, 0.5, pole.l, MIN_FG_LIGHTNESS);
        }
        return {h: hx, s, l: lx, a};
    }
    function _modifyForegroundColor(rgb, theme) {
        if (theme.mode === 0) {
            return modifyLightSchemeColor(rgb, theme);
        }
        const pole = getFgPole(theme);
        return modifyColorWithCache(rgb, theme, modifyFgHSL, pole);
    }
    function modifyForegroundColor(
        rgb,
        theme,
        shouldRegisterColorVariable = true
    ) {
        if (!shouldRegisterColorVariable) {
            return _modifyForegroundColor(rgb, theme);
        }
        return modifyAndRegisterColor(
            "text",
            rgb,
            theme,
            _modifyForegroundColor
        );
    }
    function modifyBorderHSL({h, s, l, a}, poleFg, poleBg) {
        const isDark = l < 0.5;
        const isNeutral = l < 0.2 || s < 0.24;
        let hx = h;
        let sx = s;
        if (isNeutral) {
            if (isDark) {
                hx = poleFg.h;
                sx = poleFg.s;
            } else {
                hx = poleBg.h;
                sx = poleBg.s;
            }
        }
        const lx = scale(l, 0, 1, 0.5, 0.2);
        return {h: hx, s: sx, l: lx, a};
    }
    function _modifyBorderColor(rgb, theme) {
        if (theme.mode === 0) {
            return modifyLightSchemeColor(rgb, theme);
        }
        const poleFg = getFgPole(theme);
        const poleBg = getBgPole(theme);
        return modifyColorWithCache(
            rgb,
            theme,
            modifyBorderHSL,
            poleFg,
            poleBg
        );
    }
    function modifyBorderColor(rgb, theme, shouldRegisterColorVariable = true) {
        if (!shouldRegisterColorVariable) {
            return _modifyBorderColor(rgb, theme);
        }
        return modifyAndRegisterColor("border", rgb, theme, _modifyBorderColor);
    }
    function modifyShadowColor(rgb, theme) {
        return modifyBackgroundColor(rgb, theme);
    }
    function modifyGradientColor(rgb, theme) {
        return modifyBackgroundColor(rgb, theme);
    }

    const gradientLength = "gradient".length;
    const conicGradient = "conic-";
    const conicGradientLength = conicGradient.length;
    const radialGradient = "radial-";
    const linearGradient = "linear-";
    function parseGradient(value) {
        const result = [];
        let index = 0;
        let startIndex = conicGradient.length;
        while ((index = value.indexOf("gradient", startIndex)) !== -1) {
            let typeGradient;
            [linearGradient, radialGradient, conicGradient].find(
                (possibleType) => {
                    if (index - possibleType.length >= 0) {
                        const possibleGradient = value.substring(
                            index - possibleType.length,
                            index
                        );
                        if (possibleGradient === possibleType) {
                            if (
                                value.slice(
                                    index - possibleType.length - 10,
                                    index - possibleType.length - 1
                                ) === "repeating"
                            ) {
                                typeGradient = `repeating-${possibleType}gradient`;
                                return true;
                            }
                            if (
                                value.slice(
                                    index - possibleType.length - 8,
                                    index - possibleType.length - 1
                                ) === "-webkit"
                            ) {
                                typeGradient = `-webkit-${possibleType}gradient`;
                                return true;
                            }
                            typeGradient = `${possibleType}gradient`;
                            return true;
                        }
                    }
                }
            );
            if (!typeGradient) {
                break;
            }
            const {start, end} = getParenthesesRange(
                value,
                index + gradientLength
            );
            const match = value.substring(start + 1, end - 1);
            startIndex = end + 1 + conicGradientLength;
            result.push({
                typeGradient,
                match,
                offset: typeGradient.length + 2,
                index: index - typeGradient.length + gradientLength,
                hasComma: true
            });
        }
        if (result.length) {
            result[result.length - 1].hasComma = false;
        }
        return result;
    }

    const STORAGE_KEY_IMAGE_DETAILS_LIST = "__darkreader__imageDetails_v2_list";
    const STORAGE_KEY_IMAGE_DETAILS_PREFIX = "__darkreader__imageDetails_v2_";
    const STORAGE_KEY_CSS_FETCH_PREFIX = "__darkreader__cssFetch_";
    let imageCacheTimeout = 0;
    const imageDetailsCacheQueue = new Map();
    const cachedImageUrls = [];
    function writeImageDetailsQueue() {
        imageDetailsCacheQueue.forEach((details, url) => {
            if (url && url.startsWith("https://")) {
                try {
                    const json = JSON.stringify(details);
                    sessionStorage.setItem(
                        `${STORAGE_KEY_IMAGE_DETAILS_PREFIX}${url}`,
                        json
                    );
                    cachedImageUrls.push(url);
                } catch (err) {}
            }
        });
        imageDetailsCacheQueue.clear();
        sessionStorage.setItem(
            STORAGE_KEY_IMAGE_DETAILS_LIST,
            JSON.stringify(cachedImageUrls)
        );
    }
    function writeImageDetailsCache(url, imageDetails) {
        if (!url || !url.startsWith("https://")) {
            return;
        }
        imageDetailsCacheQueue.set(url, imageDetails);
        clearTimeout(imageCacheTimeout);
        imageCacheTimeout = setTimeout(writeImageDetailsQueue, 1000);
    }
    function readImageDetailsCache(targetMap) {
        try {
            const jsonList = sessionStorage.getItem(
                STORAGE_KEY_IMAGE_DETAILS_LIST
            );
            if (!jsonList) {
                return;
            }
            const list = JSON.parse(jsonList);
            list.forEach((url) => {
                const json = sessionStorage.getItem(
                    `${STORAGE_KEY_IMAGE_DETAILS_PREFIX}${url}`
                );
                if (json) {
                    const details = JSON.parse(json);
                    targetMap.set(url, details);
                }
            });
        } catch (err) {}
    }
    function writeCSSFetchCache(url, cssText) {
        const key = `${STORAGE_KEY_CSS_FETCH_PREFIX}${url}`;
        try {
            sessionStorage.setItem(key, cssText);
        } catch (err) {}
    }
    function readCSSFetchCache(url) {
        const key = `${STORAGE_KEY_CSS_FETCH_PREFIX}${url}`;
        try {
            return sessionStorage.getItem(key) ?? null;
        } catch (err) {}
        return null;
    }

    function toSVGMatrix(matrix) {
        return matrix
            .slice(0, 4)
            .map((m) => m.map((m) => m.toFixed(3)).join(" "))
            .join(" ");
    }
    function getSVGFilterMatrixValue(config) {
        return toSVGMatrix(createFilterMatrix(config));
    }

    const MAX_FRAME_DURATION = 1000 / 60;
    class AsyncQueue {
        constructor() {
            this.queue = [];
            this.timerId = null;
        }
        addTask(task) {
            this.queue.push(task);
            this.scheduleFrame();
        }
        stop() {
            if (this.timerId !== null) {
                cancelAnimationFrame(this.timerId);
                this.timerId = null;
            }
            this.queue = [];
        }
        scheduleFrame() {
            if (this.timerId) {
                return;
            }
            this.timerId = requestAnimationFrame(() => {
                this.timerId = null;
                const start = Date.now();
                let cb;
                while ((cb = this.queue.shift())) {
                    cb();
                    if (Date.now() - start >= MAX_FRAME_DURATION) {
                        this.scheduleFrame();
                        break;
                    }
                }
            });
        }
    }

    async function bgFetch(request) {
        if (window.DarkReader?.Plugins?.fetch) {
            return window.DarkReader.Plugins.fetch(request);
        }
        const parsedURL = new URL(request.url);
        if (
            parsedURL.origin !== request.origin &&
            shouldIgnoreCors(parsedURL)
        ) {
            throw new Error("Cross-origin limit reached");
        }
        // sobrio: asked for right here (setFetchMethod), not with a message to itself.
        const response = await callFetchMethod(request.url);
        return request.responseType === "data-url"
            ? await readResponseAsDataURL(response)
            : await response.text();
    }

    const imageManager = new AsyncQueue();
    async function getImageDetails(url) {
        return new Promise(async (resolve, reject) => {
            try {
                let dataURL = url.startsWith("data:")
                    ? url
                    : await getDataURL(url);
                const blob =
                    tryConvertDataURLToBlobSync(dataURL) ??
                    (await loadAsBlob(url));
                let image;
                let useViewBox = false;
                if (dataURL.startsWith("data:image/svg+xml")) {
                    const commaIndex = dataURL.indexOf(",");
                    if (commaIndex >= 0) {
                        let svgText = dataURL.slice(commaIndex + 1);
                        const encoding = dataURL
                            .slice(0, commaIndex)
                            .split(";")[1];
                        if (encoding === "base64") {
                            if (svgText.includes("%")) {
                                svgText = decodeURIComponent(svgText);
                            }
                            svgText = atob(svgText);
                        } else if (svgText.startsWith("%3c")) {
                            svgText = decodeURIComponent(svgText);
                        }
                        if (svgText.startsWith("<svg ")) {
                            const closingIndex = svgText.indexOf(">");
                            const svgOpening = svgText
                                .slice(0, closingIndex + 1)
                                .toLocaleLowerCase();
                            if (
                                svgOpening.includes("viewbox=") &&
                                !svgOpening.includes("width=") &&
                                !svgOpening.includes("height=")
                            ) {
                                useViewBox = true;
                                const viewboxIndex =
                                    svgOpening.indexOf("viewbox=");
                                const quote = svgOpening[viewboxIndex + 8];
                                const viewboxCloseIndex = svgOpening.indexOf(
                                    quote,
                                    viewboxIndex + 9
                                );
                                const viewBox = svgOpening
                                    .slice(viewboxIndex + 9, viewboxCloseIndex)
                                    .split(" ")
                                    .map((x) => parseFloat(x));
                                if (
                                    viewBox.length === 4 &&
                                    !viewBox.some((x) => isNaN(x))
                                ) {
                                    const width = viewBox[2] - viewBox[0];
                                    const height = viewBox[3] - viewBox[1];
                                    dataURL = `data:image/svg+xml;base64,${btoa(`<svg width="${width}" height="${height}" ${svgText.slice(5)}`)}`;
                                }
                            }
                        }
                    }
                    image = await loadImage(dataURL);
                } else {
                    image =
                        (await tryCreateImageBitmap(blob)) ??
                        (await loadImage(dataURL));
                }
                imageManager.addTask(() => {
                    const analysis = analyzeImage(image);
                    resolve({
                        src: url,
                        dataURL: analysis.isLarge ? "" : dataURL,
                        width: image.width,
                        height: image.height,
                        useViewBox,
                        ...analysis
                    });
                });
            } catch (error) {
                reject(error);
            }
        });
    }
    async function getDataURL(url) {
        const parsedURL = new URL(url);
        if (parsedURL.origin === location.origin) {
            return await loadAsDataURL(url);
        }
        return await bgFetch({
            url,
            responseType: "data-url",
            origin: location.origin
        });
    }
    async function tryCreateImageBitmap(blob) {
        try {
            return await createImageBitmap(blob);
        } catch (err) {
            logWarn(
                `Unable to create image bitmap for type ${blob.type}: ${String(err)}`
            );
            return null;
        }
    }
    const INCOMPLETE_DOC_LOADING_IMAGE_LIMIT = 256;
    let loadingImagesCount = 0;
    async function loadImage(url) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(`Unable to load image ${url}`);
            if (
                ++loadingImagesCount <= INCOMPLETE_DOC_LOADING_IMAGE_LIMIT ||
                isReadyStateComplete()
            ) {
                image.src = url;
            } else {
                addReadyStateCompleteListener(() => (image.src = url));
            }
        });
    }
    const MAX_ANALYSIS_PIXELS_COUNT = 32 * 32;
    let canvas;
    let context;
    function createCanvas() {
        const maxWidth = MAX_ANALYSIS_PIXELS_COUNT;
        const maxHeight = MAX_ANALYSIS_PIXELS_COUNT;
        canvas = document.createElement("canvas");
        canvas.width = maxWidth;
        canvas.height = maxHeight;
        context = canvas.getContext("2d", {willReadFrequently: true});
        context.imageSmoothingEnabled = false;
    }
    function removeCanvas() {
        canvas = null;
        context = null;
    }
    const LARGE_IMAGE_PIXELS_COUNT = 512 * 512;
    function analyzeImage(image) {
        if (!canvas) {
            createCanvas();
        }
        let sw;
        let sh;
        if (image instanceof HTMLImageElement) {
            sw = image.naturalWidth;
            sh = image.naturalHeight;
        } else {
            sw = image.width;
            sh = image.height;
        }
        if (sw === 0 || sh === 0) {
            logWarn("Image is empty");
            return {
                isDark: false,
                isLight: false,
                isTransparent: false,
                isLarge: false,
                averageColor: null
            };
        }
        const isLarge = sw * sh > LARGE_IMAGE_PIXELS_COUNT;
        const sourcePixelsCount = sw * sh;
        const k = Math.min(
            1,
            Math.sqrt(MAX_ANALYSIS_PIXELS_COUNT / sourcePixelsCount)
        );
        const width = Math.ceil(sw * k);
        const height = Math.ceil(sh * k);
        context.clearRect(0, 0, width, height);
        context.drawImage(image, 0, 0, sw, sh, 0, 0, width, height);
        const imageData = context.getImageData(0, 0, width, height);
        const d = imageData.data;
        const TRANSPARENT_ALPHA_THRESHOLD = 0.05;
        const DARK_LIGHTNESS_THRESHOLD = 0.4;
        const LIGHT_LIGHTNESS_THRESHOLD = 0.7;
        let transparentPixelsCount = 0;
        let darkPixelsCount = 0;
        let lightPixelsCount = 0;
        let minLightness = 1;
        let maxLightness = 0;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let sumA = 0;
        let i, x, y;
        let r, g, b, a;
        let l;
        for (y = 0; y < height; y++) {
            for (x = 0; x < width; x++) {
                i = 4 * (y * width + x);
                r = d[i + 0];
                g = d[i + 1];
                b = d[i + 2];
                a = d[i + 3];
                sumR += r;
                sumG += g;
                sumB += b;
                sumA += a;
                if (a / 255 < TRANSPARENT_ALPHA_THRESHOLD) {
                    transparentPixelsCount++;
                } else {
                    l = getSRGBLightness(r, g, b);
                    if (l < DARK_LIGHTNESS_THRESHOLD) {
                        darkPixelsCount++;
                    }
                    if (l > LIGHT_LIGHTNESS_THRESHOLD) {
                        lightPixelsCount++;
                    }
                    if (l < minLightness) {
                        minLightness = l;
                    }
                    if (l > maxLightness) {
                        maxLightness = l;
                    }
                }
            }
        }
        const totalPixelsCount = width * height;
        const opaquePixelsCount = totalPixelsCount - transparentPixelsCount;
        const DARK_IMAGE_THRESHOLD = 0.7;
        const LIGHT_IMAGE_THRESHOLD = 0.7;
        const TRANSPARENT_IMAGE_THRESHOLD = 0.1;
        const SOLID_LIGHTNESS_DIFF_THRESHOLD = 0.1;
        const isSolid =
            sumA === totalPixelsCount * 255 &&
            maxLightness - minLightness < SOLID_LIGHTNESS_DIFF_THRESHOLD;
        const solidColor = isSolid
            ? {
                  r: Math.round(sumR / opaquePixelsCount),
                  g: Math.round(sumG / opaquePixelsCount),
                  b: Math.round(sumB / opaquePixelsCount),
                  a: opaquePixelsCount / totalPixelsCount
              }
            : null;
        return {
            isDark: darkPixelsCount / opaquePixelsCount >= DARK_IMAGE_THRESHOLD,
            isLight:
                lightPixelsCount / opaquePixelsCount >= LIGHT_IMAGE_THRESHOLD,
            isTransparent:
                transparentPixelsCount / totalPixelsCount >=
                TRANSPARENT_IMAGE_THRESHOLD,
            isLarge,
            solidColor
        };
    }
    let isBlobURLSupported = null;
    let canUseProxy = false;
    let blobURLCheckRequested = false;
    const blobURLCheckAwaiters = [];
    document.addEventListener(
        "__darkreader__inlineScriptsAllowed",
        () => (canUseProxy = true),
        {once: true}
    );
    async function requestBlobURLCheck() {
        if (!canUseProxy) {
            return;
        }
        if (blobURLCheckRequested) {
            return await new Promise((resolve) =>
                blobURLCheckAwaiters.push(resolve)
            );
        }
        blobURLCheckRequested = true;
        await new Promise((resolve) => {
            document.addEventListener(
                "__darkreader__blobURLCheckResponse",
                (e) => {
                    isBlobURLSupported = e.detail.blobURLAllowed;
                    resolve();
                    blobURLCheckAwaiters.forEach((r) => r());
                    blobURLCheckAwaiters.splice(0);
                },
                {once: true}
            );
            document.dispatchEvent(
                new CustomEvent("__darkreader__blobURLCheckRequest")
            );
        });
    }
    function isBlobURLCheckResultReady() {
        return isBlobURLSupported != null || !canUseProxy;
    }
    function onCSPError(err) {
        if (err.blockedURI === "blob") {
            isBlobURLSupported = false;
            document.removeEventListener("securitypolicyviolation", onCSPError);
        }
    }
    document.addEventListener("securitypolicyviolation", onCSPError);
    const filteredImageURLs = new Map();
    function getFilteredImageURL(
        {dataURL, width, height, useViewBox, src},
        theme
    ) {
        if (dataURL.startsWith("data:image/svg+xml")) {
            dataURL = escapeXML(dataURL);
        }
        const matrix = getSVGFilterMatrixValue(theme);
        const size = useViewBox
            ? `viewBox="0 0 ${width} ${height}"`
            : `width="${width}" height="${height}"`;
        const svg = [
            `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${size}>`,
            "<defs>",
            '<filter id="darkreader-image-filter">',
            `<feColorMatrix type="matrix" values="${matrix}" />`,
            "</filter>",
            "</defs>",
            `<image width="${width}" height="${height}" filter="url(#darkreader-image-filter)" xlink:href="${dataURL}" />`,
            "</svg>"
        ].join("");
        if (!isBlobURLSupported) {
            return `data:image/svg+xml;base64,${btoa(svg)}`;
        }
        const cached = filteredImageURLs.get(src);
        if (cached && cached.matrix === matrix) {
            return cached.url;
        }
        const bytes = new Uint8Array(svg.length);
        for (let i = 0; i < svg.length; i++) {
            bytes[i] = svg.charCodeAt(i);
        }
        const blob = new Blob([bytes], {type: "image/svg+xml"});
        const objectURL = URL.createObjectURL(blob);
        if (cached) {
            URL.revokeObjectURL(cached.url);
        }
        filteredImageURLs.set(src, {matrix, url: objectURL});
        return objectURL;
    }
    function getSolidColorImageURL({width, height, useViewBox}, color) {
        const size = useViewBox
            ? `viewBox="0 0 ${width} ${height}"`
            : `width="${width}" height="${height}"`;
        const svg = [
            `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${size}>`,
            `<rect width="100%" height="100%" fill="${escapeXML(color)}" />`,
            "</svg>"
        ].join("");
        return `data:image/svg+xml;base64,${btoa(svg)}`;
    }
    const xmlEscapeChars = {
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;"
    };
    function escapeXML(str) {
        return str.replace(/[<>&'"]/g, (c) => xmlEscapeChars[c] ?? c);
    }
    const dataURLBlobURLs = new Map();
    function tryConvertDataURLToBlobSync(dataURL) {
        const colonIndex = dataURL.indexOf(":");
        const semicolonIndex = dataURL.indexOf(";", colonIndex + 1);
        const commaIndex = dataURL.indexOf(",", semicolonIndex + 1);
        const encoding = dataURL
            .substring(semicolonIndex + 1, commaIndex)
            .toLocaleLowerCase();
        const mediaType = dataURL.substring(colonIndex + 1, semicolonIndex);
        if (encoding !== "base64" || !mediaType) {
            return null;
        }
        let base64Content = dataURL.substring(commaIndex + 1);
        if (base64Content.includes("%")) {
            base64Content = decodeURIComponent(base64Content);
        }
        const characters = atob(base64Content);
        const bytes = new Uint8Array(characters.length);
        for (let i = 0; i < characters.length; i++) {
            bytes[i] = characters.charCodeAt(i);
        }
        return new Blob([bytes], {type: mediaType});
    }
    async function tryConvertDataURLToBlobURL(dataURL) {
        if (!isBlobURLSupported) {
            return null;
        }
        const hash = getHashCode(dataURL);
        let blobURL = dataURLBlobURLs.get(hash);
        if (blobURL) {
            return blobURL;
        }
        let blob = tryConvertDataURLToBlobSync(dataURL);
        if (!blob) {
            const response = await fetch(dataURL);
            blob = await response.blob();
        }
        blobURL = URL.createObjectURL(blob);
        dataURLBlobURLs.set(hash, blobURL);
        return blobURL;
    }
    function cleanImageProcessingCache() {
        imageManager && imageManager.stop();
        removeCanvas();
        filteredImageURLs.forEach(({url}) => URL.revokeObjectURL(url));
        filteredImageURLs.clear();
        dataURLBlobURLs.forEach((u) => URL.revokeObjectURL(u));
        dataURLBlobURLs.clear();
    }

    function getPriority(ruleStyle, property) {
        return Boolean(ruleStyle && ruleStyle.getPropertyPriority(property));
    }
    function canFilterImage(url) {
        if (url.startsWith("data:")) {
            return true;
        }
        try {
            return new URL(url).origin === location.origin;
        } catch {
            return false;
        }
    }
    const bgPropsToCopy = [
        "background-clip",
        "background-position",
        "background-repeat",
        "background-size"
    ];
    function getModifiableCSSDeclaration(
        property,
        value,
        rule,
        variablesStore,
        ignoreImageSelectors,
        isCancelled
    ) {
        let modifier = null;
        if (property.startsWith("--")) {
            modifier = getVariableModifier(
                variablesStore,
                property,
                value,
                rule,
                ignoreImageSelectors,
                isCancelled
            );
        } else if (value.includes("var(")) {
            modifier = getVariableDependantModifier(
                variablesStore,
                property,
                value,
                rule,
                isCancelled
            );
        } else if (property === "color-scheme") {
            modifier = getColorSchemeModifier();
        } else if (property === "scrollbar-color") {
            modifier = getScrollbarColorModifier(value);
        } else if (
            (property.includes("color") &&
                property !== "-webkit-print-color-adjust") ||
            property === "fill" ||
            property === "stroke" ||
            property === "stop-color"
        ) {
            if (
                property.startsWith("border") &&
                property !== "border-color" &&
                (value === "initial" || value === "currentcolor")
            ) {
                const borderSideProp = property.substring(
                    0,
                    property.length - 6
                );
                const borderSideVal =
                    rule.style.getPropertyValue(borderSideProp);
                const borderStyleVal =
                    rule.style.getPropertyValue("border-style");
                if (
                    borderSideVal.startsWith("0px") ||
                    borderSideVal === "none" ||
                    borderStyleVal === "none"
                ) {
                    property = borderSideProp;
                    modifier = borderSideVal;
                } else {
                    modifier = value;
                }
            } else {
                modifier = getColorModifier(property, value, rule);
            }
        } else if (
            property === "background-image" ||
            property === "list-style-image"
        ) {
            const media = getRuleMediaText(rule);
            const pushFilter = rule.selectorText
                ? (type) => pushFilterSelector(rule.wholeSelector, type, media)
                : null;
            modifier = getBgImageModifier(
                value,
                rule,
                ignoreImageSelectors,
                isCancelled,
                pushFilter
            );
        } else if (property.includes("shadow")) {
            modifier = getShadowModifier(value);
        } else if (bgPropsToCopy.includes(property) && value !== "initial") {
            modifier = value;
        }
        if (!modifier) {
            return null;
        }
        // sobrio: without its priority, which whoever asks has read already
        return {
            property,
            value: modifier,
            sourceValue: value
        };
    }
    function joinSelectors(...selectors) {
        return selectors.filter(Boolean).join(", ");
    }
    const hostsWithOddScrollbars = ["calendar.google.com"];
    function getModifiedUserAgentStyle(theme, isIFrame, styleSystemControls) {
        const lines = [];
        if (!isIFrame) {
            lines.push("html {");
            lines.push(
                `    background-color: ${modifyBackgroundColor({r: 255, g: 255, b: 255}, theme)} !important;`
            );
            lines.push("}");
        }
        if (isCSSColorSchemePropSupported && theme.mode === 1) {
            lines.push("html {");
            lines.push(`    color-scheme: dark !important;`);
            lines.push("}");
            lines.push("iframe {");
            lines.push(`    color-scheme: dark !important;`);
            lines.push("}");
        }
        const bgSelectors = joinSelectors(
            isIFrame ? "" : "html, body",
            styleSystemControls ? "input, textarea, select, button, dialog" : ""
        );
        if (bgSelectors) {
            lines.push(`${bgSelectors} {`);
            lines.push(
                `    background-color: ${modifyBackgroundColor({r: 255, g: 255, b: 255}, theme)};`
            );
            lines.push("}");
        }
        lines.push(
            `${joinSelectors("html, body", styleSystemControls ? "input, textarea, select, button" : "")} {`
        );
        lines.push(
            `    border-color: ${modifyBorderColor({r: 76, g: 76, b: 76}, theme)};`
        );
        lines.push(
            `    color: ${modifyForegroundColor({r: 0, g: 0, b: 0}, theme)};`
        );
        lines.push("}");
        lines.push("a {");
        lines.push(
            `    color: ${modifyForegroundColor({r: 0, g: 64, b: 255}, theme)};`
        );
        lines.push("}");
        lines.push("table {");
        lines.push(
            `    border-color: ${modifyBorderColor({r: 128, g: 128, b: 128}, theme)};`
        );
        lines.push("}");
        lines.push("mark {");
        lines.push(
            `    color: ${modifyForegroundColor({r: 0, g: 0, b: 0}, theme)};`
        );
        lines.push("}");
        lines.push("::placeholder {");
        lines.push(
            `    color: ${modifyForegroundColor({r: 169, g: 169, b: 169}, theme)};`
        );
        lines.push("}");
        lines.push("input:-webkit-autofill,");
        lines.push("textarea:-webkit-autofill,");
        lines.push("select:-webkit-autofill {");
        lines.push(
            `    background-color: ${modifyBackgroundColor({r: 250, g: 255, b: 189}, theme)} !important;`
        );
        lines.push(
            `    color: ${modifyForegroundColor({r: 0, g: 0, b: 0}, theme)} !important;`
        );
        lines.push("}");
        if (
            theme.scrollbarColor &&
            !hostsWithOddScrollbars.includes(location.hostname)
        ) {
            lines.push(getModifiedScrollbarStyle(theme));
        }
        if (theme.selectionColor) {
            lines.push(getModifiedSelectionStyle(theme));
        }
        if (isLayerRuleSupported) {
            lines.unshift(`@layer darkreader {`);
            lines.push("}");
        }
        return lines.join("\n");
    }
    function getSelectionColor(theme) {
        let backgroundColorSelection;
        let foregroundColorSelection;
        if (theme.selectionColor === "auto") {
            backgroundColorSelection = modifyBackgroundColor(
                {r: 0, g: 96, b: 212},
                {...theme, grayscale: 0}
            );
            foregroundColorSelection = modifyForegroundColor(
                {r: 255, g: 255, b: 255},
                {...theme, grayscale: 0}
            );
        } else {
            const rgb = parseColorWithCache(theme.selectionColor);
            const hsl = rgbToHSL(rgb);
            backgroundColorSelection = theme.selectionColor;
            if (hsl.l < 0.5) {
                foregroundColorSelection = "#FFF";
            } else {
                foregroundColorSelection = "#000";
            }
        }
        return {backgroundColorSelection, foregroundColorSelection};
    }
    function getModifiedSelectionStyle(theme) {
        const lines = [];
        const modifiedSelectionColor = getSelectionColor(theme);
        const backgroundColorSelection =
            modifiedSelectionColor.backgroundColorSelection;
        const foregroundColorSelection =
            modifiedSelectionColor.foregroundColorSelection;
        ["::selection", "::-moz-selection"].forEach((selection) => {
            lines.push(`${selection} {`);
            lines.push(
                `    background-color: ${backgroundColorSelection} !important;`
            );
            lines.push(`    color: ${foregroundColorSelection} !important;`);
            lines.push("}");
        });
        return lines.join("\n");
    }
    function getModifiedScrollbarStyle(theme) {
        let colorTrack;
        let colorThumb;
        if (theme.scrollbarColor === "auto") {
            colorTrack = modifyBackgroundColor({r: 241, g: 241, b: 241}, theme);
            colorThumb = modifyBackgroundColor({r: 176, g: 176, b: 176}, theme);
        } else {
            const rgb = parseColorWithCache(theme.scrollbarColor);
            const hsl = rgbToHSL(rgb);
            const darken = (darker) => ({
                ...hsl,
                l: clamp(hsl.l - darker, 0, 1)
            });
            colorTrack = hslToString(darken(0.4));
            colorThumb = hslToString(hsl);
        }
        return [
            `* {`,
            `    scrollbar-color: ${colorThumb} ${colorTrack};`,
            `}`
        ].join("\n");
    }
    function getModifiedFallbackStyle(theme, {strict}) {
        const factory = defaultFallbackFactory;
        return factory(theme, {strict});
    }
    function defaultFallbackFactory(theme, {strict}) {
        const lines = [];
        lines.push(
            `html, body, ${strict ? "body :not(iframe)" : "body > :not(iframe)"} {`
        );
        lines.push(
            `    background-color: ${modifyBackgroundColor({r: 255, g: 255, b: 255}, theme)} !important;`
        );
        lines.push(
            `    border-color: ${modifyBorderColor({r: 64, g: 64, b: 64}, theme)} !important;`
        );
        lines.push(
            `    color: ${modifyForegroundColor({r: 0, g: 0, b: 0}, theme)} !important;`
        );
        lines.push("}");
        lines.push(`div[style*="background-color: rgb(135, 135, 135)"] {`);
        lines.push(`    background-color: #878787 !important;`);
        lines.push("}");
        return lines.join("\n");
    }
    let addFilterSelector$1 = null;
    function setFilterSelectorHandler(fn) {
        addFilterSelector$1 = fn;
    }
    function pushFilterSelector(selector, type, media = "") {
        if (selector && addFilterSelector$1) {
            addFilterSelector$1(selector, type, media);
        }
    }
    const filterCompatibleProps = new Set([
        "background",
        "background-image",
        "list-style-image"
    ]);
    function isFilterCompatibleProp(property) {
        return filterCompatibleProps.has(property);
    }
    const unparsableColors = new Set([
        "inherit",
        "transparent",
        "initial",
        "currentcolor",
        "none",
        "unset",
        "auto"
    ]);
    function getColorModifier(prop, value, rule) {
        if (
            unparsableColors.has(value.toLowerCase()) &&
            !(prop === "color" && value === "initial")
        ) {
            return value;
        }
        let rgb = null;
        if (prop === "color" && value === "initial") {
            rgb = {r: 0, g: 0, b: 0, a: 1};
        } else {
            rgb = parseColorWithCache(value);
        }
        if (!rgb) {
            logWarn("Couldn't parse color", value);
            return null;
        }
        if (prop.includes("background")) {
            // sobrio: nearly no rule has a mask, and the reader knows which
            const maskImageValue = rule.isMasked === false ? "" : (rule.style.maskImage ?? rule.style.mask);
            if (
                maskImageValue &&
                !maskImageValue.startsWith("none") &&
                !maskImageValue.startsWith("linear-gradient")
            ) {
                return (theme) => modifyForegroundColor(rgb, theme);
            }
            return (theme) => modifyBackgroundColor(rgb, theme);
        }
        if (prop.includes("border") || prop.includes("outline")) {
            return (theme) => modifyBorderColor(rgb, theme);
        }
        return (theme) => modifyForegroundColor(rgb, theme);
    }
    const imageDetailsCache = new Map();
    const awaitingForImageLoading = new Map();
    let didTryLoadCache = false;
    function shouldIgnoreImage(selectorText, selectors) {
        if (!selectorText || selectors.length === 0) {
            return false;
        }
        if (selectors.some((s) => s === "*")) {
            return true;
        }
        const ruleSelectors = selectorText.split(/,\s*/g);
        for (let i = 0; i < selectors.length; i++) {
            const ignoredSelector = selectors[i];
            if (ignoredSelector.startsWith("^")) {
                const beginning = ignoredSelector.slice(1);
                if (ruleSelectors.some((s) => s.startsWith(beginning))) {
                    return true;
                }
            } else if (ignoredSelector.endsWith("$")) {
                const ending = ignoredSelector.slice(
                    0,
                    ignoredSelector.length - 1
                );
                if (ruleSelectors.some((s) => s.endsWith(ending))) {
                    return true;
                }
            } else if (ruleSelectors.some((s) => s === ignoredSelector)) {
                return true;
            }
        }
        return false;
    }
    const imageSelectorQueue = new Map();
    const imageSelectorNodeQueue = new Map();
    let isNodeQueueWaiting = false;
    let imageSelectorTimeoutId = null;
    let classObserver = null;
    // sobrio: all that wait, as one selector. Nearly no node brings the one of an image, and asking for
    // each of a few hundred, twice for each node, was half of the work of following a page.
    let imageSelectorList = null;
    const isItself = (node, selector) => isElement(node) && node.matches(selector);
    // sobrio: a browser goes straight to the class or the id one selector asks for, but it asks every element
    // for a list of them: 1 ms against 0.1 in a long article, for each icon of a sheet.
    // The element of a component is not among those inside of it: what is for its :host was never found.
    function hasMatch(root, selector) {
        return splitSelectors(selector).some((part) => part.includes(":host") || root.querySelector(part));
    }
    // A comma can be inside of an :is() too.
    function splitSelectors(selector) {
        const parts = [];
        for (let start = 0, end; start <= selector.length; start = end + 1) {
            end = findOutside(selector, ",", start, selector.length);
            parts.push(selector.slice(start, end).trim());
        }
        return parts;
    }
    // An image waits for the element it can be for: the one that has the ::before, or any other, that is asked
    // for. Only ::before and ::after were taken out: a > ::before was left as no selector, and a ::marker,
    // never found. And whatever its state is: nobody hears of one that is hovered, checked or opened, and the
    // icon it had then was the one of the page. Only for an image that is in the sheet itself: any other would
    // be downloaded before the page asks for it, if it ever does.
    const pseudoElements = /::[-\w]+(?:\([^()]*\))?/g;
    const states =
        /(?<!\\)(?::(?:hover|active|focus(?:-visible|-within)?|checked|indeterminate|enabled|disabled|(?:popover-)?open|target|(?:user-)?(?:in)?valid|placeholder-shown)(?![-\w(])|\[(?:aria-|data-|open|hidden|disabled)(?:"(?:\\.|[^"\\])*"|[^"\]])*\])/g;
    function getImageSelector(selector, url) {
        const all = (text, at) => (at === 0 || " >+~,(".includes(text[at - 1]) ? "*" : "");
        let text = selector.replace(pseudoElements, (_, at) => all(selector, at));
        if (url.startsWith("data:")) {
            for (let at; (at = text.search(/(?<!\\):(?:not|has)\(/)) >= 0; ) {
                const end = findOutside(text, ")", text.indexOf("(", at) + 1, text.length);
                text = text.slice(0, at) + all(text, at) + text.slice(end + 1);
            }
            text = text.replace(states, (_, at) => all(text, at));
        }
        return text;
    }
    function takeImageSelectors(node, selectors) {
        for (const selector of selectors) {
            if (hasMatch(node, selector) || isItself(node, selector)) {
                const callbacks = imageSelectorQueue.get(selector);
                imageSelectorQueue.delete(selector);
                imageSelectorList = null;
                callbacks.forEach((cb) => cb());
            }
        }
        if (imageSelectorQueue.size === 0) {
            classObserver?.disconnect();
            classObserver = null;
        }
    }
    // sobrio: a class that changes high up in the page, on its root or its body, had all that wait looked for
    // in the whole page, at each change: 100 ms while a long article loads, and 15 to 30 each time it is
    // scrolled past its header. In a node with this many inside only the selectors that name the class are
    // looked for. An element can also have come to match by another attribute or by its state, and be found
    // then by chance: the selectors that ask for more than classes are looked for a second later, once for
    // all the changes.
    const BIG_NODE = 500;
    function isBigNode(node) {
        return Boolean(node.firstElementChild && node.getElementsByTagName?.("*")[BIG_NODE]);
    }
    function getChangedClasses(element, oldValue) {
        const before = (oldValue ?? "").split(/\s+/);
        const after = Array.from(element.classList);
        return before
            .filter((name) => name && !after.includes(name))
            .concat(after.filter((name) => !before.includes(name)));
    }
    function checkImageSelectorsByClass(element, names) {
        const texts = names.map((name) => `.${CSS.escape(name)}`.toLowerCase());
        const selectors = Array.from(imageSelectorQueue.keys());
        takeImageSelectors(element, selectors.filter((selector) => {
            const text = selector.toLowerCase();
            return text.includes("[class") || texts.some((name) => text.includes(name));
        }));
        imageSelectorTimeoutId = imageSelectorTimeoutId || setTimeout(() => {
            imageSelectorTimeoutId = null;
            const others = Array.from(imageSelectorQueue.keys()).filter((selector) => /[#:[]/.test(selector));
            takeImageSelectors(document, others);
        }, 1000);
    }
    function checkImageSelectors(node) {
        const selectors = Array.from(imageSelectorQueue.keys());
        let isAny = true;
        if (selectors.length > 1 && !isBigNode(node)) {
            imageSelectorList = imageSelectorList || selectors.join(", ");
            isAny = node.querySelector(imageSelectorList) || isItself(node, imageSelectorList);
        }
        if (isAny) {
            takeImageSelectors(node, selectors);
        }
        if (imageSelectorQueue.size > 0 && !classObserver) {
            classObserver = new MutationObserver((mutations) => {
                mutations.forEach(({target, oldValue}) => {
                    if (!imageSelectorNodeQueue.has(target)) {
                        imageSelectorNodeQueue.set(target, isBigNode(target) ? new Set() : null);
                    }
                    const names = imageSelectorNodeQueue.get(target);
                    names && getChangedClasses(target, oldValue).forEach((name) => names.add(name));
                });
                if (!isNodeQueueWaiting) {
                    isNodeQueueWaiting = true;
                    onNextFrame(() => {
                        isNodeQueueWaiting = false;
                        imageSelectorNodeQueue.forEach((names, element) => {
                            if (names) {
                                checkImageSelectorsByClass(element, Array.from(names));
                            } else {
                                checkImageSelectors(element);
                            }
                        });
                        imageSelectorNodeQueue.clear();
                    });
                }
            });
            watchClasses(document.documentElement);
            shadowRootsWithOverrides.forEach(watchClasses);
        }
    }
    // sobrio: in the components too. A class that changed inside of one was not seen.
    function watchClasses(root) {
        classObserver?.observe(root, {
            attributes: true,
            attributeFilter: ["class"],
            attributeOldValue: true,
            subtree: true
        });
    }
    function getBgImageModifier(
        value,
        rule,
        ignoreImageSelectors,
        isCancelled,
        pushFilter = null
    ) {
        try {
            if (shouldIgnoreImage(rule.selectorText, ignoreImageSelectors)) {
                return value;
            }
            const gradients = parseGradient(value);
            const urls = getMatches(cssURLRegex, value);
            if (urls.length === 0 && gradients.length === 0) {
                return value;
            }
            const getIndices = (matches) => {
                let index = 0;
                return matches.map((match) => {
                    const valueIndex = value.indexOf(match, index);
                    index = valueIndex + match.length;
                    return {match, index: valueIndex};
                });
            };
            const matches = gradients
                .map((i) => ({type: "gradient", ...i}))
                .concat(
                    getIndices(urls).map((i) => ({
                        type: "url",
                        offset: 0,
                        ...i
                    }))
                )
                .sort((a, b) => (a.index > b.index ? 1 : -1));
            const getGradientModifier = (gradient) => {
                const {typeGradient, match, hasComma} = gradient;
                const colorStopRegex =
                    /^(from|color-stop|to)\(([^\(\)]*?,\s*)?(.*?)\)$/;
                // sobrio: at the commas, and the color up to the first space, outside of any parentheses. It was
                // a regular expression that took calc() for one more stop, and got lost with parentheses
                // inside others: the gradient came out broken, or with one missing.
                const stops = [];
                for (let start = 0, end; start < match.length; start = end + 1) {
                    end = findOutside(match, ",", start, match.length);
                    stops.push(match.slice(start, end).trim());
                }
                const parts = stops.map((part) => {
                    const space = findOutside(part, " ", 0, part.length);
                    let rgb = parseColorWithCache(part.slice(0, space));
                    if (rgb) {
                        return (theme) => `${modifyGradientColor(rgb, theme)}${part.slice(space)}`;
                    }
                    const colorStopMatch = part.match(colorStopRegex);
                    if (colorStopMatch) {
                        rgb = parseColorWithCache(colorStopMatch[3]);
                        if (rgb) {
                            return (theme) =>
                                `${colorStopMatch[1]}(${colorStopMatch[2] ? `${colorStopMatch[2]}, ` : ""}${modifyGradientColor(rgb, theme)})`;
                        }
                    }
                    return () => part;
                });
                return (theme) => {
                    return `${typeGradient}(${parts.map((modify) => modify(theme)).join(", ")})${hasComma ? ", " : ""}`;
                };
            };
            const getURLModifier = (urlValue) => {
                if (!didTryLoadCache) {
                    didTryLoadCache = true;
                    readImageDetailsCache(imageDetailsCache);
                }
                let url = getCSSURLValue(urlValue);
                const isURLEmpty = url.length === 0;
                const {parentStyleSheet} = rule;
                const ownerNode = parentStyleSheet?.ownerNode;
                const scope =
                    (parentStyleSheet && getSheetScope(parentStyleSheet)) ??
                    document;
                const baseURL =
                    parentStyleSheet && parentStyleSheet.href
                        ? getCSSBaseBath(parentStyleSheet.href)
                        : ownerNode?.baseURI || location.origin;
                url = getAbsoluteURL(baseURL, url);
                return async (theme) => {
                    if (isURLEmpty) {
                        return "url('')";
                    }
                    if (rule.selectorText) {
                        const selector = getImageSelector(rule.wholeSelector, url);
                        if (!hasMatch(scope, selector)) {
                            await new Promise((resolve) => {
                                resolve.isCancelled = isCancelled; // sobrio: for letGo
                                if (imageSelectorQueue.has(selector)) {
                                    imageSelectorQueue
                                        .get(selector)
                                        .push(resolve);
                                } else {
                                    imageSelectorQueue.set(selector, [resolve]);
                                    imageSelectorList = null;
                                }
                            });
                        }
                    }
                    // sobrio: proxy.js, which finds out whether the page takes blob: addresses, is back at the
                    // end of the task that turned the theme on, and this can be that task.
                    await null;
                    if (!isBlobURLCheckResultReady()) {
                        await requestBlobURLCheck();
                    }
                    let imageDetails = null;
                    if (imageDetailsCache.has(url)) {
                        imageDetails = imageDetailsCache.get(url);
                    } else {
                        try {
                            if (awaitingForImageLoading.has(url)) {
                                const awaiters =
                                    awaitingForImageLoading.get(url);
                                // sobrio: null when it can not be read, and then it is the page's, as for
                                // the first one that asked. The rule was left with no image: a variable
                                // that had one lost it.
                                imageDetails = await new Promise((resolve) =>
                                    awaiters.push(resolve)
                                );
                            } else {
                                awaitingForImageLoading.set(url, []);
                                imageDetails = await getImageDetails(url);
                                imageDetailsCache.set(url, imageDetails);
                                if (!url.startsWith("data:")) {
                                    const parsedURL = new URL(url);
                                    if (parsedURL.origin === location.origin) {
                                        writeImageDetailsCache(
                                            url,
                                            imageDetails
                                        );
                                    }
                                }
                                awaitingForImageLoading
                                    .get(url)
                                    .forEach((resolve) =>
                                        resolve(imageDetails)
                                    );
                                awaitingForImageLoading.delete(url);
                            }
                            if (isCancelled()) {
                                return null;
                            }
                        } catch (err) {
                            logWarn(err);
                            if (awaitingForImageLoading.has(url)) {
                                awaitingForImageLoading
                                    .get(url)
                                    .forEach((resolve) => resolve(null));
                                awaitingForImageLoading.delete(url);
                            }
                        }
                    }
                    if (imageDetails) {
                        const bgImageValue = getBgImageValue(
                            imageDetails,
                            theme
                        );
                        if (bgImageValue) {
                            return bgImageValue;
                        }
                    }
                    if (url.startsWith("data:")) {
                        const blobURL = await tryConvertDataURLToBlobURL(url);
                        if (blobURL) {
                            return `url("${blobURL}")`;
                        }
                    }
                    return `url("${url}")`;
                };
            };
            const isSafeToInvert = () => {
                const repeat = (
                    rule.style.backgroundRepeat || ""
                ).toLowerCase();
                const size = (rule.style.backgroundSize || "").toLowerCase();
                const isTiled =
                    repeat.length > 0 &&
                    repeat !== "no-repeat" &&
                    !repeat.includes("no-repeat");
                const isStretched =
                    size.includes("cover") ||
                    size.includes("contain") ||
                    size.includes("100%");
                return !isTiled && !isStretched;
            };
            const getBgImageValue = (imageDetails, theme) => {
                const {
                    isDark,
                    isLight,
                    isTransparent,
                    isLarge,
                    solidColor,
                    width
                } = imageDetails;
                let result = null;
                const logSrc = imageDetails.src.startsWith("data:")
                    ? "data:"
                    : imageDetails.src;
                if (isLarge && isLight && !isTransparent && theme.mode === 1) {
                    logInfo(`Hiding large light image ${logSrc}`);
                    result = "none";
                } else if (
                    isDark &&
                    isTransparent &&
                    theme.mode === 1 &&
                    width > 2
                ) {
                    logInfo(`Inverting dark image ${logSrc}`);
                    if (canFilterImage(imageDetails.src)) {
                        const inverted = getFilteredImageURL(imageDetails, {
                            ...theme,
                            sepia: clamp(theme.sepia + 10, 0, 100)
                        });
                        result = `url("${inverted}")`;
                    } else if (isSafeToInvert()) {
                        pushFilter?.("invert");
                    }
                } else if (isLight && !isTransparent && theme.mode === 1) {
                    if (solidColor) {
                        logInfo(`Replacing image with a solid color ${logSrc}`);
                        const darkColor = modifyBackgroundColor(
                            solidColor,
                            theme,
                            false
                        );
                        const solid = getSolidColorImageURL(
                            imageDetails,
                            darkColor
                        );
                        result = `url("${solid}")`;
                    } else if (canFilterImage(imageDetails.src)) {
                        logInfo(`Inverting light image ${logSrc}`);
                        const inverted = getFilteredImageURL(
                            imageDetails,
                            theme
                        );
                        result = `url("${inverted}")`;
                    } else if (isSafeToInvert()) {
                        pushFilter?.("invert");
                    }
                } else if (
                    theme.mode === 0 &&
                    isLight &&
                    imageDetails.dataURL
                ) {
                    logInfo(`Applying filter to image ${logSrc}`);
                    if (canFilterImage(imageDetails.src)) {
                        const filtered = getFilteredImageURL(imageDetails, {
                            ...theme,
                            brightness: clamp(theme.brightness - 10, 5, 200),
                            sepia: clamp(theme.sepia + 10, 0, 100)
                        });
                        result = `url("${filtered}")`;
                    } else {
                        pushFilter?.("dim");
                    }
                } else {
                    if (theme.mode === 1 && !canFilterImage(imageDetails.src)) {
                        pushFilter?.("none");
                    }
                    logInfo(`Not modifying the image ${logSrc}`);
                }
                return result;
            };
            const modifiers = [];
            let matchIndex = 0;
            let prevHasComma = false;
            matches.forEach(
                ({type, match, index, typeGradient, hasComma, offset}, i) => {
                    const matchStart = index;
                    const prefixStart = matchIndex;
                    const matchEnd = matchStart + match.length + offset;
                    matchIndex = matchEnd;
                    if (prefixStart !== matchStart) {
                        if (prevHasComma) {
                            modifiers.push(() => {
                                let betweenValue = value.substring(
                                    prefixStart,
                                    matchStart
                                );
                                if (betweenValue[0] === ",") {
                                    betweenValue = betweenValue.substring(1);
                                }
                                return betweenValue;
                            });
                        } else {
                            modifiers.push(() =>
                                value.substring(prefixStart, matchStart)
                            );
                        }
                    }
                    prevHasComma = hasComma || false;
                    if (type === "url") {
                        modifiers.push(getURLModifier(match));
                    } else if (type === "gradient") {
                        modifiers.push(
                            getGradientModifier({
                                match,
                                index,
                                typeGradient: typeGradient,
                                hasComma: hasComma || false,
                                offset
                            })
                        );
                    }
                    if (i === matches.length - 1) {
                        modifiers.push(() => value.substring(matchEnd));
                    }
                }
            );
            return (theme) => {
                const results = modifiers
                    .filter(Boolean)
                    .map((modify) => modify(theme));
                if (results.some((r) => r instanceof Promise)) {
                    return Promise.all(results).then((asyncResults) => {
                        return asyncResults.filter(Boolean).join("");
                    });
                }
                const combinedResult = results.join("");
                if (combinedResult.endsWith(", initial")) {
                    return combinedResult.slice(0, -9);
                }
                return combinedResult;
            };
        } catch (err) {
            logWarn(`Unable to parse gradient ${value}`, err);
            return null;
        }
    }
    function getShadowModifierWithInfo(value) {
        try {
            let index = 0;
            const colorMatches = getMatches(
                /(^|\s)(?!calc)([a-z]+\(.+?\)|#[0-9a-f]+|[a-z]+)(.*?(inset|outset)?($|,))/gi,
                value,
                2
            );
            let notParsed = 0;
            const modifiers = colorMatches.map((match, i) => {
                const prefixIndex = index;
                const matchIndex = value.indexOf(match, index);
                const matchEnd = matchIndex + match.length;
                index = matchEnd;
                const rgb = parseColorWithCache(match);
                if (!rgb) {
                    notParsed++;
                    // sobrio: when it is the last one, with what comes after it: the text ended half way, and
                    // took with it the rest of the rule
                    const end = i === colorMatches.length - 1 ? value.length : matchEnd;
                    return () => value.substring(prefixIndex, end);
                }
                return (theme) =>
                    `${value.substring(prefixIndex, matchIndex)}${modifyShadowColor(rgb, theme)}${i === colorMatches.length - 1 ? value.substring(matchEnd) : ""}`;
            });
            return (theme) => {
                const modified = modifiers
                    .map((modify) => modify(theme))
                    .join("");
                return {
                    matchesLength: colorMatches.length,
                    unparsableMatchesLength: notParsed,
                    result: modified
                };
            };
        } catch (err) {
            logWarn(`Unable to parse shadow ${value}`, err);
            return null;
        }
    }
    function getShadowModifier(value) {
        const shadowModifier = getShadowModifierWithInfo(value);
        if (!shadowModifier) {
            return null;
        }
        return (theme) => shadowModifier(theme).result;
    }
    function getScrollbarColorModifier(value) {
        const colorsMatch = value.match(
            /^\s*([a-z]+(\(.*\))?)\s+([a-z]+(\(.*\))?)\s*$/
        );
        if (!colorsMatch) {
            return value;
        }
        const thumb = parseColorWithCache(colorsMatch[1]);
        const track = parseColorWithCache(colorsMatch[3]);
        if (!thumb || !track) {
            logWarn(
                "Couldn't parse color",
                ...[thumb, track].filter((c) => !c)
            );
            return null;
        }
        return (theme) =>
            `${modifyForegroundColor(thumb, theme)} ${modifyBackgroundColor(track, theme)}`;
    }
    function getColorSchemeModifier() {
        return (theme) => (theme.mode === 0 ? "dark light" : "dark");
    }
    function getVariableModifier(
        variablesStore,
        prop,
        value,
        rule,
        ignoredImgSelectors,
        isCancelled
    ) {
        return variablesStore.getModifierForVariable({
            varName: prop,
            sourceValue: value,
            rule,
            ignoredImgSelectors,
            isCancelled
        });
    }
    // sobrio: isCancelled, for letGo
    function getVariableDependantModifier(variablesStore, prop, value, rule, isCancelled) {
        return variablesStore.getModifierForVarDependant(prop, value, rule, isCancelled);
    }
    function cleanModificationCache() {
        clearColorModificationCache();
        imageDetailsCache.clear();
        cleanImageProcessingCache();
        awaitingForImageLoading.clear();
        imageSelectorQueue.clear();
        imageSelectorList = null; // sobrio: it comes from the queue
        classObserver?.disconnect();
        classObserver = null;
    }

    const VAR_TYPE_BG_COLOR = 1 << 0;
    const VAR_TYPE_TEXT_COLOR = 1 << 1;
    const VAR_TYPE_BORDER_COLOR = 1 << 2;
    const VAR_TYPE_BG_IMG = 1 << 3;
    const shouldSetDefaultColor =
        !location.hostname.startsWith("www.ebay.") &&
        !location.hostname.includes(".ebay.");
    class VariablesStore {
        constructor() {
            this.varTypes = new Map();
            this.rulesQueue = new Set();
            this.inlineStyleQueue = [];
            this.definedVars = new Set();
            this.varRefs = new Map();
            this.unknownColorVars = new Set();
            this.unknownBgVars = new Set();
            this.undefinedVars = new Set();
            this.initialVarTypes = new Map();
            this.changedTypeVars = new Set();
            this.typeChangeSubscriptions = new Map();
            this.unstableVarValues = new Map();
            this.varFilterTypes = new Map();
            this.varsChanged = false;
            this.isMatching = false; // sobrio: see startMatch
            this.declaring = new Set(); // sobrio: the sheets to tell of the variables whose type changes
            this.varDeps = new Map(); // sobrio: the variables each value asks for, by the value
            this.filteredValues = new Map(); // sobrio: see watchFilterVars
            this.rootVarsText = ""; // sobrio: see putRootVars
        }
        clear() {
            this.varTypes.clear();
            this.rulesQueue.clear();
            this.inlineStyleQueue.splice(0);
            this.definedVars.clear();
            this.varRefs.clear();
            this.unknownColorVars.clear();
            this.unknownBgVars.clear();
            this.undefinedVars.clear();
            this.initialVarTypes.clear();
            this.changedTypeVars.clear();
            this.typeChangeSubscriptions.clear();
            this.unstableVarValues.clear();
            this.varFilterTypes.clear();
            this.isMatching = false;
            this.declaring.clear();
            this.varDeps.clear();
            this.filteredValues.clear();
        }
        isVarType(varName, typeNum) {
            return (
                this.varTypes.has(varName) &&
                (this.varTypes.get(varName) & typeNum) > 0
            );
        }
        addRulesForMatching(rules) {
            this.rulesQueue.add(rules);
        }
        addInlineStyleForMatching(style) {
            this.inlineStyleQueue.push(style);
        }
        // sobrio: a match starts with the first sheet that is read for it (readSheet), a few rules at a
        // time, and ends in matchVariablesAndDependents, whoever calls it.
        startMatch(withRules = true) {
            if (this.isMatching) {
                return;
            }
            this.isMatching = true;
            this.changedTypeVars.clear();
            this.initialVarTypes = new Map(this.varTypes);
            this.varsChanged = false;
            clearPassingDarkValues();
            if (withRules) {
                this.collectRootVariables();
            }
        }
        matchVariablesAndDependents() {
            const withRules = this.isMatching || this.rulesQueue.size > 0;
            if (!withRules && this.inlineStyleQueue.length === 0) {
                return;
            }
            this.collectVariablesAndVarDep();
            if (withRules) {
                this.collectRootVarDependents();
            }
            this.isMatching = false;
            if (!this.varsChanged) {
                return;
            }
            // sobrio: down to the last one. Of a variable made of another, made of another, only one step was
            // taken when they were declared in that order, and what asked for the first one had no color.
            const passOn = (v) => {
                const type = this.varTypes.get(v);
                this.varRefs.get(v).forEach((r) => {
                    if (type & ~this.varTypes.get(r)) {
                        this.resolveVariableType(r, type);
                        this.varRefs.has(r) && passOn(r);
                    }
                });
            };
            this.varRefs.forEach((refs, v) => this.varTypes.has(v) && passOn(v));
            this.unknownColorVars.forEach((v) => {
                if (this.unknownBgVars.has(v)) {
                    this.unknownColorVars.delete(v);
                    this.unknownBgVars.delete(v);
                    this.resolveVariableType(v, VAR_TYPE_BG_COLOR);
                } else if (
                    this.isVarType(
                        v,
                        VAR_TYPE_BG_COLOR |
                            VAR_TYPE_TEXT_COLOR |
                            VAR_TYPE_BORDER_COLOR
                    )
                ) {
                    this.unknownColorVars.delete(v);
                } else {
                    this.undefinedVars.add(v);
                }
            });
            this.unknownBgVars.forEach((v) => {
                const hasColor =
                    this.findVarRef(v, (ref) => {
                        return (
                            this.unknownColorVars.has(ref) ||
                            this.isVarType(
                                ref,
                                VAR_TYPE_BG_COLOR |
                                    VAR_TYPE_TEXT_COLOR |
                                    VAR_TYPE_BORDER_COLOR
                            )
                        );
                    }) != null;
                if (hasColor) {
                    this.iterateVarRefs(v, (ref) => {
                        this.resolveVariableType(ref, VAR_TYPE_BG_COLOR);
                    });
                } else if (
                    this.isVarType(v, VAR_TYPE_BG_COLOR | VAR_TYPE_BG_IMG)
                ) {
                    this.unknownBgVars.delete(v);
                } else {
                    this.undefinedVars.add(v);
                }
            });
            if (this.changedTypeVars.size === 0) {
                return;
            }
            clearPassingDarkValues();
            this.declaring.forEach((typesChanged) => typesChanged(this.changedTypeVars));
            this.changedTypeVars.forEach((varName) => {
                if (this.typeChangeSubscriptions.has(varName)) {
                    this.typeChangeSubscriptions
                        .get(varName)
                        .forEach((callback) => {
                            callback();
                        });
                }
            });
            this.changedTypeVars.clear();
            this.pushFilterSelectors();
        }
        getModifierForVariable(options) {
            return (theme) => {
                const {
                    varName,
                    sourceValue,
                    rule,
                    ignoredImgSelectors,
                    isCancelled
                } = options;
                const getDeclarations = () => {
                    const declarations = [];
                    const isMadeOfVariables =
                        isVarDependant(sourceValue) &&
                        isConstructedColorVar(sourceValue);
                    const addModifiedValue = (
                        typeNum,
                        varNameWrapper,
                        colorModifier
                    ) => {
                        if (!this.isVarType(varName, typeNum)) {
                            return;
                        }
                        const property = varNameWrapper(varName);
                        let modifiedValue;
                        const {known, made} = darkVariables.get(typeNum);
                        const values = isMadeOfVariables ? made : known;
                        if (values.has(sourceValue)) {
                            modifiedValue = values.get(sourceValue);
                        } else if (isVarDependant(sourceValue)) {
                            if (isMadeOfVariables) {
                                let value = insertVarValues(
                                    sourceValue,
                                    this.unstableVarValues
                                );
                                if (!value) {
                                    value =
                                        typeNum === VAR_TYPE_BG_COLOR
                                            ? "#ffffff"
                                            : "#000000";
                                }
                                modifiedValue = colorModifier(value, theme);
                            } else {
                                modifiedValue = replaceCSSVariablesNames(
                                    sourceValue,
                                    (v) => varNameWrapper(v),
                                    (fallback) => colorModifier(fallback, theme)
                                );
                            }
                        } else {
                            modifiedValue = colorModifier(sourceValue, theme);
                        }
                        values.set(sourceValue, modifiedValue);
                        declarations.push({
                            property,
                            value: modifiedValue
                        });
                    };
                    addModifiedValue(
                        VAR_TYPE_BG_COLOR,
                        wrapBgColorVariableName,
                        tryModifyBgColor
                    );
                    addModifiedValue(
                        VAR_TYPE_TEXT_COLOR,
                        wrapTextColorVariableName,
                        tryModifyTextColor
                    );
                    addModifiedValue(
                        VAR_TYPE_BORDER_COLOR,
                        wrapBorderColorVariableName,
                        tryModifyBorderColor
                    );
                    if (this.isVarType(varName, VAR_TYPE_BG_IMG)) {
                        const property = wrapBgImgVariableName(varName);
                        let modifiedValue = sourceValue;
                        if (isVarDependant(sourceValue)) {
                            modifiedValue = replaceCSSVariablesNames(
                                sourceValue,
                                (v) => wrapBgColorVariableName(v),
                                (fallback) => tryModifyBgColor(fallback, theme)
                            );
                        }
                        const pushFilter = rule.selectorText
                            ? (type) => this.setVarFilterType(varName, type)
                            : null;
                        const bgModifier = getBgImageModifier(
                            modifiedValue,
                            rule,
                            ignoredImgSelectors,
                            isCancelled,
                            pushFilter
                        );
                        modifiedValue =
                            typeof bgModifier === "function"
                                ? bgModifier(theme)
                                : bgModifier;
                        declarations.push({
                            property,
                            value: modifiedValue
                        });
                    }
                    return declarations;
                };
                // sobrio: and nothing else. With them went what had to be done when the type of the variable
                // was found later, for each declaration: the themes of GitHub have eleven thousand, and it
                // all lived as long as the page. See declaring.
                return getDeclarations();
            };
        }
        getModifierForVarDependant(property, sourceValue, rule, isCancelled) {
            if (rule && rule.selectorText && isFilterCompatibleProp(property)) {
                this.watchFilterVars(sourceValue, rule.wholeSelector);
            }
            const isConstructedColor = sourceValue.match(/^\s*(rgb|hsl)a?\(/);
            const isSimpleConstructedColor = sourceValue.match(
                /^rgba?\(var\(--[\-_A-Za-z0-9]+\)(\s*,?\/?\s*0?\.\d+)?\)$/
            );
            if (isConstructedColor && !isSimpleConstructedColor) {
                const isBg = property.startsWith("background");
                const isText = isTextColorProperty(property);
                return (theme) => {
                    let value = insertVarValues(
                        sourceValue,
                        this.unstableVarValues
                    );
                    if (!value) {
                        value = isBg ? "#ffffff" : "#000000";
                    }
                    const modifier = isBg
                        ? tryModifyBgColor
                        : isText
                          ? tryModifyTextColor
                          : tryModifyBorderColor;
                    return modifier(value, theme);
                };
            }
            if (
                property === "background-color" ||
                (isSimpleConstructedColor && property === "background")
            ) {
                return (theme) => {
                    const defaultFallback = shouldSetDefaultColor
                        ? tryModifyBgColor(
                              isConstructedColor ? "255, 255, 255" : "#ffffff",
                              theme
                          )
                        : "transparent";
                    return replaceCSSVariablesNames(
                        sourceValue,
                        (v) => wrapBgColorVariableName(v),
                        (fallback) => tryModifyBgColor(fallback, theme),
                        defaultFallback
                    );
                };
            }
            if (isTextColorProperty(property)) {
                return (theme) => {
                    const defaultFallback = tryModifyTextColor(
                        isConstructedColor ? "0, 0, 0" : "#000000",
                        theme
                    );
                    return replaceCSSVariablesNames(
                        sourceValue,
                        (v) => wrapTextColorVariableName(v),
                        (fallback) => tryModifyTextColor(fallback, theme),
                        defaultFallback
                    );
                };
            }
            if (
                property === "background" ||
                property === "background-image" ||
                property === "box-shadow"
            ) {
                return (theme) => {
                    const unknownVars = new Set();
                    const modify = () => {
                        const variableReplaced = replaceCSSVariablesNames(
                            sourceValue,
                            (v) => {
                                if (this.isVarType(v, VAR_TYPE_BG_COLOR)) {
                                    return wrapBgColorVariableName(v);
                                }
                                if (this.isVarType(v, VAR_TYPE_BG_IMG)) {
                                    return wrapBgImgVariableName(v);
                                }
                                unknownVars.add(v);
                                return v;
                            },
                            (fallback) => tryModifyBgColor(fallback, theme)
                        );
                        if (property === "box-shadow") {
                            const shadowModifier =
                                getShadowModifierWithInfo(variableReplaced);
                            const modifiedShadow = shadowModifier(theme);
                            if (
                                modifiedShadow.unparsableMatchesLength !==
                                modifiedShadow.matchesLength
                            ) {
                                return modifiedShadow.result;
                            }
                        }
                        return variableReplaced;
                    };
                    const modified = modify();
                    if (unknownVars.size > 0) {
                        if (isFallbackResolved(modified)) {
                            return modified;
                        }
                        return new Promise((resolve) => {
                            for (const unknownVar of unknownVars.values()) {
                                const callback = () => {
                                    this.unsubscribeFromVariableTypeChanges(
                                        unknownVar,
                                        callback
                                    );
                                    const newValue = modify();
                                    resolve(newValue);
                                };
                                callback.isCancelled = isCancelled; // sobrio: for letGo
                                this.subscribeForVarTypeChange(
                                    unknownVar,
                                    callback
                                );
                            }
                        });
                    }
                    return modified;
                };
            }
            if (
                property.startsWith("border") ||
                property.startsWith("outline")
            ) {
                return (theme) => {
                    return replaceCSSVariablesNames(
                        sourceValue,
                        (v) => wrapBorderColorVariableName(v),
                        (fallback) => tryModifyBorderColor(fallback, theme)
                    );
                };
            }
            return null;
        }
        subscribeForVarTypeChange(varName, callback) {
            if (!this.typeChangeSubscriptions.has(varName)) {
                this.typeChangeSubscriptions.set(varName, new Set());
            }
            const rootStore = this.typeChangeSubscriptions.get(varName);
            if (!rootStore.has(callback)) {
                rootStore.add(callback);
            }
        }
        unsubscribeFromVariableTypeChanges(varName, callback) {
            if (this.typeChangeSubscriptions.has(varName)) {
                this.typeChangeSubscriptions.get(varName).delete(callback);
            }
        }
        setVarFilterType(varName, type) {
            if (this.varFilterTypes.get(varName) === type) {
                return;
            }
            this.varFilterTypes.set(varName, type);
            this.pushFilterSelectors();
        }
        pushFilterSelectors() {
            if (this.varFilterTypes.size > 0) {
                this.filteredValues.forEach((selectors, value) =>
                    this.pushFilterSelectorsForValue(value, selectors)
                );
            }
        }
        pushFilterSelectorsForValue(sourceValue, selectors) {
            const types = new Set();
            this.iterateVarDeps(sourceValue, (v) =>
                this.iterateVarRefs(v, (ref) => types.add(this.varFilterTypes.get(ref)))
            );
            types.delete(undefined);
            types.forEach((type) =>
                selectors.forEach((selector) => pushFilterSelector(selector, type))
            );
        }
        // sobrio: the selectors whose image comes from variables, by the value that asks for them: hardly
        // ever is there an image to filter, and until then there is nothing else to do for them.
        watchFilterVars(sourceValue, selector) {
            let selectors = this.filteredValues.get(sourceValue);
            if (!selectors) {
                selectors = new Set();
                this.filteredValues.set(sourceValue, selectors);
            }
            if (!selectors.has(selector)) {
                selectors.add(selector);
                if (this.varFilterTypes.size > 0) {
                    this.pushFilterSelectorsForValue(sourceValue, [selector]);
                }
            }
        }
        collectVariablesAndVarDep() {
            this.rulesQueue.forEach((rules) => {
                if (!sheetsRead.has(rules)) {
                    runAtOnce(readSheet(rules));
                }
            });
            this.startMatch(false);
            this.inlineStyleQueue.forEach((style) => {
                this.collectVarsFromCSSDeclarations(style);
            });
            this.rulesQueue.clear();
            this.inlineStyleQueue.splice(0);
        }
        collectVarsFromCSSDeclarations(style) {
            iterateCSSDeclarations(style, (property, value) => {
                if (isVariable(property)) {
                    this.inspectVariable(property, value);
                }
                if (isVarDependant(value)) {
                    this.inspectVarDependant(property, value);
                }
            });
        }
        shouldProcessRootVariables() {
            return document.documentElement.getAttribute("style")?.includes("--");
        }
        collectRootVariables() {
            if (!this.shouldProcessRootVariables()) {
                return;
            }
            iterateCSSDeclarations(
                document.documentElement.style,
                (property, value) => {
                    if (isVariable(property)) {
                        this.inspectVariable(property, value);
                    }
                }
            );
        }
        inspectVariable(varName, value) {
            this.unstableVarValues.set(varName, value);
            const hasVar = isVarDependant(value);
            if (hasVar && isConstructedColorVar(value)) {
                if (!this.unknownColorVars.has(varName)) {
                    this.unknownColorVars.add(varName);
                    this.varsChanged = true;
                }
                this.definedVars.add(varName);
            }
            if (this.definedVars.has(varName)) {
                return;
            }
            this.definedVars.add(varName);
            this.varsChanged = true;
            const valueOrFallback = hasVar ? getVarFallback(value) : value;
            const isColor = Boolean(
                getRGBValues(valueOrFallback) ||
                parseColorWithCache(valueOrFallback)
            );
            if (isColor) {
                this.unknownColorVars.add(varName);
            } else if (
                valueOrFallback.includes("url(") ||
                valueOrFallback.includes("linear-gradient(") ||
                valueOrFallback.includes("radial-gradient(")
            ) {
                this.resolveVariableType(varName, VAR_TYPE_BG_IMG);
            }
        }
        resolveVariableType(varName, typeNum) {
            const initialType = this.initialVarTypes.get(varName) || 0;
            const currentType = this.varTypes.get(varName) || 0;
            const newType = currentType | typeNum;
            this.varTypes.set(varName, newType);
            if (newType !== initialType || this.undefinedVars.has(varName)) {
                this.changedTypeVars.add(varName);
                this.undefinedVars.delete(varName);
            }
            if (
                newType !== currentType ||
                this.unknownColorVars.has(varName) ||
                this.unknownBgVars.has(varName)
            ) {
                this.varsChanged = true;
            }
            this.unknownColorVars.delete(varName);
            // sobrio: one that is a color of text or of a border may still be a background, which was forgotten:
            // white behind a button stayed white if the same variable was the color of some text.
            if (typeNum & (VAR_TYPE_BG_COLOR | VAR_TYPE_BG_IMG)) {
                this.unknownBgVars.delete(varName);
            }
        }
        collectRootVarDependents() {
            if (!this.shouldProcessRootVariables()) {
                return;
            }
            iterateCSSDeclarations(
                document.documentElement.style,
                (property, value) => {
                    if (isVarDependant(value)) {
                        this.inspectVarDependant(property, value);
                    }
                }
            );
        }
        inspectVarDependant(property, value) {
            if (isVariable(property)) {
                this.iterateVarDeps(value, (ref) => {
                    if (!this.varRefs.has(property)) {
                        this.varRefs.set(property, new Set());
                    }
                    const refs = this.varRefs.get(property);
                    if (!refs.has(ref)) {
                        refs.add(ref);
                        this.varsChanged = true;
                    }
                });
            } else if (
                property === "background-color" ||
                property === "box-shadow"
            ) {
                this.iterateVarDeps(value, (v) =>
                    this.resolveVariableType(v, VAR_TYPE_BG_COLOR)
                );
            } else if (isTextColorProperty(property)) {
                this.iterateVarDeps(value, (v) =>
                    this.resolveVariableType(v, VAR_TYPE_TEXT_COLOR)
                );
            } else if (
                property.startsWith("border") ||
                property.startsWith("outline")
            ) {
                this.iterateVarDeps(value, (v) =>
                    this.resolveVariableType(v, VAR_TYPE_BORDER_COLOR)
                );
            } else if (
                property === "background" ||
                property === "background-image"
            ) {
                this.iterateVarDeps(value, (v) => {
                    if (
                        this.isVarType(v, VAR_TYPE_BG_COLOR | VAR_TYPE_BG_IMG)
                    ) {
                        return;
                    }
                    const isBgColor =
                        this.findVarRef(v, (ref) => {
                            return (
                                this.unknownColorVars.has(ref) ||
                                this.isVarType(
                                    ref,
                                    VAR_TYPE_BG_COLOR |
                                        VAR_TYPE_TEXT_COLOR |
                                        VAR_TYPE_BORDER_COLOR
                                )
                            );
                        }) != null;
                    this.iterateVarRefs(v, (ref) => {
                        if (isBgColor) {
                            this.resolveVariableType(ref, VAR_TYPE_BG_COLOR);
                        } else if (!this.unknownBgVars.has(ref)) {
                            this.unknownBgVars.add(ref);
                            this.varsChanged = true;
                        }
                    });
                });
            }
        }
        iterateVarDeps(value, iterator) {
            let varDeps = this.varDeps.get(value);
            if (!varDeps) {
                varDeps = new Set();
                iterateVarDependencies(value, (v) => varDeps.add(v));
                this.varDeps.set(value, varDeps);
            }
            varDeps.forEach((v) => iterator(v));
        }
        findVarRef(varName, iterator, visited = new Set()) {
            const queue = [varName];
            while (queue.length > 0) {
                const v = queue.pop();
                if (visited.has(v)) {
                    continue;
                }
                visited.add(v);
                if (iterator(v)) {
                    return v;
                }
                const refs = this.varRefs.get(v);
                if (refs) {
                    refs.forEach((ref) => queue.push(ref));
                }
            }
            return null;
        }
        iterateVarRefs(varName, iterator) {
            this.findVarRef(varName, (ref) => {
                iterator(ref);
                return false;
            });
        }
        setOnRootVariableChange(callback) {
            this.onRootVariableDefined = callback;
        }
        getRootVarsText(theme) {
            const declarations = new Map();
            iterateCSSDeclarations(
                document.documentElement.style,
                (property, value) => {
                    if (isVariable(property)) {
                        if (this.isVarType(property, VAR_TYPE_BG_COLOR)) {
                            declarations.set(
                                wrapBgColorVariableName(property),
                                tryModifyBgColor(value, theme)
                            );
                        }
                        if (this.isVarType(property, VAR_TYPE_TEXT_COLOR)) {
                            declarations.set(
                                wrapTextColorVariableName(property),
                                tryModifyTextColor(value, theme)
                            );
                        }
                        if (this.isVarType(property, VAR_TYPE_BORDER_COLOR)) {
                            declarations.set(
                                wrapBorderColorVariableName(property),
                                tryModifyBorderColor(value, theme)
                            );
                        }
                        this.subscribeForVarTypeChange(
                            property,
                            this.onRootVariableDefined
                        );
                    }
                }
            );
            const cssLines = [];
            cssLines.push(":root {");
            for (const [property, value] of declarations) {
                cssLines.push(`    ${property}: ${value};`);
            }
            cssLines.push("}");
            return cssLines.join("\n");
        }
        putRootVars(styleElement, theme) {
            const cssText = this.getRootVarsText(theme);
            const sheet = styleElement.sheet;
            if (sheet) {
                if (sheet.cssRules.length > 0) {
                    // sobrio: a page that keeps a number on its root, as how far it is scrolled, writes it at
                    // every frame, and the same rule went out and in: the whole page was styled again each time.
                    if (cssText === this.rootVarsText) {
                        return;
                    }
                    sheet.deleteRule(0);
                }
                sheet.insertRule(cssText);
            } else {
                styleElement.textContent = cssText;
            }
            this.rootVarsText = cssText;
        }
    }
    const variablesStore = new VariablesStore();

    // sobrio: from here to createStyleSheetModifier, whole, how a sheet is read and its dark one written. It
    // takes the place of iterateCSSRules and of the createStyleSheetModifier there was.
    //
    // The dark value of each value, once made: a site writes the same few hundred over and over
    // (GitHub, ten thousand declarations with a var(), eight hundred different). A map for each thing
    // Dark Reader does with a value; good while the theme is the same.
    const darkValues = {
        // of a value with no var() in it
        background: new Map(),
        color: new Map(),
        text: new Map(),
        border: new Map(),
        scrollbar: new Map(),
        scheme: new Map(),
        shadow: new Map(),
        image: new Map(),
        copied: new Map(),
        // of one that has
        backgroundWithVar: new Map(),
        textWithVar: new Map(),
        borderWithVar: new Map(),
        otherWithVar: new Map()
    };
    // Some depend on the variables too, on the types known of them and on their values: good until the next
    // match.
    const passingDarkValues = [];
    function createPassingDarkValues() {
        const values = Object.assign(new Map(), {arePassing: true});
        passingDarkValues.push(values);
        return values;
    }
    const madeDarkValues = {
        background: createPassingDarkValues(),
        text: createPassingDarkValues(),
        border: createPassingDarkValues()
    };
    // Of the values that are given to variables, by the type of the variable.
    const darkVariables = new Map(
        [VAR_TYPE_BG_COLOR, VAR_TYPE_TEXT_COLOR, VAR_TYPE_BORDER_COLOR].map((type) => [
            type,
            {known: new Map(), made: createPassingDarkValues()}
        ])
    );
    function clearPassingDarkValues() {
        passingDarkValues.forEach((values) => values.clear());
    }
    function clearDarkValues() {
        Object.values(darkValues).forEach((values) => values.clear());
        darkVariables.forEach(({known}) => known.clear());
        clearPassingDarkValues();
        forgetReadings();
    }
    // sobrio: what there is to do with each property, worked out once for each name.
    //   plain, withVar: where its dark values are, without and with a var(); null, nothing to do
    //   made: the same for a color made of variables, as rgb(var(--r), 0, 0)
    //   apart: of a shorthand that may have a color inside, what each value of it sets (takeApart)
    //   first: with a var(), a shorthand goes before the rest, in this order; -1 for the others
    const cssProps = new Map();
    const mayHoldColors =
        /--|color|background|border|outline|shadow|fill|stroke|image|list-style|text-decoration|text-emphasis|column-rule|caret|all:/g;
    function getCSSProp(name) {
        let prop = cssProps.get(name);
        if (prop === undefined) {
            prop = createCSSProp(name);
            cssProps.set(name, prop);
        }
        return prop;
    }
    function createCSSProp(name) {
        const prop = {
            name,
            isVariable: name.startsWith("--"),
            isBorderSide: name.startsWith("border-") && name !== "border-color",
            isLogical: /^border-(inline|block)/.test(name),
            isImage: name === "background-image" || name === "list-style-image",
            isFiltered: isFilterCompatibleProp(name),
            plain: null,
            withVar: null,
            made: null,
            apart: name === "all" ? new Map() : null,
            first: -1
        };
        mayHoldColors.lastIndex = 0;
        if (prop.isVariable || prop.apart || !mayHoldColors.test(name)) {
            return prop;
        }
        const isBorder = name.startsWith("border") || name.startsWith("outline");
        const isText = isTextColorProperty(name);
        const isColor =
            (name.includes("color") && name !== "-webkit-print-color-adjust") ||
            name === "fill" ||
            name === "stroke";
        if (name === "color-scheme") {
            prop.plain = darkValues.scheme;
        } else if (name === "scrollbar-color") {
            prop.plain = darkValues.scrollbar;
        } else if (isColor) {
            prop.plain = name.includes("background")
                ? darkValues.background
                : name.includes("border") || name.includes("outline")
                  ? darkValues.border
                  : name === "color"
                    ? darkValues.color
                    : darkValues.text;
        } else if (prop.isImage) {
            prop.plain = darkValues.image;
        } else if (name.includes("shadow")) {
            prop.plain = darkValues.shadow;
        } else if (bgPropsToCopy.includes(name)) {
            prop.plain = darkValues.copied;
        }
        if (name === "background-color") {
            prop.withVar = darkValues.backgroundWithVar;
        } else if (isText) {
            prop.withVar = darkValues.textWithVar;
        } else if (["background", "background-image", "box-shadow"].includes(name)) {
            prop.withVar = createPassingDarkValues();
        } else if (isBorder) {
            prop.withVar = darkValues.borderWithVar;
        } else if (prop.plain) {
            prop.withVar = darkValues.otherWithVar;
        }
        prop.made =
            name === "background-color"
                ? madeDarkValues.background
                : isText
                  ? madeDarkValues.text
                  : isBorder
                    ? madeDarkValues.border
                    : createPassingDarkValues();
        // The browser knows its shorthands: they come out as something else.
        const longhands = Array.from(getScratchStyle(`${name}: inherit`, 1));
        if (longhands.length !== 1 || longhands[0] !== name) {
            prop.plain = null;
            prop.apart = longhands.some((longhand) => getCSSProp(longhand).plain) ? new Map() : null;
            prop.first = shorthandVarDependantProperties.indexOf(name);
            if (prop.first < 0) {
                prop.withVar = null;
            }
        }
        return prop;
    }
    // sobrio: a CSS-wide keyword given to a variable on :root or html is no value at all, the same as
    // not declaring it. Dark Reader takes a variable for a color only if the first value it reads is
    // one, and YouTube resets its theme variables to initial on :root before giving them their colors:
    // they stayed light.
    const cssWideKeyword = /^(initial|inherit|unset|revert|revert-layer)$/i;
    const rootSelector = /^\s*(:root|html)(\s*,\s*(:root|html|:host))*\s*$/i;
    // sobrio: a rule as the reader leaves it, for all that comes after: its selector and those of its
    // declarations that have something to do with colors, [property, value, important, …]. The browser's
    // own is looked for, by its place, only for the few that need more than that: each one that is
    // touched is three objects that Firefox keeps as long as the page.
    class SourceRule {
        constructor(selectorText, isMasked, group, index) {
            this.selectorText = selectorText;
            this.isMasked = isMasked;
            this.group = group;
            this.index = index;
            this.list = null;
            this.hasVariables = false; // it declares some
            this.isInspected = false; // it declares some or asks for them
            this.dark = null; // its text once built, when it is the same as long as the theme is
        }
        get style() {
            const rule = getGroupRules(this.group)?.[this.index];
            // The sheet can have changed since.
            return rule && (rule.selectorText ?? "&") === this.selectorText ? rule.style : getScratchStyle("");
        }
        get parentStyleSheet() {
            return getGroupRules(this.group)?.[0]?.parentStyleSheet;
        }
        // What it asks for by itself. The & of a rule inside of another is that one, and anywhere else it is the
        // root of the page: the icon of an &:hover never came, or had the whole page inverted.
        get wholeSelector() {
            let selector = this.selectorText;
            for (let {group} = this; group; group = group.parent) {
                if (group.text && !group.text.startsWith("@")) {
                    selector = selector.replace(nestingSelector, (part) => (part === "&" ? `:is(${group.text})` : part));
                }
            }
            return selector;
        }
    }
    const nestingSelector = /\\.|"(?:\\.|[^"\\])*"|&/gs; // and what can have an & that is not one
    // {rules, parent, index, media}: a sheet, or what is inside of a media query, a layer or the like; with
    // no rules yet when it was read from its text
    function getGroupRules(group) {
        if (!group.rules && group.parent) {
            group.rules = getGroupRules(group.parent)?.[group.index]?.cssRules;
        }
        return group.rules;
    }
    // sobrio: it comes from the text of the rule, which the browser gives in one call. Asking for each
    // property took half of the time on a big site. The style of a rule is looked at only where its text
    // is not enough. True, when it has rules inside. isBare, the text is only declarations: those of a rule
    // after another inside of it, or straight in its media query. They stayed light.
    function readStyleRule(text, group, index, sheet, isBare = false) {
        const open = isBare ? -1 : text.indexOf("{");
        const isNested = !isBare && text.indexOf("{", open + 1) > 0;
        mayHoldColors.lastIndex = Math.max(open, 0);
        if (!mayHoldColors.test(text)) {
            return isNested;
        }
        const rule = new SourceRule(
            isNested ? getGroupRules(group)[index].selectorText : isBare ? "&" : text.slice(0, open).trimEnd(),
            text.includes("mask"),
            group,
            index
        );
        const list =
            (!isNested && readDeclarations(text, open + 1, isBare ? text.length : text.length - 1)) || readStyle(rule.style);
        for (let i = 0; i < list.length; i += 3) {
            if (list[i].isVariable) {
                if (cssWideKeyword.test(list[i + 1]) && rootSelector.test(rule.selectorText)) {
                    list.splice(i, 3);
                    i -= 3;
                    continue;
                }
                rule.hasVariables = true;
            }
            rule.isInspected = rule.isInspected || list[i].isVariable || isVarDependant(list[i + 1]);
        }
        inspectVariables(rule, list);
        if (list.length > 0 && !(text.includes("all: revert") && rule.style.all === "revert")) {
            rule.list = list;
            sheet.entries.push(rule);
        }
        return isNested;
    }
    function inspectVariables({isInspected}, list) {
        for (let i = 0; isInspected && i < list.length; i += 3) {
            const {name, isVariable} = list[i];
            const value = list[i + 1];
            if (isVariable) {
                variablesStore.inspectVariable(name, value);
            }
            if (isVarDependant(value)) {
                variablesStore.inspectVarDependant(name, value);
            }
        }
    }
    const hardToCut = /["'\\]|url\(|\/\*/g;
    function isHardToCut(text, start = 0) {
        hardToCut.lastIndex = start;
        return hardToCut.test(text);
    }
    function readDeclarations(text, start, end) {
        const list = [];
        let shorthands = null;
        let isLogical = false;
        const isHard = isHardToCut(text, start);
        for (let at = start; at < end; ) {
            const colon = text.indexOf(":", at);
            if (colon < 0 || colon > end) {
                break;
            }
            let stop = isHard ? findOutside(text, ";", colon + 1, end) : text.indexOf(";", colon);
            if (stop < 0 || stop > end) {
                stop = end;
            }
            const name = text.slice(text[at] === " " ? at + 1 : at, colon);
            if (isHard && name.includes("\\")) {
                return null;
            }
            const prop = getCSSProp(name);
            isLogical = isLogical || prop.isLogical;
            at = stop + 1;
            if (!prop.isVariable && !prop.plain && !prop.withVar && !prop.apart) {
                continue;
            }
            let value = text.slice(colon + 1, stop).trim();
            const important = value.endsWith("!important");
            if (important) {
                value = value.slice(0, -10).trimEnd();
            }
            if (!value) {
                if (prop.isVariable) {
                    continue;
                }
                return null;
            }
            if (prop.isVariable) {
                list.push(prop, value, important);
            } else if (isVarDependant(value)) {
                if (prop.first >= 0) {
                    shorthands = shorthands || [];
                    shorthands.push([prop, value, important]);
                } else if (prop.withVar) {
                    list.push(prop, value, important);
                }
            } else if (prop.apart) {
                // As a keyword it can come from all: unset, which Chrome writes as every property there is.
                const longhands = name === "all" || cssWideKeyword.test(value) ? null : takeApart(prop, value);
                if (!longhands) {
                    return null;
                }
                for (let i = 0; i < longhands.length; i += 3) {
                    list.push(longhands[i], longhands[i + 1], important);
                }
            } else if (prop.plain) {
                list.push(prop, value, important);
            }
        }
        // border-left and border-inline are one thing and the last one counts: the text may have them in
        // another order.
        if (isLogical && list.some((prop, i) => i % 3 === 0 && prop.isBorderSide && !prop.isLogical)) {
            return null;
        }
        if (shorthands) {
            shorthands.sort(([a], [b]) => b.first - a.first);
            shorthands.forEach((declaration) => list.unshift(...declaration));
        }
        return list;
    }
    // sobrio: what a shorthand sets that has to do with colors. The browser is asked once for each value,
    // and on a style of ours: border: 1px solid #ddd is in hundreds of rules. null when it does not say it
    // all, and the rule has to be asked.
    function takeApart(prop, value) {
        let longhands = prop.apart.get(value);
        if (longhands === undefined) {
            const style = getScratchStyle(`${prop.name}: ${value}`);
            longhands = style.length > 0 && !isShortened(prop.name, value) ? readStyle(style) : null;
            if (value.length < 1000) {
                prop.apart.set(value, longhands); // a longer one is a picture, and a copy of it would stay
            }
        }
        return longhands;
    }
    // The text of a rule may be worth less than the rule. When the lists of a background do not have as many
    // layers as its images, Chrome fills them up with others, and its origin comes out as its clip too.
    // Firefox writes border-inline and border-block with the look of their first side.
    function isShortened(name, value) {
        return name === "background"
            ? value.includes("-box") || findOutside(value, ",", 0, value.length) < value.length
            : name === "border-inline" || name === "border-block";
    }
    const scratchStyles = [];
    function getScratchStyle(text, i = 0) {
        scratchStyles[i] = scratchStyles[i] || document.createElementNS("http://www.w3.org/1999/xhtml", "div").style;
        scratchStyles[i].cssText = text;
        return scratchStyles[i];
    }
    // The next one with no backslash of its own before it. An address can hold a whole font or a picture.
    function skipTo(text, char, start, end) {
        for (let i = text.indexOf(char, start); i >= 0 && i < end; i = text.indexOf(char, i + 1)) {
            let slashes = 0;
            while (text[i - 1 - slashes] === "\\") {
                slashes++;
            }
            if (slashes % 2 === 0) {
                return i;
            }
        }
        return end;
    }
    // The first of these characters outside of strings, brackets, addresses and comments. It goes from one
    // that says something to the next: a theme of GitHub is one rule of fifty thousand characters.
    const stopsFor = new Map();
    function findOutside(text, chars, start, end) {
        let stops = stopsFor.get(chars);
        if (!stops) {
            stops = new RegExp(`["'\\\\/()[\\]{}${chars}]`, "g");
            stopsFor.set(chars, stops);
        }
        let depth = 0;
        for (let i = start; ; i++) {
            stops.lastIndex = i;
            i = stops.test(text) ? stops.lastIndex - 1 : end;
            if (i >= end) {
                return end;
            }
            const char = text[i];
            if (depth === 0 && chars.includes(char)) {
                return i;
            }
            if (char === "\\") {
                i++;
            } else if (char === '"' || char === "'") {
                i = skipTo(text, char, i + 1, end);
            } else if (char === "/" && text[i + 1] === "*") {
                const close = text.indexOf("*/", i + 2);
                if (close < 0) {
                    return end;
                }
                i = close + 1;
            } else if (char === "(" && /url$/i.test(text.slice(i - 3, i)) && !/^\s*["']/.test(text.slice(i + 1, i + 9))) {
                i = skipTo(text, ")", i + 1, end);
            } else if (char === "(" || char === "[" || char === "{") {
                depth++;
            } else if ((char === ")" || char === "]" || char === "}") && depth > 0) {
                depth--;
            }
        }
    }
    function readStyle(style) {
        const list = [];
        iterateCSSDeclarations(style, (property, value) => {
            const prop = getCSSProp(property);
            if (prop.isVariable || (isVarDependant(value) ? prop.withVar : prop.plain)) {
                list.push(prop, value, getPriority(style, property));
            }
        });
        return list;
    }
    // sobrio: a sheet is gone through once. Its variables are found and its declarations noted in the
    // same go, and what was noted waits here, by the list of rules it came from, for the turn of the
    // sheet to be built (takeSheet). What nobody takes goes when the work ends.
    //   entries: a SourceRule for each rule with something in it; a text, where the rules of a media
    //   query, a layer or the like start; null, where they end
    //   texts, starts: of a sheet that was built already, the text of each of its rules, and where the
    //   entries of each one start
    const sheetsRead = new Map();
    function* readSheet(rules) {
        const before = readings.get(rules);
        const sheet = {
            top: {rules},
            entries: [],
            texts: before === undefined ? null : [],
            starts: [],
            length: rules.length,
            count: 0,
            imported: new Set(),
            hasFailedImport: false
        };
        variablesStore.startMatch();
        variablesStore.rulesQueue.delete(rules);
        yield* before ? readChanges(before, sheet) : readRules(sheet.top, sheet, false);
        if (sheetsRead.size === 0) {
            queueMicrotask(() => slicedWork || sheetsRead.clear());
        }
        sheetsRead.set(rules, sheet);
        return sheet;
    }
    function takeSheet(rules) {
        const sheet = sheetsRead.get(rules);
        sheetsRead.delete(rules);
        return sheet && sheet.length === rules.length ? sheet : null;
    }
    // sobrio: the last reading of a sheet that was built more than once, with the dark text of its rules
    // (dark); null, when it was once. A page that styles its components as it shows them adds a few rules
    // at a time to thousands, and the rest, before them and after them, is as it was.
    let readings = new WeakMap();
    function forgetReadings() {
        sheetsRead.clear();
        readings = new WeakMap();
    }
    function* readChanges(before, sheet) {
        const {texts, starts, entries} = before;
        const {rules} = sheet.top;
        const most = Math.min(rules.length, texts.length);
        let start = 0;
        while (start < most && rules[start]?.cssText === texts[start]) {
            if (++start % 16 === 0) {
                yield;
            }
        }
        let end = 0;
        while (end < most - start && rules[rules.length - 1 - end]?.cssText === texts[texts.length - 1 - end]) {
            if (++end % 16 === 0) {
                yield;
            }
        }
        // The last value declared for a variable is the one that counts: all are gone through, in order.
        const keep = (i, index) => {
            sheet.texts.push(texts[i]);
            sheet.starts.push(sheet.entries.length);
            for (let j = starts[i], next = starts[i + 1] ?? entries.length; j < next; j++) {
                const entry = entries[j];
                sheet.entries.push(entry);
                if (entry instanceof SourceRule) {
                    getOuterItem(entry).index = index;
                    inspectVariables(entry, entry.list);
                }
            }
        };
        for (let i = 0; i < start; i++) {
            keep(i, i);
        }
        const from = rules.length - end;
        yield* readRules(sheet.top, sheet, false, start, from);
        for (let i = 0; i < end; i++) {
            keep(texts.length - end + i, from + i);
        }
        readings.set(rules, sheet);
    }
    // The one that stands in the sheet itself: a rule, or the group it is in.
    function getOuterItem(item) {
        for (let {group} = item; group.parent; group = group.parent) {
            item = group;
        }
        return item;
    }
    function* readRules(group, sheet, isInStyleRule, from = 0, to = group.rules.length) {
        const {rules} = group;
        for (let i = from; i < to; i++) {
            const rule = rules[i];
            if (!rule) {
                break;
            }
            const text = rule.cssText;
            if (sheet.texts && group === sheet.top) {
                sheet.starts.push(sheet.entries.length);
                sheet.texts.push(text.startsWith("@import") ? null : text); // the sheet it brings can change
            }
            if (text[0] !== "@") {
                if (readStyleRule(text, group, i, sheet, isInStyleRule && !rule.selectorText)) {
                    yield* readNestedRules(rule, group, sheet);
                }
            } else if (text.startsWith("@import")) {
                try {
                    const importedSheet = rule.styleSheet; // null when it is not in yet
                    if (!sheet.imported.has(importedSheet)) {
                        sheet.imported.add(importedSheet);
                        yield* readRules({rules: importedSheet.cssRules}, sheet, false);
                    }
                } catch (err) {
                    sheet.hasFailedImport = true;
                }
            } else if (isInStyleRule) {
                // Declarations can be there too, between the rules: one by one.
                const inner = getInnerGroup(text.slice(0, findOutside(text, "{;", 0, text.length)).trimEnd());
                if (inner) {
                    yield* readGroup(inner, sheet, readRules({...inner, rules: rule.cssRules, parent: group}, sheet, true));
                }
            } else {
                yield* readAtRule({text, at: 0}, group, i, sheet);
            }
            if (++sheet.count % 16 === 0) {
                yield;
            }
        }
    }
    function* readNestedRules(rule, parent, sheet) {
        const rules = rule.cssRules;
        if (rules?.length > 0) {
            const group = {text: rule.selectorText, rules, parent};
            yield* readGroup(group, sheet, readRules(group, sheet, true));
        }
    }
    function* readGroup({text}, sheet, steps) {
        text && sheet.entries.push(text);
        yield* steps;
        text && sheet.entries.push(null);
    }
    // What is known of the group a prelude opens; null, when there is nothing to see in it.
    const innerGroups = new Map();
    function getInnerGroup(prelude) {
        let inner = innerGroups.get(prelude);
        if (inner === undefined) {
            inner = null;
            if (prelude.startsWith("@media")) {
                const media = prelude.slice(6).trim();
                inner = isScreenMedia(media) ? {text: prelude, media} : null;
            } else if (prelude.startsWith("@supports")) {
                inner = CSS.supports(prelude.slice(9).trim()) ? {text: ""} : null;
            } else if (prelude.startsWith("@layer") || prelude.startsWith("@container")) {
                inner = {text: prelude};
            }
            innerGroups.set(prelude, inner);
        }
        return inner;
    }
    // sobrio: the rules of a media query, a layer or the like come in one text, the one of the group:
    // two out of three on GitHub. cursor: {text, at}, left after the brace that closes it.
    function* readAtRule(cursor, parent, index, sheet) {
        const {text} = cursor;
        const isWhole = cursor.at === 0; // nothing comes after it
        const open = findOutside(text, "{;", cursor.at, text.length);
        const prelude = text.slice(cursor.at, open).trimEnd();
        cursor.at = open + 1;
        if (text[open] !== "{") {
            return;
        }
        const inner = getInnerGroup(prelude);
        if (inner) {
            yield* readGroup(inner, sheet, readGroupText(cursor, {...inner, parent, index, rules: null}, sheet));
        } else if (!isWhole) {
            cursor.at = findOutside(text, "}", cursor.at, text.length) + 1;
        }
    }
    function* readGroupText(cursor, group, sheet) {
        const {text} = cursor;
        for (let index = 0; ; index++) {
            let {at} = cursor;
            while (text.charCodeAt(at) <= 32) {
                at++;
            }
            if (at >= text.length || text[at] === "}") {
                cursor.at = at + 1;
                return;
            }
            cursor.at = at;
            if (text[at] === "@") {
                yield* readAtRule(cursor, group, index, sheet);
            } else {
                let ruleText = text.slice(at, text.indexOf("}", at) + 1);
                if (isHardToCut(ruleText) || ruleText.indexOf("{", ruleText.indexOf("{") + 1) > 0) {
                    const open = findOutside(text, "{", at, text.length);
                    ruleText = text.slice(at, findOutside(text, "}", open + 1, text.length) + 1);
                }
                if (!ruleText) {
                    return; // not closed: the browser always does
                }
                cursor.at = at + ruleText.length;
                if (readStyleRule(ruleText, group, index, sheet)) {
                    yield* readNestedRules(getGroupRules(group)[index], group, sheet);
                }
            }
            if (++sheet.count % 16 === 0) {
                yield;
            }
        }
    }
    function isScreenMedia(mediaText) {
        const media = mediaText.split(/,\s*/);
        return (
            media.some((m) => m.startsWith("screen") || m.startsWith("all") || m.startsWith("(")) ||
            !media.some((m) => ignoredMedia.some((i) => m.startsWith(i)))
        );
    }

    function runAtOnce(steps) {
        let step = steps.next();
        while (!step.done) {
            step = steps.next();
        }
        return step.value;
    }
    function getDeclarationText(property, value, important) {
        return ` ${property}: ${value}${important ? " !important" : ""};`;
    }
    // sobrio: many rules go to the page in one text (joinTexts), and a value with a parenthesis more or less
    // takes with it all the rules after it. A gradient with several inside others comes out like that.
    function isClosed(value) {
        let depth = 0;
        let quote = "";
        for (let i = 0; i < value.length && depth >= 0; i++) {
            const char = value[i];
            if (char === "\\") {
                i++;
            } else if (quote) {
                quote = char === quote ? "" : quote;
            } else if (char === '"' || char === "'") {
                quote = char;
            } else if (char === "(" || char === ")") {
                depth += char === "(" ? 1 : -1;
            }
        }
        return depth === 0 && !quote;
    }
    const colorFromVars = /^\s*(rgb|hsl)a?\(/;
    // sobrio: the dark rule of a SourceRule. Most are only a text, once made. The ones that change later are
    // kept as they are: those that declare variables, written again when the type of one is found, and
    // those that wait for an image.
    class DarkRule {
        constructor(source, sheetRules) {
            this.source = source;
            this.sheetRules = sheetRules; // the rules of the run that made it: out of use, when no longer in the sheet
            this.texts = []; // the text of each declaration
            this.late = null; // those that came later, by the place of theirs
            this.isLive = source.hasVariables;
            this.hasLate = false;
            this.isPassing = false; // good until the next match
            this.isOutdated = false;
            this.target = null; // the sheet or group it is in, and where
            this.index = -1;
        }
        getText() {
            const texts = this.late
                ? this.texts.map((text, place) => text + (this.late.get(place) || ""))
                : this.texts;
            return `${getDarkSelector(this.source.selectorText)} {${texts.join("")} }`;
        }
        isEmpty() {
            return !this.isLive && this.texts.every((text) => !text);
        }
        // Two with the same one are the same rule in the same state. What it comes from counts: the type of a
        // variable of theirs may not be known yet, or an image be on its way.
        getKey() {
            const {selectorText, list} = this.source;
            return `${selectorText} {${this.texts.join("")}}${list.map((item) => item.name ?? item).join()}`;
        }
        setDeclaration(at, options) {
            const {theme, ignoreImageAnalysis, isAsyncCancelled} = options;
            const {source} = this;
            const {list} = source;
            const prop = list[at];
            const value = list[at + 1];
            const important = list[at + 2];
            const place = at / 3;
            const {name} = prop;
            this.texts[place] = "";
            if (prop.isVariable) {
                getVariableModifier(variablesStore, name, value, source, ignoreImageAnalysis, isAsyncCancelled)(theme)
                    .forEach((declaration) => this.setText(place, declaration.property, declaration.value, important, options));
                return;
            }
            let known = prop.plain;
            if (isVarDependant(value)) {
                known = colorFromVars.test(value) ? prop.made : prop.withVar;
                this.isPassing = this.isPassing || known.arePassing === true;
                if (prop.isFiltered) {
                    variablesStore.watchFilterVars(value, source.wholeSelector);
                }
            } else if (
                (prop.isImage && (value.includes("url(") || ignoreImageAnalysis.length > 0)) ||
                (prop.isBorderSide && (value === "initial" || value === "currentcolor")) ||
                (source.isMasked && prop.plain === darkValues.background)
            ) {
                known = null; // it depends on the rest of the rule
            }
            let darkValue = known?.get(value);
            if (darkValue !== undefined) {
                this.setText(place, name, darkValue, important, options);
                return;
            }
            const mod = getModifiableCSSDeclaration(name, value, source, variablesStore, ignoreImageAnalysis, isAsyncCancelled);
            darkValue = mod && (typeof mod.value === "function" ? mod.value(theme) : mod.value);
            if (typeof darkValue === "string" && !isClosed(darkValue)) {
                darkValue = null;
            }
            if (known && !(darkValue instanceof Promise)) {
                known.set(value, darkValue || null);
            }
            // It can be another: border-top, where there is none, instead of its color.
            const isImportant = mod?.property === name ? important : Boolean(mod) && getPriority(source.style, mod.property);
            this.setText(place, mod?.property, darkValue, isImportant, options);
        }
        setText(place, property, value, important, options) {
            if (value instanceof Promise) {
                this.isLive = true;
                this.hasLate = true;
                value.then((lateValue) => {
                    if (!lateValue || !options.isInUse(this)) {
                        return;
                    }
                    this.late = this.late || new Map();
                    this.late.set(place, getDeclarationText(property, lateValue, important));
                    this.isOutdated = true;
                    asyncQueue.add(() => options.isInUse(this) && this.isOutdated && this.writeAgain());
                });
            } else if (value) {
                this.texts[place] += getDeclarationText(property, value, important);
            }
        }
        write() {
            this.isOutdated = false;
            this.target.insertRule(this.getText(), this.index);
        }
        writeAgain() {
            if (this.target) {
                this.target.deleteRule(this.index);
                this.write();
                overrideChanged(this.target.parentStyleSheet || this.target);
            }
        }
    }
    // sobrio: some selectors the browser gives are not taken back as they are.
    function getDarkSelector(selector) {
        const emptyIsWhereSelector =
            isChromium &&
            selector.startsWith(":is(") &&
            (selector.includes(":is()") ||
                selector.includes(":where()") ||
                (selector.includes(":where(") && selector.includes(":-moz")));
        if (emptyIsWhereSelector || selector.includes("::view-transition-")) {
            return ".darkreader-unsupported-selector";
        }
        return isChromium && selector.endsWith("::picker")
            ? selector.replaceAll("::picker", "::picker(select)")
            : selector;
    }
    // What goes in a sheet or a group, in order, is its parts: the text of a rule or of a whole group, a
    // live DarkRule, or a group with one inside, {text, parts}.
    function getPartKey(part) {
        if (typeof part === "string") {
            return part;
        }
        return part.parts ? getGroupText(part, getPartKey) : part.getKey();
    }
    function getGroupText({text, parts}, getText) {
        return `${text} {\n${parts.map(getText).join("\n")}\n}`;
    }
    // sobrio: it was in three passes over all the rules, with the functions that modify each declaration
    // kept for the next time under a key made of the text of the rule. The next time hardly ever comes
    // (what comes is another sheet) and on a big site that was half a million objects that lived as long
    // as the page. The declarations come read (takeSheet) and go straight to the text of each dark rule.
    function createStyleSheetModifier() {
        let runs = 0;
        let isBuilt = false;
        let hasNonLoadedLink = false;
        let wasRebuilt = false;
        let options = null; // those of the last run
        let inSheet = []; // the live rules in the sheet
        let making = null; // those of a run under way, not there yet
        // What the sheet was built with, part by part: {parts, isIn, first, length}. Known from the second
        // time on: most are built once, and it would be all their text again.
        let built = null;
        let outdated = [];
        function shouldRebuildStyle() {
            return hasNonLoadedLink && !wasRebuilt;
        }
        const isInUse = (darkRule) =>
            !options.isAsyncCancelled() &&
            (darkRule.sheetRules === inSheet || darkRule.sheetRules === making);
        // A match can find the types of hundreds of variables of the same rule (a theme's :root): it is
        // written again once, after the last one, before the task ends.
        function writeOutdated() {
            const darkRules = outdated;
            outdated = [];
            darkRules.forEach((darkRule) => darkRule.isOutdated && isInUse(darkRule) && darkRule.writeAgain());
        }
        function typesChanged(varNames) {
            [inSheet, making].forEach((darkRules) =>
                darkRules?.forEach((darkRule) => {
                    const {list, hasVariables} = darkRule.source;
                    let isChanged = false;
                    for (let i = 0; hasVariables && i < list.length; i += 3) {
                        if (list[i].isVariable && varNames.has(list[i].name)) {
                            darkRule.setDeclaration(i, options);
                            isChanged = true;
                        }
                    }
                    if (isChanged && darkRule.target) {
                        darkRule.isOutdated = true;
                        if (outdated.length === 0) {
                            queueMicrotask(writeOutdated);
                        }
                        outdated.push(darkRule);
                    }
                })
            );
        }
        function modifySheet(options) {
            runAtOnce(modifySheetSteps(options, false));
        }
        // sobrio: in steps, to run all at once (modifySheet) or in slices (runSliced). In slices, a run
        // that a newer one overtook, or whose style was dropped, stops at its next step and gives false.
        function* modifySheetSteps({sourceCSSRules, theme, ignoreImageAnalysis, force, prepareSheet, isAsyncCancelled}, sliced) {
            const run = ++runs;
            const stale = () => sliced && (run !== runs || isAsyncCancelled());
            if (hasNonLoadedLink) {
                wasRebuilt = true;
            }
            const reading = takeSheet(sourceCSSRules) || (yield* readSheet(sourceCSSRules));
            const {entries, hasFailedImport} = reading;
            sheetsRead.delete(sourceCSSRules);
            hasNonLoadedLink = hasNonLoadedLink || hasFailedImport;
            if (stale()) {
                return false;
            }
            options = {theme, ignoreImageAnalysis, isAsyncCancelled, isInUse};
            const liveRules = [];
            making = liveRules;
            // A group with nothing alive in it is a text like that of a rule, and goes in in one call.
            const top = {text: "", parts: [], isLive: false};
            const groups = [top];
            let count = 0;
            for (const entry of entries) {
                const group = groups[groups.length - 1];
                if (typeof entry === "string") {
                    groups.push({text: entry, parts: [], isLive: false});
                } else if (entry === null) {
                    groups.pop();
                    if (group.parts.length > 0) {
                        const outer = groups[groups.length - 1];
                        outer.isLive = outer.isLive || group.isLive;
                        outer.parts.push(group.isLive ? group : getGroupText(group, (text) => text));
                    }
                } else if (entry.dark !== null) {
                    entry.dark && group.parts.push(entry.dark);
                } else {
                    const darkRule = new DarkRule(entry, liveRules);
                    for (let i = 0; i < entry.list.length; i += 3) {
                        darkRule.setDeclaration(i, options);
                    }
                    if (darkRule.isLive) {
                        variablesStore.declaring.add(typesChanged);
                        liveRules.push(darkRule);
                        group.parts.push(darkRule);
                        group.isLive = true;
                    } else {
                        const text = darkRule.isEmpty() ? "" : darkRule.getText();
                        entry.dark = darkRule.isPassing ? null : text;
                        text && group.parts.push(text);
                    }
                    if (++count % 16 === 0) {
                        yield;
                        if (stale()) {
                            return false;
                        }
                    }
                }
            }
            // sobrio: a sheet that is built already is built again in one go, and stays on meanwhile: in
            // slices the page would show without it.
            const {parts} = top;
            const again = isBuilt;
            readings.set(sourceCSSRules, reading.texts && reading);
            const same = built && !force ? comparePartsWithBuilt(parts) : null;
            making = null;
            if (same && same.start === parts.length && same.start === built.parts.length) {
                return;
            }
            const sheet = prepareSheet(again, same ? built.length : -1);
            if (!sheet) {
                return false;
            }
            if (same && sheet.cssRules.length === built.length) {
                replaceParts(sheet, parts, same, liveRules);
                inSheet = liveRules;
                return;
            }
            built = null;
            inSheet = liveRules;
            const first = sheet.cssRules.length;
            if (again) {
                const isIn = [];
                runAtOnce(insertParts(sheet, parts, first, isIn));
                built = {parts, isIn, first, length: sheet.cssRules.length};
                return;
            }
            const steps = insertParts(sheet, joinTexts(parts), first);
            while (!steps.next().done) {
                yield;
                if (stale()) {
                    return false;
                }
            }
            isBuilt = true;
        }
        // sobrio: how many parts, from the start and from the end, are in the sheet already. A page that
        // styles its components as it shows them adds a few rules at a time to a sheet with thousands,
        // and all of them went out and in again, and the whole page was styled again, each time.
        function comparePartsWithBuilt(parts) {
            const isSame = (a, b) => (typeof a === "string" || typeof b === "string" ? a === b : getPartKey(a) === getPartKey(b));
            const most = Math.min(parts.length, built.parts.length);
            let start = 0;
            while (start < most && isSame(parts[start], built.parts[start])) {
                start++;
            }
            let end = 0;
            while (end < most - start && isSame(parts[parts.length - 1 - end], built.parts[built.parts.length - 1 - end])) {
                end++;
            }
            return {start, end};
        }
        function replaceParts(sheet, parts, {start, end}, liveRules) {
            const count = (isIn) => isIn.filter(Boolean).length;
            const oldEnd = built.parts.length - end;
            const index = built.first + count(built.isIn.slice(0, start));
            const removed = count(built.isIn.slice(start, oldEnd));
            for (let i = 0; i < removed; i++) {
                sheet.deleteRule(index);
            }
            const added = parts.slice(start, parts.length - end);
            const isIn = [];
            runAtOnce(insertParts(sheet, added, index, isIn));
            const moved = built.parts.slice(oldEnd);
            moved.forEach((part) => {
                if (part.target) {
                    part.index += count(isIn) - removed;
                }
            });
            built = {
                parts: [...built.parts.slice(0, start), ...added, ...moved],
                isIn: [...built.isIn.slice(0, start), ...isIn, ...built.isIn.slice(oldEnd)],
                first: built.first,
                length: sheet.cssRules.length
            };
            // The live rules of what stays are the ones that were there.
            liveRules.forEach((darkRule) => (darkRule.sheetRules = null));
            liveRules.length = 0;
            const collect = (part) => {
                if (part instanceof DarkRule) {
                    part.sheetRules = liveRules;
                    liveRules.push(part);
                } else if (part.parts) {
                    part.parts.forEach(collect);
                }
            };
            built.parts.forEach(collect);
        }
        // sobrio: a few hundred rules in one call, in a group that changes nothing.
        function joinTexts(parts) {
            const joined = [];
            let texts = [];
            const join = () => {
                if (texts.length > 0) {
                    joined.push(texts.length > 1 ? `@media all {\n${texts.join("\n")}\n}` : texts[0]);
                    texts = [];
                }
            };
            parts.forEach((part) => {
                if (typeof part === "string") {
                    texts.push(part);
                } else {
                    join();
                    joined.push(part);
                }
                if (texts.length === 200) {
                    join();
                }
            });
            join();
            return joined;
        }
        // A rule the browser does not take is left out, and the rest goes on.
        function* insertParts(target, parts, index, isIn = []) {
            for (const part of parts) {
                const isLive = part instanceof DarkRule;
                const text = typeof part === "string" ? part : isLive ? part.getText() : `${part.text} {}`;
                try {
                    target.insertRule(text, index);
                } catch (err) {
                    logWarn("Not able to insert the rule", text, err);
                    isIn.push(false);
                    continue;
                }
                isIn.push(true);
                if (isLive) {
                    part.isOutdated = false;
                    part.target = target;
                    part.index = index;
                } else if (part.parts) {
                    yield* insertParts(target.cssRules[index], part.parts, 0);
                }
                index++;
                yield;
            }
        }
        return {
            modifySheet,
            modifySheetSteps,
            shouldRebuildStyle,
            wasBuilt: () => isBuilt,
            destroy: () => variablesStore.declaring.delete(typesChanged)
        };
    }
    function getVariableRange(input, searchStart = 0) {
        const start = input.indexOf("var(", searchStart);
        if (start >= 0) {
            const range = getParenthesesRange(input, start + 3);
            if (range) {
                return {start, end: range.end};
            }
        }
        return null;
    }
    function getVariablesMatches(input) {
        const ranges = [];
        let i = 0;
        let range;
        while ((range = getVariableRange(input, i))) {
            const {start, end} = range;
            ranges.push({start, end, value: input.substring(start, end)});
            i = range.end + 1;
        }
        return ranges;
    }
    function replaceVariablesMatches(input, replacer) {
        const matches = getVariablesMatches(input);
        const matchesCount = matches.length;
        if (matchesCount === 0) {
            return input;
        }
        const inputLength = input.length;
        const replacements = matches.map((m) =>
            replacer(m.value, matches.length)
        );
        const parts = [];
        parts.push(input.substring(0, matches[0].start));
        for (let i = 0; i < matchesCount; i++) {
            parts.push(replacements[i]);
            const start = matches[i].end;
            const end =
                i < matchesCount - 1 ? matches[i + 1].start : inputLength;
            parts.push(input.substring(start, end));
        }
        return parts.join("");
    }
    function getVariableNameAndFallback(match) {
        const commaIndex = match.indexOf(",");
        let name;
        let fallback;
        if (commaIndex >= 0) {
            name = match.substring(4, commaIndex).trim();
            fallback = match.substring(commaIndex + 1, match.length - 1).trim();
        } else {
            name = match.substring(4, match.length - 1).trim();
            fallback = "";
        }
        return {name, fallback};
    }
    function replaceCSSVariablesNames(
        value,
        nameReplacer,
        fallbackReplacer,
        finalFallback
    ) {
        const matchReplacer = (match) => {
            const {name, fallback} = getVariableNameAndFallback(match);
            const newName = nameReplacer(name);
            if (!fallback) {
                if (finalFallback) {
                    return `var(${newName}, ${finalFallback})`;
                }
                return `var(${newName})`;
            }
            let newFallback;
            if (isVarDependant(fallback)) {
                newFallback = replaceCSSVariablesNames(
                    fallback,
                    nameReplacer,
                    fallbackReplacer
                );
            } else if (fallbackReplacer) {
                newFallback = fallbackReplacer(fallback);
            } else {
                newFallback = fallback;
            }
            return `var(${newName}, ${newFallback})`;
        };
        return replaceVariablesMatches(value, matchReplacer);
    }
    function getVarFallback(value) {
        return replaceVariablesMatches(value, (match) => {
            const {fallback} = getVariableNameAndFallback(match);
            if (!fallback) {
                return "";
            }
            return isVarDependant(fallback)
                ? getVarFallback(fallback)
                : fallback;
        });
    }
    function iterateVarDependencies(value, iterator) {
        replaceCSSVariablesNames(value, (varName) => {
            iterator(varName);
            return varName;
        });
    }
    function wrapBgColorVariableName(name) {
        return `--darkreader-bg${name}`;
    }
    function wrapTextColorVariableName(name) {
        return `--darkreader-text${name}`;
    }
    function wrapBorderColorVariableName(name) {
        return `--darkreader-border${name}`;
    }
    function wrapBgImgVariableName(name) {
        return `--darkreader-bgimg${name}`;
    }
    function isVariable(property) {
        return property.startsWith("--");
    }
    function isVarDependant(value) {
        return value.includes("var(");
    }
    function isConstructedColorVar(value) {
        return (
            value.match(/^\s*(rgb|hsl)a?\(/) ||
            value.match(/^(((\d{1,3})|(var\([\-_A-Za-z0-9]+\))),?\s*?){3}$/)
        );
    }
    function isFallbackResolved(modified) {
        if (modified.startsWith("var(") && modified.endsWith(")")) {
            const hasNestedBrackets = modified.endsWith("))");
            const hasDoubleNestedBrackets = modified.endsWith(")))");
            const lastOpenBracketIndex = hasNestedBrackets
                ? modified.lastIndexOf("(")
                : -1;
            const firstOpenBracketIndex = hasDoubleNestedBrackets
                ? modified.lastIndexOf("(", lastOpenBracketIndex - 1)
                : lastOpenBracketIndex;
            const commaIndex = modified.lastIndexOf(
                ",",
                hasNestedBrackets ? firstOpenBracketIndex : modified.length
            );
            if (commaIndex < 0 || modified[commaIndex + 1] !== " ") {
                return false;
            }
            const fallback = modified.slice(
                commaIndex + 2,
                modified.length - 1
            );
            if (hasNestedBrackets) {
                return (
                    fallback.startsWith("rgb(") ||
                    fallback.startsWith("rgba(") ||
                    fallback.startsWith("hsl(") ||
                    fallback.startsWith("hsla(") ||
                    fallback.startsWith("var(--darkreader-bg--") ||
                    // sobrio: down to a color, which is written by itself now
                    /^var\(.*, (#[\da-f]+|rgba?\([^()]*\))\)+$/.test(fallback)
                );
            }
            return fallback.match(/^(#[0-9a-f]+)|([a-z]+)$/i);
        }
        return false;
    }
    const textColorProps = [
        "color",
        "caret-color",
        "-webkit-text-fill-color",
        "fill",
        "stroke"
    ];
    function isTextColorProperty(property) {
        return textColorProps.includes(property);
    }
    function parseRawColorValue(input) {
        const v = getRGBValues(input);
        if (v) {
            const color =
                v[3] < 1
                    ? `rgb(${v[0]} ${v[1]} ${v[2]} / ${v[3]})`
                    : `rgb(${v[0]} ${v[1]} ${v[2]})`;
            return {isRaw: true, color};
        }
        return {isRaw: false, color: input};
    }
    function handleRawColorValue(input, theme, modifyFunction) {
        const {isRaw, color} = parseRawColorValue(input);
        const rgb = parseColorWithCache(color);
        if (rgb) {
            const outputColor = modifyFunction(rgb, theme, !isRaw);
            if (isRaw) {
                const outputInRGB = parseColorWithCache(outputColor);
                return outputInRGB
                    ? Number.isNaN(outputInRGB.a) || outputInRGB.a === 1
                        ? `${outputInRGB.r}, ${outputInRGB.g}, ${outputInRGB.b}`
                        : `${outputInRGB.r}, ${outputInRGB.g}, ${outputInRGB.b}, ${outputInRGB.a}`
                    : outputColor;
            }
            return outputColor;
        }
        return color;
    }
    function tryModifyBgColor(color, theme) {
        return handleRawColorValue(color, theme, modifyBackgroundColor);
    }
    function tryModifyTextColor(color, theme) {
        return handleRawColorValue(color, theme, modifyForegroundColor);
    }
    function tryModifyBorderColor(color, theme) {
        return handleRawColorValue(color, theme, modifyBorderColor);
    }
    const MAX_VARIABLE_SUBSTITUTIONS = 100000;
    const MAX_VARIABLE_DEPTH = 1000;
    function insertVarValues(
        source,
        varValues,
        stack = new Set(),
        cache = new Map(),
        depth = 0
    ) {
        if (depth > MAX_VARIABLE_DEPTH) {
            return null;
        }
        let containsUnresolvedVar = false;
        const matchReplacer = (match) => {
            const {name, fallback} = getVariableNameAndFallback(match);
            const varValue = varValues.get(name);
            let inserted = null;
            if (varValue) {
                if (cache.has(name)) {
                    inserted = cache.get(name);
                } else if (!stack.has(name)) {
                    stack.add(name);
                    if (isVarDependant(varValue)) {
                        inserted = insertVarValues(
                            varValue,
                            varValues,
                            stack,
                            cache,
                            depth + 1
                        );
                    } else {
                        inserted = varValue;
                    }
                    stack.delete(name);
                    cache.set(name, inserted);
                }
            } else if (fallback) {
                if (isVarDependant(fallback)) {
                    inserted = insertVarValues(
                        fallback,
                        varValues,
                        stack,
                        cache,
                        depth + 1
                    );
                } else {
                    inserted = fallback;
                }
            }
            if (!inserted) {
                containsUnresolvedVar = true;
                return null;
            }
            return inserted;
        };
        const replaced = replaceVariablesMatches(source, matchReplacer);
        if (
            containsUnresolvedVar ||
            replaced.length > MAX_VARIABLE_SUBSTITUTIONS
        ) {
            return null;
        }
        return replaced;
    }

    const asyncQueue = createAsyncTasksQueue();
    // sobrio: createStyleSheetModifier is after VariablesStore

    let canUseSheetProxy$1 = false;
    document.addEventListener(
        "__darkreader__inlineScriptsAllowed",
        () => (canUseSheetProxy$1 = true),
        {once: true}
    );
    const overrides$1 = new WeakSet();
    const overridesBySource = new WeakMap();
    // sobrio: built, with its variables known, and in some node that hears of its changes. It was gone
    // through again for each batch of components with it.
    function isAdoptedSheetReady(sheet) {
        return Boolean(overrides$1.has(sheet) || overridesBySource.get(sheet)?.isUpToDate);
    }
    function setOutdated(sheet) {
        const ready = overridesBySource.get(sheet);
        if (ready) {
            ready.isUpToDate = false;
        }
    }
    // sobrio: Firefox works out the styles of a list of sheets once, for all the shadow roots that have it, and
    // finds them by the list. A rule that changes in its place leaves the list as it was, and some of them could
    // be given the styles of before, for good: a component with the colors of the page, or without its icon. So
    // each of ours goes along with a sheet that says nothing, and that is another after each change.
    const markers = new WeakMap();
    const changedMarkers = new Set();
    function writeMarker(marker) {
        marker.replaceSync("#__darkreader__adoptedOverride {}");
    }
    function getMarker(override) {
        if (!markers.has(override)) {
            const marker = createOverrideSheet();
            writeMarker(marker);
            overrides$1.add(marker);
            markers.set(override, marker);
        }
        return markers.get(override);
    }
    function overrideChanged(sheet) {
        if (!markers.has(sheet)) {
            return;
        }
        if (changedMarkers.size === 0) {
            queueMicrotask(() => {
                changedMarkers.forEach(writeMarker);
                changedMarkers.clear();
            });
        }
        changedMarkers.add(markers.get(sheet));
    }
    const drSheetCheckResults = new WeakMap();
    function canHaveAdoptedStyleSheets(node) {
        return Array.isArray(node.adoptedStyleSheets);
    }
    const getAdoptedSheets = isFirefox
        ? (node) =>
              node.adoptedStyleSheets.wrappedJSObject ?? node.adoptedStyleSheets
        : (node) => node.adoptedStyleSheets;
    const createOverrideSheet = isFirefox
        ? () => {
              const pageWindow = window.wrappedJSObject ?? window;
              return new pageWindow.CSSStyleSheet();
          }
        : () => new CSSStyleSheet();
    function isDarkReaderSheet(sheet) {
        let result = drSheetCheckResults.get(sheet);
        if (result != null) {
            return result;
        }
        result = Boolean(
            sheet &&
            sheet.cssRules.length > 0 &&
            sheet.cssRules[0].selectorText?.startsWith("#__darkreader")
        );
        drSheetCheckResults.set(sheet, result);
        return result;
    }
    function createAdoptedStyleSheetOverride(node) {
        let cancelAsyncOperations = false;
        function iterateSourceSheets(iterator) {
            forEach(getAdoptedSheets(node), (sheet) => {
                if (!overrides$1.has(sheet) && !isDarkReaderSheet(sheet)) {
                    iterator(sheet);
                }
                defineSheetScope(sheet, node);
            });
        }
        function injectSheet(sheet, override) {
            const newSheets = isFirefox
                ? getAdoptedSheets(node)
                : [...node.adoptedStyleSheets];
            // sobrio: after the last one: a page can have the same sheet twice, and the first was followed by its
            // dark version, and the second by nothing
            const sheetIndex = newSheets.lastIndexOf(sheet);
            if (newSheets.includes(override)) {
                return;
            }
            const added = isFirefox && node !== document ? [override, getMarker(override)] : [override];
            // sobrio: the browser's list takes nothing past its end, so in the middle they go in one at a time
            if (sheetIndex === newSheets.length - 1) {
                newSheets.push(...added);
            } else {
                added.reverse().forEach((s) => newSheets.splice(sheetIndex + 1, 0, s));
            }
            if (!isFirefox) {
                node.adoptedStyleSheets = newSheets;
            }
        }
        function clear() {
            const newSheets = isFirefox
                ? getAdoptedSheets(node)
                : [...node.adoptedStyleSheets];
            for (let i = newSheets.length - 1; i >= 0; i--) {
                const sheet = newSheets[i];
                if (overrides$1.has(sheet)) {
                    newSheets.splice(i, 1);
                }
            }
            if (
                !isFirefox &&
                node.adoptedStyleSheets.length !== newSheets.length
            ) {
                node.adoptedStyleSheets = newSheets;
            }
        }
        const cleaners = [];
        function destroy() {
            stop();
            cancelAsyncOperations = true;
            clear();
        }
        // sobrio: for a node that left the page (letGo). Others may share its sheets: they go on as they are.
        function stop() {
            rendered.forEach(setOutdated);
            cleaners.forEach((c) => c());
            cleaners.splice(0);
            if (frameId) {
                cancelAnimationFrame(frameId);
                frameId = null;
            }
        }
        // sobrio: the page's array has the page's methods, and in Firefox those cannot call a function of
        // this world: find and filter threw, and with them the whole theme stopped half way.
        function getSourceSheets() {
            return Array.from(getAdoptedSheets(node)).filter(
                (s) => !overrides$1.has(s) && !isDarkReaderSheet(s)
            );
        }
        let rulesChangeKey = 0;
        function getRulesChangeKey() {
            let count = 0;
            iterateSourceSheets((sheet) => {
                count += sheet.cssRules.length;
            });
            if (count === 1) {
                const [sourceSheet] = getSourceSheets();
                const rule = sourceSheet?.cssRules[0];
                return rule instanceof CSSStyleRule ? rule.style.length : count;
            }
            return count;
        }
        let rendered = []; // sobrio: the ones whose changes this node hears of
        function render(theme, ignoreImageAnalysis) {
            clear();
            const sheets = getAdoptedSheets(node);
            const current = getSourceSheets();
            rendered.forEach((sheet) => current.includes(sheet) || setOutdated(sheet));
            rendered = current;
            for (let i = sheets.length - 1; i >= 0; i--) {
                const sheet = sheets[i];
                if (overrides$1.has(sheet) || isDarkReaderSheet(sheet)) {
                    continue;
                }
                // sobrio: a sheet that changed is built again in the override it has, which other roots may
                // share, and goes to the page once built.
                let ready = overridesBySource.get(sheet);
                if (!ready) {
                    ready = {override: createOverrideSheet(), sheetModifier: createStyleSheetModifier(), isUpToDate: false};
                    overridesBySource.set(sheet, ready);
                    overrides$1.add(ready.override);
                } else if (!ready.isUpToDate) {
                    overrideChanged(ready.override);
                }
                const {override, sheetModifier} = ready;
                if (!ready.isUpToDate) {
                    ready.isUpToDate = true;
                    sheetModifier.modifySheet({
                        prepareSheet: (_again, length) => {
                            if (override.cssRules.length !== length) {
                                for (let i = override.cssRules.length - 1; i >= 0; i--) {
                                    override.deleteRule(i);
                                }
                                override.insertRule("#__darkreader__adoptedOverride {}");
                            }
                            return override;
                        },
                        sourceCSSRules: sheet.cssRules,
                        theme,
                        ignoreImageAnalysis,
                        force: false,
                        isAsyncCancelled: () => cancelAsyncOperations
                    });
                }
                injectSheet(sheet, override);
            }
            rulesChangeKey = getRulesChangeKey();
        }
        let callbackRequested = false;
        let areOutdated = false;
        function handleArrayChange(callback, areTheSame = false) {
            // sobrio: at once: all the roots that share a sheet have heard of its change when the first one
            // builds it, and the others find it built.
            if (!areTheSame && !areOutdated) {
                areOutdated = true;
                getSourceSheets().forEach(setOutdated);
            }
            if (callbackRequested) {
                return;
            }
            callbackRequested = true;
            queueMicrotask(() => {
                callbackRequested = false;
                areOutdated = false;
                callback(getSourceSheets());
            });
        }
        function checkForUpdates() {
            return getRulesChangeKey() !== rulesChangeKey;
        }
        let frameId = null;
        function watchUsingRAF(callback) {
            frameId = requestAnimationFrame(() => {
                if (canUseSheetProxy$1) {
                    return;
                }
                if (checkForUpdates()) {
                    handleArrayChange(callback);
                }
                watchUsingRAF(callback);
            });
        }
        function addSheetChangeEventListener(type, listener) {
            node.addEventListener(type, listener);
            cleaners.push(() => node.removeEventListener(type, listener));
        }
        function watch(callback) {
            const onAdoptedSheetsChange = ({type}) => {
                canUseSheetProxy$1 = true;
                // sobrio: with one more sheet, or one less, the others are as they were
                handleArrayChange(callback, type === "__darkreader__adoptedStyleSheetsChange");
            };
            addSheetChangeEventListener(
                "__darkreader__adoptedStyleSheetsChange",
                onAdoptedSheetsChange
            );
            addSheetChangeEventListener(
                "__darkreader__adoptedStyleSheetChange",
                onAdoptedSheetsChange
            );
            addSheetChangeEventListener(
                "__darkreader__adoptedStyleDeclarationChange",
                onAdoptedSheetsChange
            );
            if (canUseSheetProxy$1) {
                return;
            }
            watchUsingRAF(callback);
        }
        return {
            render,
            destroy,
            stop,
            watch
        };
    }

    const hostsBreakingOnStylePosition = [
        "chat.google.com",
        "gogoprivate.com",
        "gprivate.com",
        "www.berlingske.dk",
        "www.bloomberg.com",
        "www.diffusioneshop.com",
        "www.weekendavisen.dk",
        "zhale.me"
    ];
    const mode = hostsBreakingOnStylePosition.includes(location.hostname)
        ? "away"
        : "next";
    function getStyleInjectionMode() {
        return mode;
    }
    const stylesWaitingForBody = new Set();
    let bodyObserver = null;
    function injectStyleAway(styleElement) {
        if (!document.body) {
            stylesWaitingForBody.add(styleElement);
            if (!bodyObserver) {
                bodyObserver = new MutationObserver(() => {
                    if (document.body) {
                        bodyObserver.disconnect();
                        bodyObserver = null;
                        stylesWaitingForBody.forEach((el) =>
                            injectStyleAway(el)
                        );
                        stylesWaitingForBody.clear();
                    }
                });
                bodyObserver.observe(document, {
                    childList: true,
                    subtree: true
                });
            }
            return;
        }
        let container = document.body.querySelector(
            ".darkreader-style-container"
        );
        if (!container) {
            container = document.createElement("div");
            container.classList.add("darkreader");
            container.classList.add("darkreader-style-container");
            container.style.display = "none";
            document.body.append(container);
            containerObserver = new MutationObserver(() => {
                if (container?.nextElementSibling != null) {
                    container
                        .querySelectorAll(".darkreader--sync")
                        .forEach((el) => {
                            if (el.sheet.cssRules.length > 0) {
                                let cssText = "";
                                for (const rule of el.sheet.cssRules) {
                                    cssText += rule.cssText;
                                }
                                el.textContent = cssText;
                            }
                        });
                    document.body.append(container);
                }
            });
            containerObserver.observe(document.body, {childList: true});
        }
        container.append(styleElement);
    }
    let containerObserver;
    function removeStyleContainer() {
        bodyObserver?.disconnect();
        bodyObserver = null;
        stylesWaitingForBody.clear();
        containerObserver?.disconnect();
        document.querySelector(".darkreader-style-container")?.remove();
    }

    const overrides = {
        "background-color": {
            customProp: "--darkreader-inline-bgcolor",
            cssProp: "background-color",
            dataAttr: "data-darkreader-inline-bgcolor"
        },
        "background-image": {
            customProp: "--darkreader-inline-bgimage",
            cssProp: "background-image",
            dataAttr: "data-darkreader-inline-bgimage"
        },
        "border-color": {
            customProp: "--darkreader-inline-border",
            cssProp: "border-color",
            dataAttr: "data-darkreader-inline-border"
        },
        "border-bottom-color": {
            customProp: "--darkreader-inline-border-bottom",
            cssProp: "border-bottom-color",
            dataAttr: "data-darkreader-inline-border-bottom"
        },
        "border-left-color": {
            customProp: "--darkreader-inline-border-left",
            cssProp: "border-left-color",
            dataAttr: "data-darkreader-inline-border-left"
        },
        "border-right-color": {
            customProp: "--darkreader-inline-border-right",
            cssProp: "border-right-color",
            dataAttr: "data-darkreader-inline-border-right"
        },
        "border-top-color": {
            customProp: "--darkreader-inline-border-top",
            cssProp: "border-top-color",
            dataAttr: "data-darkreader-inline-border-top"
        },
        "box-shadow": {
            customProp: "--darkreader-inline-boxshadow",
            cssProp: "box-shadow",
            dataAttr: "data-darkreader-inline-boxshadow"
        },
        "color": {
            customProp: "--darkreader-inline-color",
            cssProp: "color",
            dataAttr: "data-darkreader-inline-color"
        },
        "fill": {
            customProp: "--darkreader-inline-fill",
            cssProp: "fill",
            dataAttr: "data-darkreader-inline-fill"
        },
        "stroke": {
            customProp: "--darkreader-inline-stroke",
            cssProp: "stroke",
            dataAttr: "data-darkreader-inline-stroke"
        },
        "outline-color": {
            customProp: "--darkreader-inline-outline",
            cssProp: "outline-color",
            dataAttr: "data-darkreader-inline-outline"
        },
        "stop-color": {
            customProp: "--darkreader-inline-stopcolor",
            cssProp: "stop-color",
            dataAttr: "data-darkreader-inline-stopcolor"
        }
    };
    const shorthandOverrides = {
        "background": {
            customProp: "--darkreader-inline-bg",
            cssProp: "background",
            dataAttr: "data-darkreader-inline-bg"
        },
        "border": {
            customProp: "--darkreader-inline-border-short",
            cssProp: "border",
            dataAttr: "data-darkreader-inline-border-short"
        },
        "border-bottom": {
            customProp: "--darkreader-inline-border-bottom-short",
            cssProp: "border-bottom",
            dataAttr: "data-darkreader-inline-border-bottom-short"
        },
        "border-left": {
            customProp: "--darkreader-inline-border-left-short",
            cssProp: "border-left",
            dataAttr: "data-darkreader-inline-border-left-short"
        },
        "border-right": {
            customProp: "--darkreader-inline-border-right-short",
            cssProp: "border-right",
            dataAttr: "data-darkreader-inline-border-right-short"
        },
        "border-top": {
            customProp: "--darkreader-inline-border-top-short",
            cssProp: "border-top",
            dataAttr: "data-darkreader-inline-border-top-short"
        }
    };
    const inlineOverrides = {...overrides, ...shorthandOverrides}; // sobrio: for the marks that go
    const overridesList = Object.values(overrides);
    const normalizedPropList = {};
    overridesList.forEach(
        ({cssProp, customProp}) => (normalizedPropList[customProp] = cssProp)
    );
    const INLINE_STYLE_ATTRS = [
        "style",
        "fill",
        "stop-color",
        "stroke",
        "bgcolor",
        "color",
        "background"
    ];
    const INLINE_STYLE_SELECTOR = INLINE_STYLE_ATTRS.map(
        (attr) => `[${attr}]`
    ).join(", ");
    let inlineOverrideStyle = null; // sobrio: always the same, and each shadow root asks for it
    function getInlineOverrideStyle() {
        if (inlineOverrideStyle) {
            return inlineOverrideStyle;
        }
        const allOverrides = overridesList.concat(
            Object.values(shorthandOverrides)
        );
        inlineOverrideStyle = allOverrides
            .map(({dataAttr, customProp, cssProp}) => {
                return [
                    `[${dataAttr}] {`,
                    `  ${cssProp}: var(${customProp}) !important;`,
                    "}"
                ].join("\n");
            })
            .concat([
                "[data-darkreader-inline-invert] {",
                "    filter: invert(100%) hue-rotate(180deg);",
                "}"
            ])
            .join("\n");
        return inlineOverrideStyle;
    }
    function getInlineStyleElements(root) {
        const results = [];
        // sobrio: isElement, as in all that is asked of each node
        if (isElement(root) && root.matches(INLINE_STYLE_SELECTOR)) {
            results.push(root);
        }
        if (
            isElement(root) ||
            (isShadowDomSupported && root instanceof ShadowRoot) ||
            root instanceof Document
        ) {
            push(results, root.querySelectorAll(INLINE_STYLE_SELECTOR));
        }
        return results;
    }
    const treeObservers = new Map();
    const attrObservers = new Map();
    let asyncCancelled = true;
    function isAsyncCancelled() {
        return asyncCancelled;
    }
    // sobrio: everything that changes is looked at before it is painted: at once, or with the next frame when
    // something was in this one. Of the changes of a frame only the first ones and the last ones were. And after
    // fifty in ten seconds, which anything that moves makes in one, all of them waited for two seconds: what got
    // a color stayed light. The limit is there for a page that puts back what it had each time, and now it is
    // on the work done.
    function watchInlineAttributes(root, elementStyleDidChange) {
        const changed = new Set();
        let cancelWait = null;
        let start = 0;
        let workTime = 0;
        const WORK_INTERVAL = getDuration({seconds: 10});
        const RETRY_TIMEOUT = getDuration({seconds: 2});
        const MAX_WORK_TIME = 500;
        const handleAttributeChanges = () => {
            const now = performance.now();
            if (now - start > WORK_INTERVAL) {
                start = now;
                workTime = 0;
            }
            const targets = Array.from(changed);
            changed.clear();
            targets.forEach((target) => elementStyleDidChange(target));
            variablesStore.matchVariablesAndDependents();
            workTime += performance.now() - now;
        };
        const attrObserver = new MutationObserver((mutations) => {
            mutations.forEach(({target}) => changed.add(target));
            if (cancelWait) {
                return;
            }
            if (workTime > MAX_WORK_TIME) {
                const timeoutId = setTimeout(() => {
                    cancelWait = null;
                    workTime = 0;
                    handleAttributeChanges();
                }, RETRY_TIMEOUT);
                cancelWait = () => clearTimeout(timeoutId);
                return;
            }
            cancelWait = onNextFrame(() => {
                cancelWait = null;
                if (changed.size > 0) {
                    handleAttributeChanges();
                }
            });
            handleAttributeChanges();
        });
        attrObserver.observe(root, {
            attributes: true,
            attributeFilter: INLINE_STYLE_ATTRS,
            subtree: true
        });
        return {
            disconnect() {
                attrObserver.disconnect();
                cancelWait?.();
                cancelWait = null;
                changed.clear();
            }
        };
    }
    // sobrio: a shadow root attached to an element that was in the page already, as a component defined
    // late does, is no change of the tree: its inline styles stayed light.
    let watchShadowRootForInlineStyles = () => {};
    function watchForInlineStyles(elementStyleDidChange, shadowRootDiscovered) {
        watchShadowRootForInlineStyles = (root) => {
            if (!treeObservers.has(root)) {
                shadowRootDiscovered(root);
                deepWatchForInlineStyles(
                    root,
                    elementStyleDidChange,
                    shadowRootDiscovered
                );
            }
        };
        deepWatchForInlineStyles(
            document,
            elementStyleDidChange,
            shadowRootDiscovered
        );
        iterateShadowHosts(document.documentElement, (host) => {
            deepWatchForInlineStyles(
                host.shadowRoot,
                elementStyleDidChange,
                shadowRootDiscovered
            );
        });
    }
    function deepWatchForInlineStyles(
        root,
        elementStyleDidChange,
        shadowRootDiscovered
    ) {
        if (treeObservers.has(root)) {
            treeObservers.get(root).disconnect();
            attrObservers.get(root).disconnect();
        }
        const discoveredNodes = new WeakSet();
        function discoverNodes(node) {
            getInlineStyleElements(node).forEach((el) => {
                // sobrio: one that comes back can have got other colors while it was out of the page.
                if (node === root && discoveredNodes.has(el)) {
                    return;
                }
                discoveredNodes.add(el);
                elementStyleDidChange(el);
            });
            iterateShadowHosts(node, (n) => watchShadowRootForInlineStyles(n.shadowRoot));
        }
        const treeObserver = createOptimizedTreeObserver(root, {
            onMinorMutations: (_root, {additions}) => {
                restoreShadowStaticStyles(root);
                additions.forEach((added) => discoverNodes(added));
                variablesStore.matchVariablesAndDependents();
            },
            onHugeMutations: () => {
                restoreShadowStaticStyles(root);
                discoverNodes(root);
                variablesStore.matchVariablesAndDependents();
            }
        });
        treeObservers.set(root, treeObserver);
        attrObservers.set(root, watchInlineAttributes(root, elementStyleDidChange)); // sobrio
    }
    // sobrio: the document and every shadow root known so far
    function getRootsWatchedForInlineStyles() {
        return Array.from(treeObservers.keys());
    }
    function stopWatchingForInlineStyles() {
        watchShadowRootForInlineStyles = () => {};
        asyncCancelled = true;
        treeObservers.forEach((o) => o.disconnect());
        attrObservers.forEach((o) => o.disconnect());
        treeObservers.clear();
        attrObservers.clear();
        inlineStringValueCache.clear();
        inlineVariables.clear();
        inlineStyleCache = new WeakMap();
        svgInversionCache = new WeakSet();
        svgAnalysisConditionCache = new WeakMap();
        resetInlineStyleLoopDetection();
    }
    let inlineStyleCache = new WeakMap();
    let svgInversionCache = new WeakSet();
    let svgAnalysisConditionCache = new WeakMap();
    const themeProps = ["brightness", "contrast", "grayscale", "sepia", "mode"];
    function shouldAnalyzeSVGAsImage(svg) {
        if (svgAnalysisConditionCache.has(svg)) {
            return svgAnalysisConditionCache.get(svg);
        }
        const shouldAnalyze = Boolean(
            svg &&
            (svg.getAttribute("class")?.includes("logo") ||
                svg.parentElement?.getAttribute("class")?.includes("logo"))
        );
        svgAnalysisConditionCache.set(svg, shouldAnalyze);
        return shouldAnalyze;
    }
    let prevTheme$1 = null;
    let themeKey = "";
    function getThemeKey(theme) {
        if (theme === prevTheme$1) {
            return themeKey;
        }
        themeKey = "";
        for (let i = 0; i < themeProps.length; i++) {
            const prop = themeProps[i];
            themeKey += `${prop}="${theme[prop]}" `;
        }
        prevTheme$1 = theme;
        return themeKey;
    }
    function getInlineStyleCacheKey(el, theme, names = el.getAttributeNames()) {
        const attrKey = names
            .filter((attr) => INLINE_STYLE_ATTRS.includes(attr))
            .map((attr) => {
                const value = el.getAttribute(attr);
                return `${attr}="${attr === "style" ? getInlineColors(value) : value}"`;
            });
        return `${attrKey} ${getThemeKey(theme)}`;
    }
    // sobrio: most inline styles say nothing of colors (a width, a transform), and one look at the element
    // tells. To find it out by going through all of what follows took a third of the time of keeping up
    // with a page that changes.
    const mayHoldInlineColors = /--|\\|color|background|border|outline|shadow|fill|stroke|\ball\b/i;
    // sobrio: of a style, only its declarations that may have to do with colors. A script that moves an element
    // writes the rest of its style at every frame, and all of overrideInlineStyle was done again each time.
    function getInlineColors(text) {
        let colors = "";
        for (let at = 0, end; at < text.length; at = end + 1) {
            end = findOutside(text, ";", at, text.length);
            const declaration = text.slice(at, end);
            if (mayHoldInlineColors.test(declaration)) {
                colors += `${declaration};`;
            }
        }
        return colors;
    }
    const isSVG = (el) => el.namespaceURI === "http://www.w3.org/2000/svg";
    function hasInlineColors(el, names) {
        return (
            names.some((name) =>
                name === "style"
                    ? mayHoldInlineColors.test(el.getAttribute(name))
                    : INLINE_STYLE_ATTRS.includes(name)
            ) || isSVG(el)
        );
    }
    function shouldIgnoreInlineStyle(element, selectors) {
        for (let i = 0, len = selectors.length; i < len; i++) {
            const ingnoredSelector = selectors[i];
            if (element.matches(ingnoredSelector)) {
                return true;
            }
        }
        return false;
    }
    const SMALL_SVG_THRESHOLD = 32;
    const svgNodesRoots = new WeakMap();
    const svgRootSizeTestResults = new WeakMap();
    function getSVGElementRoot(svgElement) {
        if (!svgElement) {
            return null;
        }
        if (svgNodesRoots.has(svgElement)) {
            return svgNodesRoots.get(svgElement);
        }
        if (svgElement instanceof SVGSVGElement) {
            return svgElement;
        }
        const parent = svgElement.parentNode;
        const root = getSVGElementRoot(parent);
        svgNodesRoots.set(svgElement, root);
        return root;
    }
    const inlineStringValueCache = new Map();
    const MAX_LOOP_TEARDOWNS = 10;
    const inlineStyleParents = new Map();
    let parentTeardownCounts = new WeakMap();
    function trackInlineStyleTeardown(element) {
        const parent = element.parentNode;
        if (!parent) {
            return;
        }
        if (inlineStyleParents.size === 0) {
            queueMicrotask(checkForTeardown);
        }
        inlineStyleParents.set(element, parent);
    }
    function checkForTeardown() {
        inlineStyleParents.forEach((parent, element) => {
            if (element.isConnected || !parent.isConnected) {
                return;
            }
            const count = (parentTeardownCounts.get(parent) ?? 0) + 1;
            parentTeardownCounts.set(parent, count);
            if (count === MAX_LOOP_TEARDOWNS) {
                logWarn(
                    "Inline style change causes DOM teardown. Suspending changes for the container",
                    parent
                );
            }
        });
        inlineStyleParents.clear();
    }
    function parentHadTeardown(element) {
        const parent = element.parentNode;
        if (!parent) {
            return true;
        }
        return (parentTeardownCounts.get(parent) ?? 0) >= MAX_LOOP_TEARDOWNS;
    }
    function resetInlineStyleLoopDetection() {
        inlineStyleParents.clear();
        parentTeardownCounts = new WeakMap();
    }
    // sobrio: the type of a variable of a style attribute, which declares it or asks for it, may be found later,
    // by a sheet that comes in. The elements are looked for then: each one was kept, with what to do, for as
    // long as the page.
    const inlineVariables = new Set();
    let inlineOptions = null; // those of the last element that declared one
    const ownVariable = /^--darkreader-(?:bg|bgimg|text|border)(--.+)/; // sobrio: see lapsed
    function followInlineVariable(name, options) {
        inlineVariables.add(name);
        inlineOptions = options;
        variablesStore.declaring.add(inlineTypesChanged);
    }
    function inlineTypesChanged(varNames) {
        const changed = Array.from(inlineVariables).filter((name) => varNames.has(name));
        if (changed.length === 0) {
            return;
        }
        getRootsWatchedForInlineStyles().forEach((root) => {
            forEach(root.querySelectorAll('[style*="--"]'), (element) => {
                const text = element.getAttribute("style");
                if (changed.some((name) => text.includes(name))) {
                    inlineStyleCache.delete(element);
                    overrideInlineStyle(element, ...inlineOptions);
                }
            });
        });
    }
    function overrideInlineStyle(
        element,
        theme,
        ignoreInlineSelectors,
        ignoreImageSelectors
    ) {
        // sobrio: out at once where there is nothing of colors, nor anything of ours to take out; and what
        // tells one state from another is worked out again only when something was written.
        const names = element.getAttributeNames();
        const isMarked = names.some((name) => name.startsWith("data-darkreader-inline-"));
        if (!isMarked && !hasInlineColors(element, names)) {
            return;
        }
        const cacheKey = getInlineStyleCacheKey(element, theme, names);
        if (cacheKey === inlineStyleCache.get(element)) {
            return;
        }
        if (parentHadTeardown(element)) {
            return;
        }
        if (element.parentElement?.getAttribute("data-node-view-content")) {
            return;
        }
        let isChanged = isMarked;
        // sobrio: the shorthands too. Their marks stayed when the page took them out, and an element with one
        // and no value had no background at all.
        const unsetProps = new Set(isMarked ? Object.keys(inlineOverrides) : []);
        function overrideValue(
            sourceAttr,
            sourceCSSProp,
            targetCSSProp,
            modifierCSSProp,
            srcVal,
            cssVal
        ) {
            const cachedStringValue = inlineStringValueCache
                .get(modifierCSSProp)
                ?.get(cssVal);
            if (cachedStringValue) {
                setStaticValue(cachedStringValue);
                return;
            }
            // sobrio: what a variable is, a color or an image, may be found only after this. Then it is looked
            // at again: it stayed with the light one of the page.
            let isUnknown = false;
            if (isVarDependant(cssVal) && ["background", "background-image", "box-shadow"].includes(modifierCSSProp)) {
                iterateVarDependencies(cssVal, (name) => {
                    if (!variablesStore.isVarType(name, VAR_TYPE_BG_COLOR | VAR_TYPE_BG_IMG)) {
                        isUnknown = true;
                        followInlineVariable(name, [theme, ignoreInlineSelectors, ignoreImageSelectors]);
                    }
                });
            }
            asyncCancelled = false;
            const mod = getModifiableCSSDeclaration(
                modifierCSSProp,
                cssVal,
                {style: element.style},
                variablesStore,
                ignoreImageSelectors,
                isAsyncCancelled
            );
            if (!mod) {
                return;
            }
            function setStaticValue(value) {
                const {customProp, dataAttr} = inlineOverrides[targetCSSProp];
                isChanged = true;
                element.style.setProperty(customProp, value);
                if (!element.hasAttribute(dataAttr)) {
                    element.setAttribute(dataAttr, "");
                }
                trackInlineStyleTeardown(element);
                unsetProps.delete(targetCSSProp);
            }
            function setVarDeclaration(declarations) {
                followInlineVariable(modifierCSSProp, [theme, ignoreInlineSelectors, ignoreImageSelectors]);
                declarations.forEach(({property, value}) => {
                    if (!(value instanceof Promise)) {
                        isChanged = true;
                        element.style.setProperty(property, value);
                    }
                });
            }
            function setAsyncValue(promise, sourceValue) {
                promise.then((value) => {
                    if (
                        value &&
                        targetCSSProp === "background" &&
                        value.startsWith("var(--darkreader-bg--")
                    ) {
                        setStaticValue(value);
                    }
                    if (value && targetCSSProp === "background-image") {
                        if (
                            (element === document.documentElement ||
                                element === document.body) &&
                            value === sourceValue
                        ) {
                            value = "none";
                        }
                        setStaticValue(value);
                    }
                    inlineStyleCache.set(
                        element,
                        getInlineStyleCacheKey(element, theme)
                    );
                });
            }
            const value =
                typeof mod.value === "function" ? mod.value(theme) : mod.value;
            if (typeof value === "string") {
                setStaticValue(value);
                if (isUnknown) {
                    return;
                }
                if (!inlineStringValueCache.has(modifierCSSProp)) {
                    inlineStringValueCache.set(modifierCSSProp, new Map());
                }
                inlineStringValueCache.get(modifierCSSProp).set(cssVal, value);
            } else if (value instanceof Promise) {
                setAsyncValue(value, cssVal);
            } else if (typeof value === "object") {
                setVarDeclaration(value);
            }
        }
        if (ignoreInlineSelectors.length > 0) {
            if (shouldIgnoreInlineStyle(element, ignoreInlineSelectors)) {
                unsetProps.forEach((cssProp) => {
                    element.removeAttribute(inlineOverrides[cssProp].dataAttr);
                });
                return;
            }
        }
        const isSVGElement = isSVG(element);
        const svg = isSVGElement
            ? (element.ownerSVGElement ??
              (element instanceof SVGSVGElement ? element : null))
            : null;
        if (isSVGElement && theme.mode === 1 && svg) {
            if (svgInversionCache.has(svg)) {
                return;
            }
            if (shouldAnalyzeSVGAsImage(svg)) {
                svgInversionCache.add(svg);
                const analyzeSVGAsImage = () => {
                    let svgString = svg.outerHTML;
                    svgString = svgString.replaceAll(
                        '<style class="darkreader darkreader--sync" media="screen"></style>',
                        ""
                    );
                    const dataURL = `data:image/svg+xml;base64,${btoa(svgString)}`;
                    getImageDetails(dataURL).then((details) => {
                        if (
                            (details.isDark && details.isTransparent) ||
                            (details.isLarge &&
                                details.isLight &&
                                !details.isTransparent)
                        ) {
                            svg.setAttribute(
                                "data-darkreader-inline-invert",
                                ""
                            );
                        } else {
                            svg.removeAttribute(
                                "data-darkreader-inline-invert"
                            );
                        }
                    });
                };
                analyzeSVGAsImage();
                if (!isDOMReady()) {
                    addDOMReadyListener(analyzeSVGAsImage);
                }
                return;
            }
        }
        if (names.includes("bgcolor")) {
            const attrValue = element.getAttribute("bgcolor");
            let value = attrValue;
            if (
                value.match(/^[0-9a-f]{3}$/i) ||
                value.match(/^[0-9a-f]{6}$/i)
            ) {
                value = `#${value}`;
            }
            overrideValue(
                "bgcolor",
                "",
                "background-color",
                "background-color",
                attrValue,
                value
            );
        }
        if (
            names.includes("background") &&
            (element === document.documentElement ||
                element === document.body) &&
            element.getAttribute("background") !== ""
        ) {
            const url = getAbsoluteURL(
                location.href,
                element.getAttribute("background") ?? ""
            );
            const value = `url("${url}")`;
            overrideValue(
                "background",
                "",
                "background-image",
                "background-image",
                url,
                value
            );
        }
        if (names.includes("color") && element.rel !== "mask-icon") {
            const attrValue = element.getAttribute("color");
            let value = attrValue;
            if (
                value.match(/^[0-9a-f]{3}$/i) ||
                value.match(/^[0-9a-f]{6}$/i)
            ) {
                value = `#${value}`;
            } else if (value.match(/^#?[0-9a-f]{4}$/i)) {
                const hex = value.startsWith("#") ? value.substring(1) : value;
                value = `#${hex}00`;
            }
            overrideValue("color", "", "color", "color", attrValue, value);
        }
        if (isSVGElement) {
            if (names.includes("fill")) {
                const value = element.getAttribute("fill");
                if (value !== "none" && value !== "currentColor") {
                    if (!(element instanceof SVGTextElement)) {
                        const handleSVGElement = () => {
                            let isSVGSmall = false;
                            const root = getSVGElementRoot(element);
                            if (!root) {
                                return;
                            }
                            if (svgRootSizeTestResults.has(root)) {
                                isSVGSmall = svgRootSizeTestResults.get(root);
                            } else {
                                const svgBounds = root.getBoundingClientRect();
                                isSVGSmall =
                                    svgBounds.width * svgBounds.height <=
                                    SMALL_SVG_THRESHOLD ** 2;
                                svgRootSizeTestResults.set(root, isSVGSmall);
                            }
                            let isBg;
                            if (isSVGSmall) {
                                isBg = false;
                            } else {
                                const {width, height} =
                                    element.getBoundingClientRect();
                                isBg =
                                    width > SMALL_SVG_THRESHOLD ||
                                    height > SMALL_SVG_THRESHOLD;
                            }
                            overrideValue(
                                "fill",
                                "",
                                "fill",
                                isBg ? "background-color" : "color",
                                value,
                                value
                            );
                        };
                        if (isReadyStateComplete()) {
                            handleSVGElement();
                        } else {
                            addReadyStateCompleteListener(handleSVGElement);
                        }
                    } else {
                        overrideValue(
                            "fill",
                            "",
                            "fill",
                            "color",
                            value,
                            value
                        );
                    }
                }
            }
            if (names.includes("stop-color")) {
                const value = element.getAttribute("stop-color");
                overrideValue(
                    "stop-color",
                    "",
                    "stop-color",
                    "background-color",
                    value,
                    value
                );
            }
        }
        if (names.includes("stroke")) {
            const value = element.getAttribute("stroke");
            const cssProp =
                element instanceof SVGLineElement ||
                element instanceof SVGTextElement
                    ? "border-color"
                    : "color";
            overrideValue("stroke", "", "stroke", cssProp, value, value);
        }
        // sobrio: ours with nothing left to cover, and those of a variable that is no longer declared here, which
        // stayed. They are taken out once all is read: the list of declarations is a live one, and each one that
        // went took the next one's turn.
        const lapsed = [];
        element.style &&
            iterateCSSDeclarations(element.style, (property, value) => {
                const [, varName] = property.match(ownVariable) ?? [];
                if (varName) {
                    if (!element.style.getPropertyValue(varName)) {
                        lapsed.push(property);
                    }
                    return;
                }
                if (property === "background-image" && value.includes("url")) {
                    if (
                        element === document.documentElement ||
                        element === document.body
                    ) {
                        overrideValue(
                            "style",
                            property,
                            property,
                            property,
                            value,
                            value
                        );
                    }
                    return;
                }
                if (
                    overrides.hasOwnProperty(property) ||
                    (property.startsWith("--") && !normalizedPropList[property])
                ) {
                    overrideValue(
                        "style",
                        property,
                        property,
                        property,
                        value,
                        value
                    );
                } else if (
                    shorthandOverrides[property] &&
                    value.includes("var(")
                ) {
                    overrideValue(
                        "style",
                        property,
                        property,
                        property,
                        value,
                        value
                    );
                } else {
                    const overriddenProp = normalizedPropList[property];
                    if (
                        overriddenProp &&
                        !element.style.getPropertyValue(overriddenProp) &&
                        !element.hasAttribute(overriddenProp)
                    ) {
                        if (
                            overriddenProp === "background-color" &&
                            element.hasAttribute("bgcolor")
                        ) {
                            return;
                        }
                        lapsed.push(property);
                    }
                }
            });
        lapsed.forEach((property) => {
            isChanged = true;
            element.style.setProperty(property, "");
        });
        if (
            element.style &&
            element instanceof SVGTextElement &&
            element.style.fill
        ) {
            const value = element.style.getPropertyValue("fill");
            overrideValue("style", "fill", "fill", "color", value, value);
        }
        // sobrio: with a variable of the page: ours are in every element that got its colors changed.
        if (names.includes("style") && /--(?!darkreader-inline-)/.test(element.getAttribute("style"))) {
            variablesStore.addInlineStyleForMatching(element.style);
        }
        if (isMarked) {
            forEach(unsetProps, (cssProp) => {
                const {dataAttr} = inlineOverrides[cssProp];
                names.includes(dataAttr) && element.removeAttribute(dataAttr);
            });
        }
        inlineStyleCache.set(element, isChanged ? getInlineStyleCacheKey(element, theme) : cacheKey);
    }

    const metaThemeColorName = "theme-color";
    const metaThemeColorSelector = `meta[name="${metaThemeColorName}"]`;
    let srcMetaThemeColor = null;
    let observer = null;
    function changeMetaThemeColor(meta, theme) {
        srcMetaThemeColor = srcMetaThemeColor || meta.content;
        const color = parseColorWithCache(srcMetaThemeColor);
        if (!color) {
            logWarn("Invalid meta color", color);
            return;
        }
        meta.content = modifyBackgroundColor(color, theme, false);
    }
    function changeMetaThemeColorWhenAvailable(theme) {
        const meta = document.querySelector(metaThemeColorSelector);
        if (meta) {
            changeMetaThemeColor(meta, theme);
        } else {
            if (observer) {
                observer.disconnect();
            }
            observer = new MutationObserver((mutations) => {
                loop: for (let i = 0; i < mutations.length; i++) {
                    const {addedNodes} = mutations[i];
                    for (let j = 0; j < addedNodes.length; j++) {
                        const node = addedNodes[j];
                        if (
                            node instanceof HTMLMetaElement &&
                            node.name === metaThemeColorName
                        ) {
                            observer.disconnect();
                            observer = null;
                            changeMetaThemeColor(node, theme);
                            break loop;
                        }
                    }
                }
            });
            observer.observe(document.head, {childList: true});
        }
    }
    function restoreMetaThemeColor() {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        const meta = document.querySelector(metaThemeColorSelector);
        if (meta && srcMetaThemeColor) {
            meta.content = srcMetaThemeColor;
        }
    }

    const mediaFilterSelectors = new Map();
    function addFilterSelector(selector, type, media = "") {
        if (!selector) {
            return;
        }
        let filterSelectors = mediaFilterSelectors.get(media);
        if (!filterSelectors) {
            filterSelectors = {
                invert: new Set(),
                dim: new Set(),
                none: new Set()
            };
            mediaFilterSelectors.set(media, filterSelectors);
        }
        const selectors = filterSelectors[type];
        let changed = false;
        // sobrio: it was cut at the commas inside of an :is() too. And these go to all the components: what
        // one says of itself would be said of each one of them.
        splitSelectors(selector).forEach((s) => {
            if (!s || s.includes(":host") || selectors.has(s)) {
                return;
            }
            for (const existing of selectors) {
                if (isSelectorWithin(s, existing)) {
                    return;
                }
            }
            for (const existing of [...selectors]) {
                if (isSelectorWithin(existing, s)) {
                    selectors.delete(existing);
                }
            }
            selectors.add(s);
            changed = true;
        });
        return changed;
    }
    function isSelectorWithin(sub, parent) {
        const parentLength = parent.length;
        const subLength = sub.length;
        if (subLength < parentLength || !sub.startsWith(parent)) {
            return false;
        }
        if (subLength === parentLength) {
            return true;
        }
        let i = parentLength;
        const c = sub[i];
        if (c === "." || c === ":" || c === "#" || c === "[" || c === ">") {
            return true;
        }
        if (c === "+" || c === "~" || c !== " ") {
            return false;
        }
        while (sub[i] === " ") {
            i++;
        }
        return sub[i] !== "+" && sub[i] !== "~";
    }
    function cleanFilterSelectors() {
        mediaFilterSelectors.clear();
    }

    const cssCommentsRegex = /\/\*[\s\S]*?\*\//g;
    function removeCSSComments(cssText) {
        return cssText.replace(cssCommentsRegex, "");
    }

    let canUseSheetProxy = false;
    document.addEventListener(
        "__darkreader__inlineScriptsAllowed",
        () => (canUseSheetProxy = true),
        {once: true}
    );
    function createSheetWatcher(
        element,
        safeGetSheetRules,
        callback,
        isCancelled
    ) {
        let rafSheetWatcher = null;
        function watchForSheetChanges() {
            watchForSheetChangesUsingProxy();
            if (!(canUseSheetProxy && element.sheet)) {
                rafSheetWatcher = createRAFSheetWatcher(
                    element,
                    safeGetSheetRules,
                    callback,
                    isCancelled
                );
                rafSheetWatcher.start();
            }
        }
        let areSheetChangesPending = false;
        function onSheetChange() {
            canUseSheetProxy = true;
            rafSheetWatcher?.stop();
            if (areSheetChangesPending) {
                return;
            }
            function handleSheetChanges() {
                areSheetChangesPending = false;
                if (isCancelled()) {
                    return;
                }
                callback();
            }
            areSheetChangesPending = true;
            queueMicrotask(handleSheetChanges);
        }
        function watchForSheetChangesUsingProxy() {
            element.addEventListener(
                "__darkreader__updateSheet",
                onSheetChange
            );
        }
        function stopWatchingForSheetChangesUsingProxy() {
            element.removeEventListener(
                "__darkreader__updateSheet",
                onSheetChange
            );
        }
        function stopWatchingForSheetChanges() {
            stopWatchingForSheetChangesUsingProxy();
            rafSheetWatcher?.stop();
        }
        return {
            start: watchForSheetChanges,
            stop: stopWatchingForSheetChanges
        };
    }
    function createRAFSheetWatcher(
        element,
        safeGetSheetRules,
        callback,
        isCancelled
    ) {
        let rulesChangeKey = null;
        let rulesCheckFrameId = null;
        function getRulesChangeKey() {
            const rules = safeGetSheetRules();
            return rules ? rules.length : null;
        }
        function didRulesKeyChange() {
            return getRulesChangeKey() !== rulesChangeKey;
        }
        function watchForSheetChangesUsingRAF() {
            rulesChangeKey = getRulesChangeKey();
            stopWatchingForSheetChangesUsingRAF();
            const checkForUpdate = () => {
                const cancelled = isCancelled();
                if (!cancelled && didRulesKeyChange()) {
                    rulesChangeKey = getRulesChangeKey();
                    callback();
                }
                if (cancelled || (canUseSheetProxy && element.sheet)) {
                    stopWatchingForSheetChangesUsingRAF();
                    return;
                }
                rulesCheckFrameId = requestAnimationFrame(checkForUpdate);
            };
            checkForUpdate();
        }
        function stopWatchingForSheetChangesUsingRAF() {
            rulesCheckFrameId && cancelAnimationFrame(rulesCheckFrameId);
        }
        return {
            start: watchForSheetChangesUsingRAF,
            stop: stopWatchingForSheetChangesUsingRAF
        };
    }

    const STYLE_SELECTOR = 'style, link[rel*="stylesheet" i]:not([disabled])';
    let ignoredCSSURLPatterns = [];
    function setIgnoredCSSURLs(patterns) {
        ignoredCSSURLPatterns = patterns || [];
    }
    function shouldIgnoreCSSURL(url) {
        if (!url || ignoredCSSURLPatterns.length === 0) {
            return false;
        }
        for (const pattern of ignoredCSSURLPatterns) {
            if (pattern.startsWith("^")) {
                if (url.startsWith(pattern.slice(1))) {
                    return true;
                }
            } else if (pattern.endsWith("$")) {
                if (url.endsWith(pattern.slice(0, -1))) {
                    return true;
                }
            } else if (url.includes(pattern)) {
                return true;
            }
        }
        return false;
    }
    const hostsBreakingOnSVGStyleOverride = [
        "account.containerstore.com",
        "containerstore.com",
        "www.onet.pl"
    ];
    // sobrio: for the screen, and there only when the page's is: the colors of a sheet for narrow windows were
    // in a wide one as well.
    function getDarkMedia(media) {
        const queries = media.toLowerCase().split(",").map((query) => query.trim());
        return queries.map((query) =>
            query === "" || query === "all"
                ? "screen"
                : /^(only\s+)?print\b/.test(query)
                  ? "not all"
                  : /^(not\s*)?\(/.test(query)
                    ? `screen and (${query})`
                    : query.replace(/^(only\s+)?all\b/, "screen")
        ).join(", ");
    }
    function shouldManageStyle(element) {
        // sobrio: asked of every node a page adds, and each instanceof goes through a wrapper in Firefox.
        const {localName} = element;
        if (localName !== "style" && localName !== "link") {
            return false;
        }
        return (
            (element instanceof HTMLStyleElement ||
                (element instanceof SVGStyleElement &&
                    !hostsBreakingOnSVGStyleOverride.includes(
                        location.hostname
                    )) ||
                (element instanceof HTMLLinkElement &&
                    Boolean(element.rel) &&
                    element.rel.toLowerCase().includes("stylesheet") &&
                    Boolean(element.href) &&
                    !element.disabled &&
                    (isFirefox
                        ? !element.href.startsWith("moz-extension://")
                        : true) &&
                    !shouldIgnoreCSSURL(element.href))) &&
            !element.classList.contains("darkreader") &&
            !ignoredMedia.includes(element.media.toLowerCase()) &&
            !element.classList.contains("stylus")
        );
    }
    function getManageableStyles(node, results = [], deep = true) {
        if (shouldManageStyle(node)) {
            results.push(node);
        } else if (
            isElement(node) || // sobrio: see isElement
            (isShadowDomSupported && node instanceof ShadowRoot) ||
            node === document
        ) {
            forEach(node.querySelectorAll(STYLE_SELECTOR), (style) =>
                getManageableStyles(style, results, false)
            );
            if (deep && (node.children?.length > 0 || node.shadowRoot)) {
                iterateShadowHosts(node, (host) =>
                    getManageableStyles(host.shadowRoot, results, false)
                );
            }
        }
        return results;
    }
    const syncStyleSet = new WeakSet();
    const corsCopies = new WeakMap();
    const corsCopiesTextLengths = new WeakMap();
    let loadingLinkCounter = 0;
    const rejectorsForLoadingLinks = new Map();
    function cleanLoadingLinks() {
        rejectorsForLoadingLinks.clear();
    }
    function manageStyle(element, {update, loadingStart, loadingEnd}) {
        const inMode = getStyleInjectionMode();
        let syncStyle = null;
        if (inMode === "next") {
            const prevStyles = [];
            let next = element;
            while (
                (next = next.nextElementSibling) &&
                next.matches(".darkreader")
            ) {
                prevStyles.push(next);
            }
            syncStyle =
                prevStyles.find(
                    (el) =>
                        el.matches(".darkreader--sync") && !syncStyleSet.has(el)
                ) || null;
        }
        let syncStylePositionWatcher = null;
        let cancelAsyncOperations = false;
        let isOverrideEmpty = true;
        const isAsyncCancelled = () => cancelAsyncOperations;
        let sheetModifier = createStyleSheetModifier();
        // sobrio: a link with another address goes on with the sheet it had until the new one is here, and one
        // that is moved has none until it comes again. Nobody heard of either: the dark version was still the
        // one of before, or none.
        function waitForAnotherSheet() {
            if (element.localName === "link" && element.sheet?.href !== element.href && !isLoadingRules) {
                element.addEventListener("load", onAnotherSheet, {once: true});
            }
        }
        function onAnotherSheet() {
            if (isLoadingRules) {
                return;
            }
            corsCopies.delete(element);
            wasLoadingError = false;
            details({secondRound: false}) && update();
        }
        const observer = new MutationObserver((mutations) => {
            waitForAnotherSheet();
            if (syncStyle && syncStyle.media !== getDarkMedia(element.media)) {
                syncStyle.media = getDarkMedia(element.media);
            }
            if (
                mutations.some((m) => m.type === "characterData") &&
                containsCSSImport()
            ) {
                const cssText = (element.textContent ?? "").trim();
                createOrUpdateCORSCopy(cssText, location.href).then(update);
            } else {
                update();
            }
        });
        // sobrio: only the attributes a sheet depends on. YouTube gives each of its links a class as its
        // scripts start, and the sheet, the same one, was read and written again whole: 19,800 rules.
        const observerOptions = {
            attributeFilter: [
                "href",
                "rel",
                "media",
                "type",
                "title",
                "disabled",
                "crossorigin",
                "integrity",
                "referrerpolicy"
            ],
            childList: true,
            subtree: true,
            characterData: true
        };
        function containsCSSImport() {
            if (!(element instanceof HTMLStyleElement)) {
                return false;
            }
            const cssText = removeCSSComments(element.textContent ?? "").trim();
            return cssText.match(cssImportRegex);
        }
        function hasImports(cssRules, checkCrossOrigin) {
            let result = false;
            if (cssRules) {
                let rule;
                cssRulesLoop: for (
                    let i = 0, len = cssRules.length;
                    i < len;
                    i++
                ) {
                    rule = cssRules[i];
                    // sobrio: an @import only counts before every style rule: no need to look
                    // through the tens of thousands of rules of a big sheet, each time.
                    if (rule.selectorText) {
                        break cssRulesLoop;
                    }
                    if (rule.href) {
                        if (checkCrossOrigin) {
                            if (
                                !rule.href.startsWith(
                                    "https://fonts.googleapis.com/"
                                ) &&
                                rule.href.startsWith("http") &&
                                !rule.href.startsWith(location.origin)
                            ) {
                                result = true;
                                break cssRulesLoop;
                            }
                        } else {
                            result = true;
                            break cssRulesLoop;
                        }
                    }
                }
            }
            return result;
        }
        function getRulesSync() {
            if (corsCopies.has(element)) {
                return corsCopies.get(element).cssRules;
            }
            if (containsCSSImport()) {
                return null;
            }
            const cssRules = safeGetSheetRules();
            if (
                element instanceof HTMLLinkElement &&
                !isRelativeHrefOnAbsolutePath(element.href) &&
                hasImports(cssRules, false)
            ) {
                return null;
            }
            if (hasImports(cssRules, true)) {
                return null;
            }
            !cssRules &&
                logWarn("[getRulesSync] cssRules is null, trying again.");
            return cssRules;
        }
        function insertStyle() {
            if (inMode === "next") {
                if (element.nextSibling !== syncStyle) {
                    element.parentNode.insertBefore(
                        syncStyle,
                        element.nextSibling
                    );
                }
            } else if (inMode === "away") {
                injectStyleAway(syncStyle);
            }
        }
        function createSyncStyle() {
            syncStyle =
                element instanceof SVGStyleElement
                    ? document.createElementNS(
                          "http://www.w3.org/2000/svg",
                          "style"
                      )
                    : document.createElement("style");
            syncStyle.classList.add("darkreader");
            syncStyle.classList.add("darkreader--sync");
            syncStyle.media = getDarkMedia(element.media);
            if (element.title) {
                syncStyle.title = element.title;
            }
            syncStyleSet.add(syncStyle);
        }
        let isLoadingRules = false;
        let wasLoadingError = false;
        const loadingLinkId = ++loadingLinkCounter;
        async function getRulesAsync() {
            let cssText;
            let cssBasePath;
            if (element instanceof HTMLLinkElement) {
                let [cssRules, accessError] = getRulesOrError();
                if (accessError) {
                    logWarn(accessError);
                }
                if (
                    (isSafari && !element.sheet) ||
                    (!isSafari && !cssRules && !accessError) ||
                    isStillLoadingError(accessError)
                ) {
                    try {
                        logInfo(
                            `Linkelement ${loadingLinkId} is not loaded yet and thus will be await for`,
                            element
                        );
                        await linkLoading(element, loadingLinkId);
                    } catch (err) {
                        logWarn(err);
                        wasLoadingError = true;
                    }
                    if (cancelAsyncOperations) {
                        return null;
                    }
                    [cssRules, accessError] = getRulesOrError();
                    if (accessError) {
                        logWarn(accessError);
                    }
                }
                if (cssRules) {
                    if (!hasImports(cssRules, false)) {
                        return cssRules;
                    }
                }
                try {
                    cssText = await loadText(element.href);
                } catch (err) {
                    logWarn(err);
                    cssText = "";
                }
                cssBasePath = getCSSBaseBath(element.href);
                if (cancelAsyncOperations) {
                    return null;
                }
            } else if (containsCSSImport()) {
                cssText = element.textContent.trim();
                cssBasePath = getCSSBaseBath(location.href);
            } else {
                return null;
            }
            await createOrUpdateCORSCopy(cssText, cssBasePath);
            if (corsCopies.has(element)) {
                return corsCopies.get(element).cssRules;
            }
            return null;
        }
        async function createOrUpdateCORSCopy(cssText, cssBasePath) {
            if (cssText) {
                try {
                    const fullCSSText = await replaceCSSImports(
                        cssText,
                        cssBasePath
                    );
                    if (corsCopies.has(element)) {
                        if (
                            (corsCopiesTextLengths.get(element) ?? 0) <
                            fullCSSText.length
                        ) {
                            corsCopies.get(element).replaceSync(fullCSSText);
                            corsCopiesTextLengths.set(
                                element,
                                fullCSSText.length
                            );
                        }
                    } else {
                        const corsCopy = new CSSStyleSheet();
                        corsCopy.replaceSync(fullCSSText);
                        corsCopies.set(element, corsCopy);
                    }
                } catch (err) {
                    logWarn(err);
                }
            }
        }
        function details(options) {
            const rules = getRulesSync();
            if (!rules) {
                if (options.secondRound) {
                    logWarn(
                        "Detected dead-lock at details(), returning early to prevent it."
                    );
                    return null;
                }
                if (isLoadingRules || wasLoadingError) {
                    return null;
                }
                isLoadingRules = true;
                loadingStart();
                getRulesAsync()
                    .then((results) => {
                        isLoadingRules = false;
                        loadingEnd();
                        if (results) {
                            update();
                        }
                    })
                    .catch((err) => {
                        logWarn(err);
                        isLoadingRules = false;
                        loadingEnd();
                    });
                return null;
            }
            return {rules};
        }
        let forceRenderStyle = false;
        function render(theme, ignoreImageAnalysis) {
            const steps = renderSteps(theme, ignoreImageAnalysis, false);
            while (!steps.next().done);
        }
        // sobrio: render as steps (see modifySheetSteps).
        function* renderSteps(theme, ignoreImageAnalysis, sliced) {
            const rules = getRulesSync();
            if (!rules) {
                return;
            }
            cancelAsyncOperations = false;
            function removeCSSRulesFromSheet(sheet) {
                if (!sheet) {
                    return;
                }
                for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
                    sheet.deleteRule(i);
                }
            }
            // sobrio: keepOn, it is not held until the work is done; length, how many rules it has when it is
            // to be left with them.
            function prepareOverridesSheet(keepOn, length) {
                // sobrio: taken out of the page before anybody told, between two slices
                if (!element.parentNode) {
                    return null;
                }
                if (!syncStyle) {
                    createSyncStyle();
                }
                syncStylePositionWatcher && syncStylePositionWatcher.stop();
                insertStyle();
                if (syncStyle.sheet == null) {
                    syncStyle.textContent = "";
                }
                const sheet = syncStyle.sheet;
                if (sheet.cssRules.length !== length) {
                    removeCSSRulesFromSheet(sheet);
                }
                if (!keepOn) {
                    holdStyle(syncStyle);
                }
                if (syncStylePositionWatcher) {
                    syncStylePositionWatcher.run();
                } else if (inMode === "next") {
                    syncStylePositionWatcher = watchForNodePosition(
                        syncStyle,
                        "prev-sibling",
                        () => {
                            forceRenderStyle = true;
                            buildOverrides();
                        }
                    );
                }
                return syncStyle.sheet;
            }
            function buildOverrides() {
                const steps = buildOverridesSteps(false);
                while (!steps.next().done);
            }
            function* buildOverridesSteps(sliced) {
                // sobrio: Firefox gives a style another sheet, with nothing in it, when its media changes
                const isEmptied = !isOverrideEmpty && !syncStyle.sheet?.cssRules.length;
                const force = forceRenderStyle || isEmptied;
                forceRenderStyle = false;
                const finished = yield* sheetModifier.modifySheetSteps(
                    {
                        prepareSheet: prepareOverridesSheet,
                        sourceCSSRules: rules,
                        theme,
                        ignoreImageAnalysis,
                        force,
                        isAsyncCancelled
                    },
                    sliced
                );
                if (finished === false) {
                    return;
                }
                isOverrideEmpty =
                    !syncStyle.sheet || syncStyle.sheet.cssRules.length === 0;
                if (sheetModifier.shouldRebuildStyle()) {
                    addReadyStateCompleteListener(() => update());
                }
            }
            yield* buildOverridesSteps(sliced);
        }
        function getRulesOrError() {
            try {
                if (element.sheet == null) {
                    return [null, null];
                }
                return [element.sheet.cssRules, null];
            } catch (err) {
                return [null, err];
            }
        }
        function isStillLoadingError(error) {
            return error && error.message && error.message.includes("loading");
        }
        function safeGetSheetRules() {
            const [cssRules, err] = getRulesOrError();
            if (err) {
                logWarn(err);
                return null;
            }
            return cssRules;
        }
        const sheetChangeWatcher = createSheetWatcher(
            element,
            safeGetSheetRules,
            update,
            isAsyncCancelled
        );
        function pause() {
            observer.disconnect();
            element.removeEventListener("load", onAnotherSheet); // sobrio
            cancelAsyncOperations = true;
            syncStylePositionWatcher && syncStylePositionWatcher.stop();
            sheetChangeWatcher.stop();
        }
        function destroy() {
            pause();
            sheetModifier?.destroy();
            corsCopies.delete(element);
            removeNode(syncStyle);
            loadingEnd();
            if (rejectorsForLoadingLinks.has(loadingLinkId)) {
                const reject = rejectorsForLoadingLinks.get(loadingLinkId);
                rejectorsForLoadingLinks.delete(loadingLinkId);
                reject && reject();
            }
        }
        function watch() {
            observer.observe(element, observerOptions);
            waitForAnotherSheet(); // sobrio
            if (element instanceof HTMLStyleElement) {
                sheetChangeWatcher.start();
            }
        }
        const maxMoveCount = 10;
        let moveCount = 0;
        // sobrio: still next to its style and with its rules in, there is nothing to put back. A style
        // counts as moved when what is next to it changes, and that is also what the styles made here
        // do: after every big change to a page that was loading, each sheet was built again.
        function isInPlace() {
            return (
                inMode === "next" &&
                element.nextSibling === syncStyle &&
                syncStyle.sheet != null &&
                (isOverrideEmpty || syncStyle.sheet.cssRules.length > 0)
            );
        }
        function restore() {
            if (!syncStyle || isInPlace()) {
                return;
            }
            moveCount++;
            if (moveCount > maxMoveCount) {
                logWarn("Style sheet was moved multiple times", element);
                return;
            }
            logWarn("Restore style", syncStyle, element);
            insertStyle();
            syncStylePositionWatcher && syncStylePositionWatcher.skip();
            waitForAnotherSheet(); // sobrio
            if (!isOverrideEmpty) {
                forceRenderStyle = true;
                update();
            }
        }
        return {
            details,
            render,
            renderSteps,
            wasBuilt: () => sheetModifier.wasBuilt(),
            forget: () => {
                sheetModifier = null;
            },
            pause,
            destroy,
            watch,
            restore
        };
    }
    async function linkLoading(link, loadingId) {
        return new Promise((resolve, reject) => {
            const cleanUp = () => {
                link.removeEventListener("load", onLoad);
                link.removeEventListener("error", onError);
                rejectorsForLoadingLinks.delete(loadingId);
            };
            const onLoad = () => {
                cleanUp();
                resolve();
            };
            const onError = () => {
                cleanUp();
                reject(
                    `Linkelement ${loadingId} couldn't be loaded. ${link.href}`
                );
            };
            rejectorsForLoadingLinks.set(loadingId, () => {
                cleanUp();
                reject();
            });
            link.addEventListener("load", onLoad, {passive: true});
            link.addEventListener("error", onError, {passive: true});
            if (!link.href) {
                onError();
            }
        });
    }
    function getCSSImportURL(importDeclaration) {
        return getCSSURLValue(
            importDeclaration
                .substring(7)
                .trim()
                .replace(/;$/, "")
                .replace(/screen$/, "")
        );
    }
    async function loadText(url) {
        if (url.startsWith("data:")) {
            return await (await fetch(url)).text();
        }
        const cache = readCSSFetchCache(url);
        if (cache) {
            return cache;
        }
        const parsedURL = new URL(url);
        let text;
        if (parsedURL.origin === location.origin) {
            text = await loadAsText(url, "text/css", location.origin);
        } else {
            text = await bgFetch({
                url,
                responseType: "text",
                mimeType: "text/css",
                origin: location.origin
            });
        }
        if (parsedURL.origin === location.origin) {
            writeCSSFetchCache(url, text);
        }
        return text;
    }
    const MAX_CSS_IMPORT_DEPTH = 32;
    async function replaceCSSImports(
        cssText,
        basePath,
        cache = new Map(),
        depth = 0
    ) {
        if (depth > MAX_CSS_IMPORT_DEPTH) {
            return "";
        }
        cssText = removeCSSComments(cssText);
        cssText = replaceCSSFontFace(cssText);
        cssText = replaceCSSRelativeURLsWithAbsolute(cssText, basePath);
        const importMatches = getMatchesWithOffsets(cssImportRegex, cssText);
        let prev = null;
        let shouldIgnoreImportsInBetween = false;
        let diff = 0;
        for (const match of importMatches) {
            let importedCSS;
            const prevImportEnd = prev ? prev.offset + prev.text.length : 0;
            const nextImportStart = match.offset;
            const openBraceIndex = cssText.indexOf("{", prevImportEnd);
            const closeBraceIndex = cssText.indexOf("}", prevImportEnd);
            if (
                shouldIgnoreImportsInBetween ||
                (openBraceIndex >= 0 &&
                    openBraceIndex < nextImportStart &&
                    closeBraceIndex >= 0 &&
                    closeBraceIndex < nextImportStart)
            ) {
                shouldIgnoreImportsInBetween = true;
                importedCSS = "";
            } else {
                const importURL = getCSSImportURL(match.text);
                const absoluteURL = getAbsoluteURL(basePath, importURL);
                if (cache.has(absoluteURL)) {
                    importedCSS = cache.get(absoluteURL);
                } else {
                    try {
                        importedCSS = await loadText(absoluteURL);
                        cache.set(absoluteURL, importedCSS);
                        importedCSS = await replaceCSSImports(
                            importedCSS,
                            getCSSBaseBath(absoluteURL),
                            cache,
                            depth + 1
                        );
                    } catch (err) {
                        logWarn(err);
                        importedCSS = "";
                    }
                }
            }
            cssText =
                cssText.substring(0, match.offset + diff) +
                importedCSS +
                cssText.substring(match.offset + match.text.length + diff);
            diff += importedCSS.length - match.text.length;
            prev = match;
        }
        cssText = cssText.trim();
        return cssText;
    }

    function injectProxy(
        enableStyleSheetsProxy,
        enableCustomElementRegistryProxy
    ) {
        document.dispatchEvent(
            new CustomEvent("__darkreader__inlineScriptsAllowed")
        );
        const cleaners = [];
        function cleanUp() {
            cleaners.forEach((clean) => clean());
            cleaners.splice(0);
        }
        function documentEventListener(type, listener, options) {
            document.addEventListener(type, listener, options);
            cleaners.push(() => document.removeEventListener(type, listener));
        }
        function disableConflictingPlugins() {
            const disableWPDarkMode = () => {
                if (window?.WPDarkMode?.deactivate) {
                    window.WPDarkMode.deactivate();
                }
            };
            disableWPDarkMode();
        }
        documentEventListener("__darkreader__cleanUp", cleanUp);
        documentEventListener(
            "__darkreader__disableConflictingPlugins",
            disableConflictingPlugins
        );
        function overrideProperty(cls, prop, overrides) {
            const proto = cls.prototype;
            const oldDescriptor = Object.getOwnPropertyDescriptor(proto, prop);
            if (!oldDescriptor) {
                return;
            }
            const newDescriptor = {...oldDescriptor};
            Object.keys(overrides).forEach((key) => {
                const factory = overrides[key];
                newDescriptor[key] = factory(oldDescriptor[key]);
            });
            Object.defineProperty(proto, prop, newDescriptor);
            cleaners.push(() =>
                Object.defineProperty(proto, prop, oldDescriptor)
            );
        }
        function override(cls, prop, factory) {
            overrideProperty(cls, prop, {value: factory});
        }
        function isDRElement(element) {
            return element?.classList?.contains("darkreader");
        }
        function isDRSheet(sheet) {
            return isDRElement(sheet.ownerNode);
        }
        const updateSheetEvent = new CustomEvent("__darkreader__updateSheet");
        const adoptedSheetChangeEvent = new CustomEvent(
            "__darkreader__adoptedStyleSheetChange"
        );
        const shadowDomAttachingEvent = new CustomEvent(
            "__darkreader__shadowDomAttaching",
            {bubbles: true, composed: true} // sobrio: it stopped at the component an element is in
        );
        // sobrio: by reference: a sheet that components share kept every one there ever was.
        const adoptedSheetOwners = new WeakMap();
        const ownerRefs = new WeakMap();
        function addOwner(sheet, node) {
            if (!adoptedSheetOwners.has(sheet)) {
                adoptedSheetOwners.set(sheet, new Set());
            }
            if (!ownerRefs.has(node)) {
                ownerRefs.set(node, new WeakRef(node));
            }
            adoptedSheetOwners.get(sheet).add(ownerRefs.get(node));
        }
        function dispatchToOwners(sheet, event) {
            const owners = adoptedSheetOwners.get(sheet);
            owners?.forEach((ref) => {
                const node = ref.deref();
                node ? node.dispatchEvent(event) : owners.delete(ref);
            });
        }
        // sobrio: a sheet is gone through once, and not for each node that takes it.
        const inspectedSheets = new WeakSet();
        const adoptedDeclarationSheets = new WeakMap();
        function onAdoptedSheetChange(sheet) {
            inspectedSheets.delete(sheet);
            dispatchToOwners(sheet, adoptedSheetChangeEvent);
        }
        function reportSheetChange(sheet) {
            if (sheet.ownerNode && !isDRSheet(sheet)) {
                sheet.ownerNode.dispatchEvent(updateSheetEvent);
            }
            if (adoptedSheetOwners.has(sheet)) {
                onAdoptedSheetChange(sheet);
            }
        }
        function reportSheetChangeAsync(sheet, promise) {
            const {ownerNode} = sheet;
            if (
                ownerNode &&
                !isDRSheet(sheet) &&
                promise &&
                promise instanceof Promise
            ) {
                promise.then(() => ownerNode.dispatchEvent(updateSheetEvent));
            }
            if (adoptedSheetOwners.has(sheet)) {
                if (promise && promise instanceof Promise) {
                    promise.then(() => onAdoptedSheetChange(sheet));
                }
            }
        }
        override(
            CSSStyleSheet,
            "addRule",
            (native) =>
                function (selector, style, index) {
                    native.call(this, selector, style, index);
                    reportSheetChange(this);
                    return -1;
                }
        );
        override(
            CSSStyleSheet,
            "insertRule",
            (native) =>
                function (rule, index) {
                    const returnValue = native.call(this, rule, index);
                    reportSheetChange(this);
                    return returnValue;
                }
        );
        override(
            CSSStyleSheet,
            "deleteRule",
            (native) =>
                function (index) {
                    native.call(this, index);
                    reportSheetChange(this);
                }
        );
        override(
            CSSStyleSheet,
            "removeRule",
            (native) =>
                function (index) {
                    native.call(this, index);
                    reportSheetChange(this);
                }
        );
        override(
            CSSStyleSheet,
            "replace",
            (native) =>
                function (cssText) {
                    const returnValue = native.call(this, cssText);
                    reportSheetChangeAsync(this, returnValue);
                    return returnValue;
                }
        );
        override(
            CSSStyleSheet,
            "replaceSync",
            (native) =>
                function (cssText) {
                    native.call(this, cssText);
                    reportSheetChange(this);
                }
        );
        override(
            Element,
            "attachShadow",
            (native) =>
                function (options) {
                    this.dispatchEvent(shadowDomAttachingEvent);
                    return native.call(this, options);
                }
        );
        const shouldWrapHTMLElement =
            location.hostname === "baidu.com" ||
            location.hostname.endsWith(".baidu.com");
        if (shouldWrapHTMLElement) {
            override(
                Element,
                "getElementsByTagName",
                (native) =>
                    function (tagName) {
                        if (tagName !== "style") {
                            return native.call(this, tagName);
                        }
                        const getCurrentElementValue = () => {
                            const elements = native.call(this, tagName);
                            return Object.setPrototypeOf(
                                [...elements].filter(
                                    (element) =>
                                        element && !isDRElement(element)
                                ),
                                NodeList.prototype
                            );
                        };
                        let elements = getCurrentElementValue();
                        const nodeListBehavior = {
                            get: function (_, property) {
                                return getCurrentElementValue()[property];
                            }
                        };
                        elements = new Proxy(elements, nodeListBehavior);
                        return elements;
                    }
            );
        }
        const shouldProxyChildNodes = ["brilliant.org", "www.vy.no"].includes(
            location.hostname
        );
        if (shouldProxyChildNodes) {
            overrideProperty(Node, "childNodes", {
                get: (native) =>
                    function () {
                        const childNodes = native.call(this);
                        return Object.setPrototypeOf(
                            [...childNodes].filter((element) => {
                                return !isDRElement(element);
                            }),
                            NodeList.prototype
                        );
                    }
            });
        }
        function resolveCustomElement(tag) {
            customElements.whenDefined(tag).then(() => {
                document.dispatchEvent(
                    new CustomEvent("__darkreader__isDefined", {detail: {tag}})
                );
            });
        }
        documentEventListener("__darkreader__addUndefinedResolver", (e) =>
            resolveCustomElement(e.detail.tag)
        );
        if (enableCustomElementRegistryProxy) {
            override(
                CustomElementRegistry,
                "define",
                (native) =>
                    function (name, constructor, options) {
                        resolveCustomElement(name);
                        native.call(this, name, constructor, options);
                    }
            );
        }
        let blobURLAllowed = null;
        function checkBlobURLSupport() {
            if (blobURLAllowed != null) {
                document.dispatchEvent(
                    new CustomEvent("__darkreader__blobURLCheckResponse", {
                        detail: {blobURLAllowed}
                    })
                );
                return;
            }
            const svg =
                '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="transparent"/></svg>';
            const bytes = new Uint8Array(svg.length);
            for (let i = 0; i < svg.length; i++) {
                bytes[i] = svg.charCodeAt(i);
            }
            const blob = new Blob([bytes], {type: "image/svg+xml"});
            const objectURL = URL.createObjectURL(blob);
            const image = new Image();
            image.onload = () => {
                blobURLAllowed = true;
                sendBlobURLCheckResponse();
            };
            image.onerror = () => {
                blobURLAllowed = false;
                sendBlobURLCheckResponse();
            };
            image.src = objectURL;
        }
        function sendBlobURLCheckResponse() {
            document.dispatchEvent(
                new CustomEvent("__darkreader__blobURLCheckResponse", {
                    detail: {blobURLAllowed}
                })
            );
        }
        documentEventListener(
            "__darkreader__blobURLCheckRequest",
            checkBlobURLSupport
        );
        if (enableStyleSheetsProxy) {
            overrideProperty(Document, "styleSheets", {
                get: (native) =>
                    function () {
                        let filteredSheetsCache = null;
                        let docSheets = null;
                        const didChange = (newSheets) => {
                            if (
                                !filteredSheetsCache ||
                                !docSheets ||
                                docSheets.length !== newSheets.length
                            ) {
                                return true;
                            }
                            for (let i = 0; i < docSheets.length; i++) {
                                if (docSheets[i] !== newSheets[i]) {
                                    return true;
                                }
                            }
                            return false;
                        };
                        const getCurrentValue = () => {
                            const nativeDocSheets = native.call(this);
                            if (!didChange(nativeDocSheets)) {
                                return filteredSheetsCache;
                            }
                            docSheets = Array.from(nativeDocSheets);
                            const filteredSheets = docSheets.filter(
                                (styleSheet) =>
                                    styleSheet.ownerNode &&
                                    !isDRSheet(styleSheet)
                            );
                            filteredSheets.item = (item) =>
                                filteredSheets[item];
                            filteredSheetsCache = Object.setPrototypeOf(
                                filteredSheets,
                                StyleSheetList.prototype
                            );
                            return filteredSheetsCache;
                        };
                        const styleSheetListBehavior = {
                            get: function (_, property) {
                                return getCurrentValue()[property];
                            }
                        };
                        return new Proxy(
                            getCurrentValue(),
                            styleSheetListBehavior
                        );
                    }
            });
        }
        const adoptedSheetsSourceProxies = new WeakMap();
        const adoptedSheetsProxySources = new WeakMap();
        const adoptedSheetsChangeEvent = new CustomEvent(
            "__darkreader__adoptedStyleSheetsChange"
        );
        const adoptedSheetOverrideCache = new WeakSet();
        const adoptedSheetsSnapshots = new WeakMap();
        const isDRAdoptedSheetOverride = (sheet) => {
            if (!sheet || !sheet.cssRules) {
                return false;
            }
            if (adoptedSheetOverrideCache.has(sheet)) {
                return true;
            }
            if (
                sheet.cssRules.length > 0 &&
                sheet.cssRules[0].selectorText?.startsWith("#__darkreader")
            ) {
                adoptedSheetOverrideCache.add(sheet);
                return true;
            }
            return false;
        };
        const areArraysEqual = (a, b) => {
            return a.length === b.length && a.every((x, i) => x === b[i]);
        };
        const onAdoptedSheetsChange = (node, isNews = true) => {
            const prev = adoptedSheetsSnapshots.get(node);
            const all = node.adoptedStyleSheets || [];
            const curr = all.filter(
                (s) => !isDRAdoptedSheetOverride(s)
            );
            adoptedSheetsSnapshots.set(node, curr);
            // sobrio: also when the page puts the same ones once more, without their dark versions
            if (!prev || !areArraysEqual(prev, curr) || (curr.length > 0 && curr.length === all.length)) {
                curr.forEach((sheet) => {
                    addOwner(sheet, node);
                    if (inspectedSheets.has(sheet)) {
                        return;
                    }
                    inspectedSheets.add(sheet);
                    for (const rule of sheet.cssRules) {
                        const declaration = rule.style;
                        if (declaration) {
                            adoptedDeclarationSheets.set(declaration, sheet);
                        }
                    }
                });
                isNews && node.dispatchEvent(adoptedSheetsChangeEvent);
            }
        };
        // sobrio: of the sheets that were there before this came in (see tellOfAdoptedSheets)
        documentEventListener(
            "__darkreader__adoptedStyleSheetsFound",
            (e) => onAdoptedSheetsChange(e.composedPath()[0], false),
            true
        );
        const proxyAdoptedSheetsArray = (node, source) => {
            if (adoptedSheetsProxySources.has(source)) {
                return source;
            }
            if (adoptedSheetsSourceProxies.has(source)) {
                return adoptedSheetsSourceProxies.get(source);
            }
            const proxy = new Proxy(source, {
                deleteProperty(target, property) {
                    delete target[property];
                    return true;
                },
                set(target, property, value) {
                    target[property] = value;
                    if (property === "length") {
                        onAdoptedSheetsChange(node);
                    }
                    return true;
                }
            });
            adoptedSheetsSourceProxies.set(source, proxy);
            adoptedSheetsProxySources.set(proxy, source);
            return proxy;
        };
        [Document, ShadowRoot].forEach((ctor) => {
            overrideProperty(ctor, "adoptedStyleSheets", {
                get: (native) =>
                    function () {
                        const source = native.call(this);
                        return proxyAdoptedSheetsArray(this, source);
                    },
                set: (native) =>
                    function (source) {
                        if (adoptedSheetsProxySources.has(source)) {
                            source = adoptedSheetsProxySources.get(source);
                        }
                        native.call(this, source);
                        onAdoptedSheetsChange(this);
                    }
            });
        });
        const adoptedDeclarationChangeEvent = new CustomEvent(
            "__darkreader__adoptedStyleDeclarationChange"
        );
        ["setProperty", "removeProperty"].forEach((key) => {
            override(CSSStyleDeclaration, key, (native) => {
                return function (...args) {
                    const returnValue = native.apply(this, args);
                    const sheet = adoptedDeclarationSheets.get(this);
                    if (sheet) {
                        dispatchToOwners(sheet, adoptedDeclarationChangeEvent);
                    }
                    return returnValue;
                };
            });
        });
    }

    const definedCustomElements = new Set();
    const undefinedGroups = new Map();
    let elementsDefinitionCallback;
    function isCustomElement(element) {
        if (element.tagName.includes("-") || element.getAttribute("is")) {
            return true;
        }
        return false;
    }
    function recordUndefinedElement(element) {
        let tag = element.tagName.toLowerCase();
        if (!tag.includes("-")) {
            const extendedTag = element.getAttribute("is");
            if (extendedTag) {
                tag = extendedTag;
            } else {
                return;
            }
        }
        if (!undefinedGroups.has(tag)) {
            undefinedGroups.set(tag, new Set());
            customElementsWhenDefined(tag).then(() => {
                if (elementsDefinitionCallback) {
                    const elements = undefinedGroups.get(tag);
                    undefinedGroups.delete(tag);
                    elementsDefinitionCallback(Array.from(elements));
                }
            });
        }
        undefinedGroups.get(tag).add(element);
    }
    function collectUndefinedElements(root) {
        if (!isDefinedSelectorSupported) {
            return;
        }
        forEach(
            root.querySelectorAll(":not(:defined)"),
            recordUndefinedElement
        );
    }
    let canOptimizeUsingProxy = false;
    document.addEventListener(
        "__darkreader__inlineScriptsAllowed",
        () => {
            canOptimizeUsingProxy = true;
        },
        {once: true, passive: true}
    );
    const unhandledShadowHosts = new Set();
    document.addEventListener("__darkreader__shadowDomAttaching", (e) => {
        const host = e.composedPath()[0]; // sobrio: e.target is the component it is in
        if (unhandledShadowHosts.size === 0) {
            queueMicrotask(() => {
                const hosts = [...unhandledShadowHosts].filter(
                    (el) => el.shadowRoot
                );
                elementsDefinitionCallback?.(hosts);
                unhandledShadowHosts.clear();
            });
        }
        unhandledShadowHosts.add(host);
    });
    const resolvers = new Map();
    function handleIsDefined(e) {
        canOptimizeUsingProxy = true;
        const tag = e.detail.tag;
        definedCustomElements.add(tag);
        if (resolvers.has(tag)) {
            const r = resolvers.get(tag);
            resolvers.delete(tag);
            r.forEach((r) => r());
        }
    }
    async function customElementsWhenDefined(tag) {
        if (definedCustomElements.has(tag)) {
            return;
        }
        return new Promise((resolve) => {
            if (
                window.customElements &&
                typeof customElements.whenDefined === "function"
            ) {
                customElements.whenDefined(tag).then(() => resolve());
            } else if (canOptimizeUsingProxy) {
                if (resolvers.has(tag)) {
                    resolvers.get(tag).push(resolve);
                } else {
                    resolvers.set(tag, [resolve]);
                }
                document.dispatchEvent(
                    new CustomEvent("__darkreader__addUndefinedResolver", {
                        detail: {tag}
                    })
                );
            } else {
                const checkIfDefined = () => {
                    const elements = undefinedGroups.get(tag);
                    if (elements && elements.size > 0) {
                        if (
                            elements.values().next().value.matches(":defined")
                        ) {
                            resolve();
                        } else {
                            requestAnimationFrame(checkIfDefined);
                        }
                    }
                };
                requestAnimationFrame(checkIfDefined);
            }
        });
    }
    function watchWhenCustomElementsDefined(callback) {
        elementsDefinitionCallback = callback;
    }
    function unsubscribeFromDefineCustomElements() {
        elementsDefinitionCallback = null;
        undefinedGroups.clear();
        document.removeEventListener(
            "__darkreader__isDefined",
            handleIsDefined
        );
    }

    const observedRoots = new Map(); // sobrio: each with what watches it, to let one go (letGoOfRoot)
    let handledShadowHosts;
    function watchForStylePositions(
        currentStyles,
        update,
        shadowRootDiscovered
    ) {
        stopWatchingForStylePositions();
        const prevStylesByRoot = new WeakMap();
        const getPrevStyles = (root) => {
            if (!prevStylesByRoot.has(root)) {
                prevStylesByRoot.set(root, new Set());
            }
            return prevStylesByRoot.get(root);
        };
        currentStyles.forEach((node) => {
            let root = node;
            while ((root = root.parentNode)) {
                if (
                    root === document ||
                    root.nodeType === Node.DOCUMENT_FRAGMENT_NODE
                ) {
                    const prevStyles = getPrevStyles(root);
                    prevStyles.add(node);
                    break;
                }
            }
        });
        const prevStyleSiblings = new WeakMap();
        const nextStyleSiblings = new WeakMap();
        function saveStylePosition(style) {
            prevStyleSiblings.set(style, style.previousElementSibling);
            nextStyleSiblings.set(style, style.nextElementSibling);
        }
        function forgetStylePosition(style) {
            prevStyleSiblings.delete(style);
            nextStyleSiblings.delete(style);
        }
        function didStylePositionChange(style) {
            return (
                style.previousElementSibling !== prevStyleSiblings.get(style) ||
                style.nextElementSibling !== nextStyleSiblings.get(style)
            );
        }
        currentStyles.forEach(saveStylePosition);
        function handleStyleOperations(root, operations) {
            const {createdStyles, removedStyles, movedStyles} = operations;
            createdStyles.forEach((s) => {
                if (removedStyles.has(s)) {
                    if (s.isConnected) {
                        removedStyles.delete(s);
                    } else {
                        createdStyles.delete(s);
                    }
                }
            });
            movedStyles.forEach((s) => {
                if (createdStyles.has(s)) {
                    createdStyles.delete(s);
                }
                if (removedStyles.has(s)) {
                    if (s.isConnected) {
                        removedStyles.delete(s);
                    } else {
                        movedStyles.delete(s);
                    }
                }
            });
            createdStyles.forEach((s) => saveStylePosition(s));
            movedStyles.forEach((s) => saveStylePosition(s));
            removedStyles.forEach((s) => forgetStylePosition(s));
            const prevStyles = getPrevStyles(root);
            createdStyles.forEach((s) => prevStyles.add(s));
            removedStyles.forEach((s) => prevStyles.delete(s));
            if (
                createdStyles.size + removedStyles.size + movedStyles.size >
                0
            ) {
                update({
                    created: Array.from(createdStyles),
                    removed: Array.from(removedStyles),
                    moved: Array.from(movedStyles),
                    updated: []
                });
            }
        }
        function handleMinorTreeMutations(root, {additions, moves, deletions}) {
            const createdStyles = new Set();
            const removedStyles = new Set();
            const movedStyles = new Set();
            additions.forEach((node) =>
                getManageableStyles(node).forEach((style) =>
                    createdStyles.add(style)
                )
            );
            deletions.forEach((node) =>
                getManageableStyles(node).forEach((style) =>
                    removedStyles.add(style)
                )
            );
            moves.forEach((node) =>
                getManageableStyles(node).forEach((style) =>
                    movedStyles.add(style)
                )
            );
            handleStyleOperations(root, {
                createdStyles,
                removedStyles,
                movedStyles
            });
            const potentialHosts = new Set();
            additions.forEach((n) => {
                if (n.parentElement) {
                    potentialHosts.add(n.parentElement);
                }
                if (n.previousElementSibling) {
                    potentialHosts.add(n.previousElementSibling);
                }
                deepObserve(n);
                collectUndefinedElements(n);
            });
            potentialHosts.forEach((el) => {
                // sobrio: the root, which is what is in there. With the element, all inside of each one
                // was gone through again whenever something came in.
                if (el.shadowRoot && !observedRoots.has(el.shadowRoot)) {
                    subscribeForShadowRootChanges(el);
                    deepObserve(el.shadowRoot);
                }
            });
            additions.forEach(
                (node) => isCustomElement(node) && recordUndefinedElement(node)
            );
            additions.forEach((node) => checkImageSelectors(node));
            deletions.size > 0 && letGoLater(); // sobrio
        }
        function handleHugeTreeMutations(root) {
            const styles = new Set(getManageableStyles(root));
            const createdStyles = new Set();
            const removedStyles = new Set();
            const movedStyles = new Set();
            const prevStyles = getPrevStyles(root);
            styles.forEach((s) => {
                if (!prevStyles.has(s)) {
                    createdStyles.add(s);
                }
            });
            prevStyles.forEach((s) => {
                if (!styles.has(s)) {
                    removedStyles.add(s);
                }
            });
            styles.forEach((s) => {
                if (
                    !createdStyles.has(s) &&
                    !removedStyles.has(s) &&
                    didStylePositionChange(s)
                ) {
                    movedStyles.add(s);
                }
            });
            handleStyleOperations(root, {
                createdStyles,
                removedStyles,
                movedStyles
            });
            deepObserve(root);
            collectUndefinedElements(root);
            checkImageSelectors(root);
            letGoLater(); // sobrio
        }
        function handleAttributeMutations(mutations) {
            const updatedStyles = new Set();
            const removedStyles = new Set();
            mutations.forEach((m) => {
                const {target} = m;
                if (target.isConnected) {
                    if (shouldManageStyle(target)) {
                        updatedStyles.add(target);
                    } else if (
                        target instanceof HTMLLinkElement // sobrio: also one that is for something else now
                    ) {
                        removedStyles.add(target);
                    }
                }
            });
            if (updatedStyles.size + removedStyles.size > 0) {
                update({
                    updated: Array.from(updatedStyles),
                    created: [],
                    removed: Array.from(removedStyles),
                    moved: []
                });
            }
        }
        function observe(root) {
            if (observedRoots.has(root)) {
                return;
            }
            const treeObserver = createOptimizedTreeObserver(root, {
                onMinorMutations: handleMinorTreeMutations,
                onHugeMutations: handleHugeTreeMutations
            });
            const attrObserver = new MutationObserver(handleAttributeMutations);
            attrObserver.observe(root, {
                attributeFilter: ["rel", "disabled", "media", "href"],
                subtree: true
            });
            observedRoots.set(root, [treeObserver, attrObserver]);
        }
        function subscribeForShadowRootChanges(node) {
            const {shadowRoot} = node;
            if (shadowRoot == null || observedRoots.has(shadowRoot)) {
                return;
            }
            observe(shadowRoot);
            shadowRootDiscovered(shadowRoot);
        }
        function deepObserve(node) {
            iterateShadowHosts(node, subscribeForShadowRootChanges);
        }
        observe(document);
        deepObserve(document.documentElement);
        watchWhenCustomElementsDefined((hosts) => {
            hosts = hosts.filter((node) => !handledShadowHosts.has(node));
            const newStyles = [];
            hosts.forEach((host) =>
                push(newStyles, getManageableStyles(host.shadowRoot))
            );
            update({created: newStyles, updated: [], removed: [], moved: []});
            hosts.forEach((host) => {
                const {shadowRoot} = host;
                if (shadowRoot == null) {
                    return;
                }
                subscribeForShadowRootChanges(host);
                deepObserve(shadowRoot);
                collectUndefinedElements(shadowRoot);
            });
            hosts.forEach((node) => handledShadowHosts.add(node));
        });
        document.addEventListener("__darkreader__isDefined", handleIsDefined);
        collectUndefinedElements(document);
        addDOMReadyListener(() => {
            forEach(document.body.children, (el) => {
                // sobrio: the root here too
                if (el.shadowRoot && !observedRoots.has(el.shadowRoot)) {
                    subscribeForShadowRootChanges(el);
                    deepObserve(el.shadowRoot);
                }
            });
        });
    }
    function resetObservers() {
        observedRoots.forEach((observers) => observers.forEach((o) => o.disconnect()));
        observedRoots.clear();
        handledShadowHosts = new WeakSet();
    }
    // sobrio: for letGo
    function letGoOfRoot(root) {
        observedRoots.get(root)?.forEach((o) => o.disconnect());
        observedRoots.delete(root);
        handledShadowHosts.delete(root.host);
        treeObservers.get(root)?.disconnect();
        treeObservers.delete(root);
        attrObservers.get(root)?.disconnect();
        attrObservers.delete(root);
    }
    function stopWatchingForStylePositions() {
        resetObservers();
        unsubscribeFromDefineCustomElements();
    }

    function watchForStyleChanges(currentStyles, update, shadowRootDiscovered) {
        watchForStylePositions(currentStyles, update, shadowRootDiscovered);
    }
    function stopWatchingForStyleChanges() {
        stopWatchingForStylePositions();
    }

    const INSTANCE_ID = generateUID();
    const styleManagers = new Map();
    let adoptedStyleManagers = [];
    // sobrio: the one in the page's world, that tells of what changes in a sheet, comes in when Dark Reader
    // starts, and again with another theme, and it only knew of the sheets that a node took afterwards. It is
    // told of the others by one node for each: all that have a sheet share its dark version.
    let sheetsTold = new WeakSet();
    function tellOfAdoptedSheets(manager) {
        let isNew = false;
        forEach(getAdoptedSheets(manager.node), (sheet) => {
            isNew = isNew || !sheetsTold.has(sheet);
            sheetsTold.add(sheet);
        });
        if (isNew) {
            manager.isTold = true;
            manager.node.dispatchEvent(
                new CustomEvent("__darkreader__adoptedStyleSheetsFound", {bubbles: true, composed: true})
            );
        }
    }
    function tellOfAllAdoptedSheets() {
        sheetsTold = new WeakSet();
        adoptedStyleManagers.forEach(tellOfAdoptedSheets);
    }
    // In a microtask: it is the first thing that one does, before it listens.
    document.addEventListener("__darkreader__inlineScriptsAllowed", () => queueMicrotask(tellOfAllAdoptedSheets));
    let theme = null;
    let fixes = null;
    let isIFrame$1 = null;
    let ignoredImageAnalysisSelectors = [];
    let ignoredInlineSelectors = [];
    let staticStyleMap = new WeakMap();
    function createOrUpdateStyle(className, root = document.head || document) {
        // sobrio: the page's own are in its head, and the whole page was gone through for each one.
        const place = root === document && getStyleInjectionMode() === "next" ? document.head : null;
        let element = (place || root).querySelector(`.${className}`);
        if (!staticStyleMap.has(root)) {
            staticStyleMap.set(root, new Map());
        }
        const classMap = staticStyleMap.get(root);
        if (element) {
            classMap.set(className, element);
        } else if (classMap.has(className)) {
            element = classMap.get(className);
        } else {
            element = document.createElement("style");
            element.classList.add("darkreader");
            element.classList.add(className);
            element.media = "screen";
            element.textContent = "";
            classMap.set(className, element);
        }
        return element;
    }
    function createOrUpdateScript(className, root = document.head || document) {
        let element = root.querySelector(`.${className}`);
        if (!element) {
            element = document.createElement("script");
            element.classList.add("darkreader");
            element.classList.add(className);
        }
        return element;
    }
    const nodePositionWatchers = new Map();
    function setupNodePositionWatcher(node, alias, callback) {
        nodePositionWatchers.has(alias) &&
            nodePositionWatchers.get(alias).stop();
        nodePositionWatchers.set(
            alias,
            watchForNodePosition(node, "head", callback)
        );
    }
    function stopStylePositionWatchers() {
        forEach(nodePositionWatchers.values(), (watcher) => watcher.stop());
        nodePositionWatchers.clear();
    }
    class StaticStyleInjectorBase {
        begin() {}
    }
    class HeadStaticStyleInjector extends StaticStyleInjectorBase {
        constructor() {
            super(...arguments);
            this.lastStyle = null;
        }
        begin() {
            this.lastStyle = null;
        }
        inject(id, text, position, callback) {
            const style = createOrUpdateStyle(`darkreader--${id}`, document);
            style.textContent = text;
            const prevNode =
                position === "beginning"
                    ? this.lastStyle
                    : document.head.lastChild;
            document.head.insertBefore(
                style,
                prevNode ? prevNode.nextSibling : document.head.firstChild
            );
            setupNodePositionWatcher(style, id, callback);
            return style.sheet;
        }
    }
    class AwayStaticStyleInjector extends StaticStyleInjectorBase {
        inject(id, text) {
            const style = createOrUpdateStyle(`darkreader--${id}`, document);
            style.textContent = text;
            injectStyleAway(style);
            return style.sheet;
        }
    }
    function createStaticStyleInjector() {
        const mode = getStyleInjectionMode();
        switch (mode) {
            case "next":
                return new HeadStaticStyleInjector();
            case "away":
                return new AwayStaticStyleInjector();
            default:
                throw new Error(`Unknown style injection mode ${mode}`);
        }
    }
    let staticStyleInjector;
    const scheduleInversionStyleUpdate = throttle(() => {
        const invertStyle = document.head?.querySelector(".darkreader--invert");
        const value = getInversionStyleValue();
        if (invertStyle) {
            invertStyle.textContent = value;
        }
        // sobrio: a component has this style only when it says something: it is made there too
        shadowRootsWithOverrides.forEach((root) => updateShadowInversionStyle(root, value));
    });
    setFilterSelectorHandler((selector, type, media) => {
        const changed = addFilterSelector(selector, type, media);
        if (changed) {
            scheduleInversionStyleUpdate();
        }
    });
    function getInversionStyleValue() {
        if (!theme) {
            return "";
        }
        const rules = [];
        const appendRule = (target, selectors, filter) => {
            if (!filter || selectors.length === 0) {
                return;
            }
            target.push(
                [
                    `${selectors.join(", ")} {`,
                    `    filter: ${filter} !important;`,
                    "}"
                ].join("\n")
            );
        };
        const appendCounterInversion = (target, selectors) => {
            if (theme.mode === 0 || selectors.length === 0) {
                return;
            }
            target.push(
                [
                    `${selectors.join(", ")} {`,
                    `    color: black !important;`,
                    "}",
                    `${selectors.map((s) => `${s} > *`).join(", ")} {`,
                    `    filter: invert(100%) hue-rotate(180deg) !important;`,
                    "}"
                ].join("\n")
            );
        };
        const appendInversionCancellation = (target, selectors) => {
            if (theme.mode === 0 || selectors.length === 0) {
                return;
            }
            target.push(
                [
                    `${selectors.join(", ")} {`,
                    `    filter: none !important;`,
                    `    color: var(--darkreader-neutral-text) !important;`,
                    "}",
                    `${selectors.map((s) => `${s} > *`).join(", ")} {`,
                    `    filter: none !important;`,
                    "}"
                ].join("\n")
            );
        };
        const buildGroupRules = (media) => {
            const group = [];
            const configSelectors =
                media === "" && fixes && Array.isArray(fixes.invert)
                    ? fixes.invert
                    : [];
            const filterSelectors = mediaFilterSelectors.get(media);
            if (
                configSelectors.length > 0 ||
                (filterSelectors && filterSelectors.invert.size > 0)
            ) {
                buildInversionRules(
                    group,
                    configSelectors,
                    filterSelectors,
                    theme
                );
            }
            if (filterSelectors && filterSelectors.dim.size > 0) {
                buildDimRules(group, filterSelectors, theme);
            }
            return group;
        };
        const buildInversionRules = (
            group,
            configSelectors,
            filterSelectors,
            theme
        ) => {
            const extraInversionSelectors = filterSelectors
                ? [...filterSelectors.invert]
                : [];
            const invertSelectors = [
                ...configSelectors,
                ...extraInversionSelectors
            ];
            const invertFilter = getCSSFilterValue({
                ...theme,
                contrast:
                    theme.mode === 0
                        ? theme.contrast
                        : clamp(theme.contrast - 10, 0, 100)
            });
            appendRule(group, invertSelectors, invertFilter);
            appendCounterInversion(group, extraInversionSelectors);
            if (filterSelectors && filterSelectors.none.size > 0) {
                const noneSelectors = [...filterSelectors.none];
                appendInversionCancellation(group, noneSelectors);
                if (theme.mode === 1) {
                    const invertedChildSelectors = [];
                    noneSelectors.forEach((parent) => {
                        extraInversionSelectors.forEach((child) =>
                            invertedChildSelectors.push(`${parent} > ${child}`)
                        );
                    });
                    appendRule(group, invertedChildSelectors, invertFilter);
                }
            }
        };
        const buildDimRules = (group, filterSelectors, theme) => {
            appendRule(
                group,
                [...filterSelectors.dim],
                getCSSFilterValue({
                    ...theme,
                    brightness: clamp(theme.brightness - 10, 5, 200),
                    sepia: clamp(theme.sepia + 10, 0, 100)
                })
            );
        };
        const mediaKeys = new Set(["", ...mediaFilterSelectors.keys()]);
        mediaKeys.forEach((media) => {
            const group = buildGroupRules(media);
            if (group.length === 0) {
                return;
            }
            if (media) {
                rules.push(`@media ${media} {\n${group.join("\n")}\n}`);
            } else {
                rules.push(...group);
            }
        });
        return rules.join("\n");
    }
    function createStaticStyleOverrides() {
        if (!staticStyleInjector) {
            staticStyleInjector = createStaticStyleInjector();
        }
        if (isLayerRuleSupported) {
            const layersStyle = createOrUpdateStyle(
                "darkreader-layers",
                document
            );
            layersStyle.textContent = "@layer darkreader";
            if (document.head.firstChild !== layersStyle) {
                document.head.insertBefore(
                    layersStyle,
                    document.head.firstChild
                );
            }
        }
        staticStyleInjector.begin();
        staticStyleInjector.inject(
            "fallback",
            getModifiedFallbackStyle(theme, {strict: true}),
            "beginning"
        );
        staticStyleInjector.inject(
            "user-agent",
            getModifiedUserAgentStyle(
                theme,
                isIFrame$1,
                theme.styleSystemControls
            ),
            "beginning"
        );
        staticStyleInjector.inject(
            "text",
            theme.useFont || theme.textStroke > 0 ? createTextStyle(theme) : "",
            "beginning"
        );
        staticStyleInjector.inject(
            "invert",
            getInversionStyleValue(),
            "beginning"
        );
        staticStyleInjector.inject(
            "inline",
            getInlineOverrideStyle(),
            "beginning"
        );
        const selectionColors = theme?.selectionColor
            ? getSelectionColor(theme)
            : null;
        const neutralBackgroundColor = modifyBackgroundColor(
            parseColorWithCache("#ffffff"),
            theme
        );
        const neutralTextColor = modifyForegroundColor(
            parseColorWithCache("#000000"),
            theme
        );
        const variableStyleContent = [
            `:root {`,
            `   --darkreader-neutral-background: ${neutralBackgroundColor};`,
            `   --darkreader-neutral-text: ${neutralTextColor};`,
            `   --darkreader-selection-background: ${selectionColors?.backgroundColorSelection ?? "initial"};`,
            `   --darkreader-selection-text: ${selectionColors?.foregroundColorSelection ?? "initial"};`,
            `}`
        ].join("\n");
        staticStyleInjector.inject(
            "variables",
            variableStyleContent,
            "beginning"
        );
        staticStyleInjector.inject("root-vars", "", "beginning");
        const enableStyleSheetsProxy = !(
            fixes && fixes.disableStyleSheetsProxy
        );
        const enableCustomElementRegistryProxy = !(
            fixes && fixes.disableCustomElementRegistryProxy
        );
        document.dispatchEvent(new CustomEvent("__darkreader__cleanUp"));
        // sobrio: no inline script for the page's proxy. The browser refuses it in this world, in
        // Chrome always, and proxy.js installs the same one from the page's.
        staticStyleInjector.inject(
            "override",
            fixes && fixes.css ? replaceCSSTemplates(fixes.css) : "",
            "ending"
        );
    }
    const shadowRootsWithOverrides = new Set();
    function createShadowStaticStyleOverridesInner(root) {
        const inlineStyle = createOrUpdateStyle("darkreader--inline", root);
        inlineStyle.textContent = getInlineOverrideStyle();
        root.insertBefore(inlineStyle, root.firstChild);
        // sobrio: the other two only when they say something: each component of a page had them, empty.
        if (fixes && fixes.css) {
            const overrideStyle = createOrUpdateStyle("darkreader--override", root);
            overrideStyle.textContent = replaceCSSTemplates(fixes.css);
            root.insertBefore(overrideStyle, inlineStyle.nextSibling);
        }
        updateShadowInversionStyle(root, getInversionStyleValue());
        shadowRootsWithOverrides.add(root);
        watchClasses(root); // sobrio
    }
    function updateShadowInversionStyle(root, value) {
        const last = value && (root.querySelector(".darkreader--override") || root.querySelector(".darkreader--inline"));
        if (last) {
            const invertStyle = createOrUpdateStyle("darkreader--invert", root);
            invertStyle.textContent = value;
            if (invertStyle !== last.nextSibling) {
                root.insertBefore(invertStyle, last.nextSibling);
            }
        }
    }
    // sobrio: a component that writes its content again takes ours out with it, and its inline colors stayed
    // light. They were put back once, and only where the component was empty at first. Not for ever: it may
    // be writing it because ours went in.
    const shadowStylesLost = new WeakMap();
    function restoreShadowStaticStyles(root) {
        if (!shadowRootsWithOverrides.has(root) || root.querySelector(".darkreader--inline")) {
            return;
        }
        const now = performance.now();
        const last = shadowStylesLost.get(root);
        const times = last && now - last.time < 1000 ? last.times + 1 : 1;
        shadowStylesLost.set(root, {time: now, times});
        if (times <= 100) {
            createShadowStaticStyleOverridesInner(root);
        }
    }
    function createShadowStaticStyleOverrides(root) {
        // sobrio: each of the watchers that find a root asks for them
        if (shadowRootsWithOverrides.has(root) && root.querySelector(".darkreader--inline")) {
            return;
        }
        createShadowStaticStyleOverridesInner(root);
    }
    function replaceCSSTemplates($cssText) {
        return $cssText.replace(/\${(.+?)}/g, (_, $color) => {
            const color = parseColorWithCache($color);
            if (color) {
                const lightness = getSRGBLightness(color.r, color.g, color.b);
                if (lightness > 0.5) {
                    return modifyBackgroundColor(color, theme);
                }
                return modifyForegroundColor(color, theme);
            }
            logWarn("Couldn't parse CSSTemplate's color.");
            return $color;
        });
    }
    function cleanFallbackStyle() {
        const fallback =
            staticStyleMap.get(document.head)?.get("darkreader--fallback") ||
            staticStyleMap.get(document)?.get("darkreader--fallback") ||
            document.querySelector(".darkreader--fallback");
        if (fallback) {
            fallback.textContent = "";
        }
    }
    function updateRootVars() {
        const rootVarsStyle = createOrUpdateStyle("darkreader--root-vars");
        variablesStore.putRootVars(rootVarsStyle, theme);
    }
    // sobrio: work in slices. Going through every stylesheet of a big page held the main thread
    // for a second and more in one go, and the page answered no key meanwhile. That work is a
    // generator of steps now: it runs a few milliseconds at a time and the thread goes back to
    // the page in between. Slices have a price (the page is styled once under its cover and
    // again without it), so the first one is long: most pages are done within it, in one go as
    // before, and only what takes longer goes on in short ones.
    const SLICE_MS = 10;
    const FIRST_SLICE_MS = 100;
    // One sheet that fails is left as it is, and the rest goes on.
    function* attempt(steps) {
        try {
            yield* steps;
        } catch (err) {
            console.warn("Dark Reader could not go through a style", err);
        }
    }
    let slicedWork = null; // the work under way: {late, held}, see runSliced; null when none
    let sliceChannel = null;
    let sliceWaiting = null;
    // Whoever knows the page better can ask for a wait before a slice: a promise, or nothing.
    let beforeSlice = () => null;
    function setBeforeSlice(callback) {
        beforeSlice = callback;
    }
    function nextSlice(callback) {
        const wait = beforeSlice();
        if (wait) {
            wait.then(() => postSlice(callback));
        } else {
            postSlice(callback);
        }
    }
    function postSlice(callback) {
        // Ahead of the page's own tasks where the browser can do that, as when it was all one
        // task: only keys and frames get in between, and the page's work comes after.
        if (
            typeof scheduler === "object" &&
            typeof scheduler.postTask === "function"
        ) {
            scheduler
                .postTask(callback, {priority: "user-blocking"})
                .catch(() => {});
            return;
        }
        if (typeof MessageChannel !== "function") {
            setTimeout(callback, 0);
            return;
        }
        if (!sliceChannel) {
            sliceChannel = new MessageChannel();
            sliceChannel.port1.onmessage = () => {
                const waiting = sliceWaiting;
                sliceWaiting = null;
                waiting && waiting();
            };
        }
        sliceWaiting = callback;
        sliceChannel.port2.postMessage(null);
    }
    // sobrio: a sheet built in slices stays off until the work is done. Left on, every rule
    // that goes in makes the browser work out the page's styles again at the next frame, and the
    // page is covered meanwhile anyway.
    function holdStyle(style) {
        if (slicedWork && style.sheet) {
            style.sheet.disabled = true;
            slicedWork.held.add(style);
        }
    }
    function runSliced(makeSteps, covered) {
        const work = {
            late: new Set(),
            held: slicedWork ? slicedWork.held : new Set(),
            covered,
            yielded: false,
            whole: false
        };
        slicedWork = work;
        const steps = makeSteps(work.late);
        const release = () =>
            work.held.forEach((style) => {
                if (style.sheet) {
                    style.sheet.disabled = false;
                }
            });
        const slice = (first) => {
            if (slicedWork !== work) {
                return;
            }
            const end = Date.now() + (first === true ? FIRST_SLICE_MS : SLICE_MS);
            let done = false;
            try {
                do {
                    done = steps.next().done;
                } while (!done && (work.whole || Date.now() < end));
            } catch (err) {
                if (first === true) {
                    slicedWork = null;
                    release();
                    throw err;
                }
                console.warn("Dark Reader stopped half way through the styles", err);
                done = true;
            }
            if (!done) {
                work.yielded = true;
                if (work.covered) {
                    setRendering(true);
                }
                nextSlice(slice);
            } else if (slicedWork === work) {
                slicedWork = null;
                sheetsRead.clear();
                release();
                setRendering(false, work.yielded);
            }
        };
        slice(true);
    }
    // sobrio: while a style is gone through in slices for the first time the page shows half
    // done. Whoever keeps it covered meanwhile hears of it here: listener(true) when that starts
    // (also when a theme is asked for and has to wait for the page), listener(false, sliced)
    // when all is done, sliced telling whether it took more than one go. A style gone through
    // again shows nothing new: no word of it.
    function coverWork() {
        slicedWork.covered = true;
        if (slicedWork.yielded) {
            setRendering(true);
        }
    }
    let rendering = false;
    let renderingListener = null;
    function setRendering(value, sliced = false) {
        if (rendering !== value) {
            rendering = value;
            renderingListener && renderingListener(value, sliced);
        }
    }
    function setRenderingListener(listener) {
        renderingListener = listener;
    }
    function isRendering() {
        return rendering;
    }
    // sobrio: a style that loaded, changed or came in after the page was gone through. While
    // the page is loading it goes in slices too (true); on a page that is done, at once as ever.
    function addLateStyles(elements) {
        if (slicedWork) {
            elements.forEach((element) => slicedWork.late.add(element));
            return true;
        }
        if (document.readyState === "complete") {
            return false;
        }
        runSliced((late) => {
            elements.forEach((element) => late.add(element));
            return lateStylesSteps(late);
        }, false);
        return true;
    }
    function* createDynamicStyleOverrides(late) {
        const allStyles = getManageableStyles(document);
        const newManagers = allStyles
            .filter((style) => !styleManagers.has(style))
            .map((style) => createManager(style));
        // sobrio: from here on in slices. The variables of every sheet first, then each sheet,
        // as when it was all done in one go.
        const collected = new Map();
        newManagers.forEach((manager) => {
            // Watched from now on: what changes in a sheet between its reading and its turn to be built
            // sends it to the late ones.
            manager.watch();
            const detail = manager.details({secondRound: false});
            if (detail) {
                collected.set(manager, [detail.rules, detail.rules.length]);
            }
        });
        for (const [rules, length] of Array.from(collected.values())) {
            if (length > 0) {
                yield* attempt(readSheet(rules));
            }
        }
        variablesStore.matchVariablesAndDependents();
        variablesStore.setOnRootVariableChange(() => updateRootVars());
        updateRootVars();
        yield;
        // The page went on changing meanwhile, and goes on: the watching starts here, not when
        // all is done, and the styles that came in the meantime wait in late with what it finds.
        watchForUpdates();
        getManageableStyles(document)
            .filter((style) => !styleManagers.has(style))
            .forEach((style) => {
                const manager = createManager(style);
                manager.watch();
                manager.details({secondRound: false});
                late.add(style);
            });
        for (const [element, manager] of Array.from(styleManagers)) {
            // sobrio: one that came in or changed in the meantime goes with the late ones. It was built here
            // too, before its variables were known.
            if (styleManagers.get(element) !== manager || late.has(element)) {
                continue;
            }
            if (newManagers.includes(manager)) {
                // A sheet is rendered once its variables are in: one that could not be read
                // then, or has changed since, goes with the late ones.
                const then = collected.get(manager);
                const rules = manager.details({secondRound: true})?.rules;
                if (!rules) {
                    continue;
                }
                if (!then || then[0] !== rules || then[1] !== rules.length) {
                    late.add(element);
                    continue;
                }
            }
            yield* attempt(
                manager.renderSteps(theme, ignoredImageAnalysisSelectors, true)
            );
        }
        const inlineStyleElements = [];
        getRootsWatchedForInlineStyles().forEach((root) => {
            if (root !== document) {
                createShadowStaticStyleOverrides(root);
            }
            push(inlineStyleElements, root.querySelectorAll(INLINE_STYLE_SELECTOR));
        });
        yield* eachSliced(
            inlineStyleElements,
            (el) =>
                overrideInlineStyle(
                    el,
                    theme,
                    ignoredInlineSelectors,
                    ignoredImageAnalysisSelectors
                ),
            () => false
        );
        handleAdoptedStyleSheets(document);
        variablesStore.matchVariablesAndDependents();
        tryInvertChromePDF();
        yield* lateStylesSteps(late);
        if (loadingStyles.size === 0) {
            cleanFallbackStyle();
        }
    }
    // sobrio: the styles that loaded, changed or came in meanwhile, round after round. A page
    // that never stops changing its styles gets the fourth round in one go, and this ends.
    function* lateStylesSteps(late) {
        for (let round = 0; late.size > 0; round++) {
            const elements = Array.from(late);
            late.clear();
            if (round === 3) {
                slicedWork.whole = true;
            }
            // The variables of them all first, as at the start: a sheet that is built before the types of its
            // variables are known is gone over again.
            const managers = new Map();
            for (const element of elements) {
                const manager = styleManagers.get(element);
                const detail = manager && manager.details({secondRound: true});
                if (detail) {
                    if (!manager.wasBuilt()) {
                        coverWork();
                    }
                    managers.set(element, manager);
                    yield* attempt(readSheet(detail.rules));
                }
            }
            variablesStore.matchVariablesAndDependents();
            for (const [element, manager] of managers) {
                if (styleManagers.get(element) === manager) {
                    yield* attempt(
                        manager.renderSteps(theme, ignoredImageAnalysisSelectors, true)
                    );
                }
            }
        }
    }
    let loadingStylesCounter = 0;
    const loadingStyles = new Set();
    function createManager(element) {
        const loadingStyleId = ++loadingStylesCounter;
        function loadingStart() {
            if (!isDOMReady() || !documentIsVisible()) {
                loadingStyles.add(loadingStyleId);
                logInfo(
                    `Current amount of styles loading: ${loadingStyles.size}`
                );
                const fallbackStyle = createOrUpdateStyle(
                    "darkreader--fallback"
                );
                if (!fallbackStyle.textContent) {
                    fallbackStyle.textContent = getModifiedFallbackStyle(
                        theme,
                        {strict: false}
                    );
                }
            }
        }
        function loadingEnd() {
            loadingStyles.delete(loadingStyleId);
            logInfo(
                `Removed loadingStyle ${loadingStyleId}, now awaiting: ${loadingStyles.size}`
            );
            if (loadingStyles.size === 0 && isDOMReady()) {
                cleanFallbackStyle();
            }
        }
        function update() {
            // sobrio: while the page loads, with the rest and in slices
            if (addLateStyles([element])) {
                return;
            }
            const details = manager.details({secondRound: true});
            if (!details) {
                return;
            }
            variablesStore.addRulesForMatching(details.rules);
            variablesStore.matchVariablesAndDependents();
            manager.render(theme, ignoredImageAnalysisSelectors);
        }
        const manager = manageStyle(element, {
            update,
            loadingStart,
            loadingEnd
        });
        styleManagers.set(element, manager);
        return manager;
    }
    function removeManager(element) {
        const manager = styleManagers.get(element);
        if (manager) {
            manager.destroy();
            styleManagers.delete(element);
        }
    }
    // sobrio: what the page takes out can be let go. An element with a shadow root stayed for as long as the
    // page, with all it had inside: its root, its styles and what watches them were in our lists; so did one of
    // a framework that names its components as custom elements and never defines them. The lists are looked over
    // some time after something goes. What comes back after that is new.
    let letGoTimeoutId = null;
    function letGoLater() {
        if (!letGoTimeoutId) {
            letGoTimeoutId = setTimeout(letGo, 10000);
        }
    }
    function letGo() {
        letGoTimeoutId = null;
        shadowRootsWithOverrides.forEach((root) => {
            if (!root.isConnected) {
                shadowRootsWithOverrides.delete(root);
                letGoOfRoot(root);
            }
        });
        let areToldGone = false;
        adoptedStyleManagers = adoptedStyleManagers.filter(({node, isTold, stop}) => {
            if (node.isConnected) {
                return true;
            }
            areToldGone = areToldGone || isTold;
            stop();
            return false;
        });
        areToldGone && tellOfAllAdoptedSheets();
        styleManagers.forEach((manager, element) => element.isConnected || removeManager(element));
        undefinedGroups.forEach((elements) =>
            elements.forEach((element) => element.isConnected || elements.delete(element))
        );
        // The styles that went have cancelled what they were waiting for.
        imageSelectorQueue.forEach((callbacks, selector) => {
            const others = callbacks.filter(({isCancelled}) => !isCancelled());
            others.length > 0 ? imageSelectorQueue.set(selector, others) : imageSelectorQueue.delete(selector);
        });
        imageSelectorList = null;
        variablesStore.typeChangeSubscriptions.forEach((callbacks) =>
            callbacks.forEach((callback) => callback.isCancelled?.() && callbacks.delete(callback))
        );
    }
    function onDOMReady() {
        if (loadingStyles.size === 0) {
            cleanFallbackStyle();
            return;
        }
        logWarn(
            `DOM is ready, but still have styles being loaded.`,
            loadingStyles
        );
    }
    // sobrio: in slices, and the watching starts within them.
    function runDynamicStyle() {
        runSliced(createDynamicStyleOverrides, true);
    }
    function createThemeAndWatchForUpdates() {
        createStaticStyleOverrides();
        if (!documentIsVisible() && !theme.immediateModify) {
            setDocumentVisibilityListener(runDynamicStyle);
        } else {
            runDynamicStyle();
        }
        changeMetaThemeColorWhenAvailable(theme);
    }
    function unwrap(value) {
        return value?.wrappedJSObject ?? value;
    }
    function handleAdoptedStyleSheets(node) {
        if (canHaveAdoptedStyleSheets(node)) {
            const addRules = (s) => isAdoptedSheetReady(s) || variablesStore.addRulesForMatching(s.cssRules);
            forEach(
                isFirefox
                    ? unwrap(node.adoptedStyleSheets)
                    : node.adoptedStyleSheets,
                addRules
            );
            const newManger = createAdoptedStyleSheetOverride(node);
            const manager = {node, isTold: false, ...newManger};
            adoptedStyleManagers.push(manager);
            tellOfAdoptedSheets(manager); // sobrio
            const render = () => {
                newManger.render(theme, ignoredImageAnalysisSelectors);
                // sobrio: an image waits for something it is for, and what was in a component was never looked at
                if (node !== document && imageSelectorQueue.size > 0) {
                    checkImageSelectors(node);
                }
            };
            render();
            newManger.watch((sheets) => {
                sheets.forEach(addRules);
                variablesStore.matchVariablesAndDependents();
                render();
                // sobrio: the others that have the sheet may not have heard, and an image can be for one of them
                if (manager.isTold && imageSelectorQueue.size > 0) {
                    adoptedStyleManagers.forEach((other) => other.node !== document && checkImageSelectors(other.node));
                }
            });
        }
    }
    function watchForUpdates() {
        const managedStyles = Array.from(styleManagers.keys());
        watchForStyleChanges(
            managedStyles,
            ({created, updated, removed, moved}) => {
                const stylesToRemove = removed;
                const stylesToManage = created
                    .concat(updated)
                    .concat(moved)
                    .filter((style) => !styleManagers.has(style));
                const stylesToRestore = moved.filter((style) =>
                    styleManagers.has(style)
                );
                stylesToRemove.forEach((style) => removeManager(style));
                // sobrio: while the page loads, new styles go in slices as well.
                if (slicedWork || document.readyState !== "complete") {
                    stylesToManage.forEach((style) => {
                        const manager = createManager(style);
                        manager.watch();
                        manager.details({secondRound: false});
                    });
                    addLateStyles(stylesToManage);
                    stylesToRestore.forEach((style) =>
                        styleManagers.get(style).restore()
                    );
                    return;
                }
                const newManagers = stylesToManage.map((style) =>
                    createManager(style)
                );
                newManagers
                    .map((manager) => manager.details({secondRound: false}))
                    .filter((detail) => detail && detail.rules.length > 0)
                    .forEach((detail) => {
                        variablesStore.addRulesForMatching(detail.rules);
                    });
                variablesStore.matchVariablesAndDependents();
                newManagers.forEach((manager) =>
                    manager.render(theme, ignoredImageAnalysisSelectors)
                );
                newManagers.forEach((manager) => manager.watch());
                stylesToRestore.forEach((style) =>
                    styleManagers.get(style).restore()
                );
            },
            (shadowRoot) => {
                createShadowStaticStyleOverrides(shadowRoot);
                handleAdoptedStyleSheets(shadowRoot);
                watchShadowRootForInlineStyles(shadowRoot);
            }
        );
        watchForInlineStyles(
            (element) => {
                overrideInlineStyle(
                    element,
                    theme,
                    ignoredInlineSelectors,
                    ignoredImageAnalysisSelectors
                );
                if (element === document.documentElement) {
                    const styleAttr = element.getAttribute("style") || "";
                    if (styleAttr.includes("--")) {
                        variablesStore.matchVariablesAndDependents();
                        updateRootVars();
                    }
                }
            },
            (root) => {
                createShadowStaticStyleOverrides(root);
                const inlineStyleElements = root.querySelectorAll(
                    INLINE_STYLE_SELECTOR
                );
                if (inlineStyleElements.length > 0) {
                    forEach(inlineStyleElements, (el) =>
                        overrideInlineStyle(
                            el,
                            theme,
                            ignoredInlineSelectors,
                            ignoredImageAnalysisSelectors
                        )
                    );
                }
            }
        );
        addDOMReadyListener(onDOMReady);
        setupDocumentPiPFontFix();
    }
    function stopWatchingForUpdates() {
        styleManagers.forEach((manager) => manager.pause());
        stopStylePositionWatchers();
        stopWatchingForStyleChanges();
        stopWatchingForInlineStyles();
        clearTimeout(letGoTimeoutId); // sobrio: see letGoLater
        letGoTimeoutId = null;
        removeDOMReadyListener(onDOMReady);
        cleanReadyStateCompleteListeners();
    }
    let metaObserver;
    let headObserver = null;
    function addMetaListener() {
        metaObserver = new MutationObserver(() => {
            // sobrio: in the head, which is what is watched: a long article was gone through whole each time.
            if (document.head?.querySelector('meta[name="darkreader-lock"]')) {
                metaObserver.disconnect();
                removeDynamicTheme();
            }
        });
        metaObserver.observe(document.head, {childList: true, subtree: true});
    }
    function createDarkReaderInstanceMarker() {
        const metaElement = document.createElement("meta");
        metaElement.name = "darkreader";
        metaElement.content = INSTANCE_ID;
        document.head.appendChild(metaElement);
    }
    function isDRLocked() {
        return document.querySelector('meta[name="darkreader-lock"]') != null;
    }
    function isAnotherDarkReaderInstanceActive() {
        const meta = document.querySelector('meta[name="darkreader"]');
        if (meta) {
            if (meta.content !== INSTANCE_ID) {
                return true;
            }
            return false;
        }
        createDarkReaderInstanceMarker();
        addMetaListener();
        return false;
    }
    let interceptorAttempts = 2;
    function interceptOldScript({success, failure}) {
        if (--interceptorAttempts <= 0) {
            failure();
            return;
        }
        const oldMeta = document.head.querySelector('meta[name="darkreader"]');
        if (!oldMeta || oldMeta.content === INSTANCE_ID) {
            return;
        }
        const lock = document.createElement("meta");
        lock.name = "darkreader-lock";
        document.head.append(lock);
        queueMicrotask(() => {
            lock.remove();
            success();
        });
    }
    function disableConflictingPlugins() {
        if (document.documentElement.hasAttribute("data-wp-dark-mode-preset")) {
            const disableWPDarkMode = () => {
                document.dispatchEvent(
                    new CustomEvent("__darkreader__disableConflictingPlugins")
                );
                document.documentElement.classList.remove(
                    "wp-dark-mode-active"
                );
                document.documentElement.removeAttribute(
                    "data-wp-dark-mode-active"
                );
            };
            disableWPDarkMode();
            const observer = new MutationObserver(() => {
                if (
                    document.documentElement.classList.contains(
                        "wp-dark-mode-active"
                    ) ||
                    document.documentElement.hasAttribute(
                        "data-wp-dark-mode-active"
                    )
                ) {
                    disableWPDarkMode();
                }
            });
            observer.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ["class", "data-wp-dark-mode-active"]
            });
        }
    }
    function createPDFOverlay(parent) {
        const overlay = document.createElement("div");
        overlay.classList.add("darkreader");
        overlay.classList.add("darkreader--pdf-overlay");
        overlay.style.backdropFilter = "invert(100%) contrast(90%)";
        overlay.style.pointerEvents = "none";
        overlay.style.position = "fixed";
        overlay.style.left = "0px";
        overlay.style.right = "0px";
        overlay.style.bottom = "0px";
        overlay.style.top = "56px";
        parent.append(overlay);
        cleaners.push(() => {
            overlay.remove();
        });
    }
    function tryInvertChromePDF() {
        if (!document.body || !chrome.dom) {
            return;
        }
        const root = chrome.dom.openOrClosedShadowRoot(document.body);
        if (
            !root ||
            (!root.querySelector('link[href$="/pdf_embedder.css"]') &&
                !root.querySelector('iframe[type="application/pdf"]'))
        ) {
            return;
        }
        if (isChromium && !isMobile) {
            createPDFOverlay(root);
        } else {
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(
                '[type="application/pdf"] { filter: invert(1) contrast(0.9); }'
            );
            root.adoptedStyleSheets.push(sheet);
            cleaners.push(() => {
                const index = root.adoptedStyleSheets.indexOf(sheet);
                if (index >= 0) {
                    root.adoptedStyleSheets.splice(index, 1);
                }
            });
        }
    }
    // sobrio: always from the start. The quick way for a theme that only changed its colors wrote the
    // variables on :root again, and page.js turns one theme off before the next.
    function createOrUpdateDynamicThemeInternal(
        themeConfig,
        dynamicThemeFixes,
        iframe
    ) {
        theme = themeConfig;
        fixes = dynamicThemeFixes;
        clearDarkValues();
        if (fixes) {
            ignoredImageAnalysisSelectors = Array.isArray(
                fixes.ignoreImageAnalysis
            )
                ? fixes.ignoreImageAnalysis
                : [];
            ignoredInlineSelectors = Array.isArray(fixes.ignoreInlineStyle)
                ? fixes.ignoreInlineStyle
                : [];
            setIgnoredCSSURLs(
                Array.isArray(fixes.ignoreCSSUrl) ? fixes.ignoreCSSUrl : []
            );
        } else {
            ignoredImageAnalysisSelectors = [];
            ignoredInlineSelectors = [];
            setIgnoredCSSURLs([]);
        }
        if (theme.immediateModify) {
            setIsDOMReady(() => {
                return true;
            });
        }
        isIFrame$1 = iframe;
        setRendering(true);
        const ready = () => {
            const success = () => {
                disableConflictingPlugins();
                document.documentElement.setAttribute(
                    "data-darkreader-mode",
                    "dynamic"
                );
                document.documentElement.setAttribute(
                    "data-darkreader-scheme",
                    theme.mode ? "dark" : "dimmed"
                );
                createThemeAndWatchForUpdates();
            };
            const failure = () => {
                removeDynamicTheme();
            };
            if (isDRLocked()) {
                removeNode(document.querySelector(".darkreader--fallback"));
                setRendering(false);
            } else if (isAnotherDarkReaderInstanceActive()) {
                interceptOldScript({
                    success,
                    failure
                });
            } else {
                success();
            }
        };
        if (document.head) {
            ready();
        } else {
            if (!isFirefox) {
                const fallbackStyle = createOrUpdateStyle(
                    "darkreader--fallback"
                );
                document.documentElement.appendChild(fallbackStyle);
                fallbackStyle.textContent = getModifiedFallbackStyle(theme, {
                    strict: true
                });
            }
            headObserver?.disconnect();
            headObserver = new MutationObserver(() => {
                if (document.head) {
                    headObserver?.disconnect();
                    ready();
                }
            });
            cleaners.push(() => {
                headObserver?.disconnect();
                headObserver = null;
            });
            headObserver.observe(document, {childList: true, subtree: true});
        }
    }
    function removeProxy() {
        document.dispatchEvent(new CustomEvent("__darkreader__cleanUp"));
        removeNode(document.head.querySelector(".darkreader--proxy"));
    }
    const cleaners = [];
    let pipListenerRegistered = false;
    function setupDocumentPiPFontFix() {
        if (pipListenerRegistered) {
            return;
        }
        const docPiP = window.documentPictureInPicture;
        if (!docPiP) {
            return;
        }
        pipListenerRegistered = true;
        function collectFontSheetCSS() {
            const fontSheetRules = [];
            for (const sheet of document.styleSheets) {
                try {
                    const rules = Array.from(sheet.cssRules);
                    if (rules.some((rule) => rule instanceof CSSFontFaceRule)) {
                        rules.forEach((rule) =>
                            fontSheetRules.push(rule.cssText)
                        );
                    }
                } catch (e) {}
            }
            return fontSheetRules.join("\n");
        }
        function getPipDoc() {
            return docPiP.window?.document ?? null;
        }
        function injectFontCSS(fontCSS) {
            const pipDoc = getPipDoc();
            if (!pipDoc || pipDoc.querySelector(".darkreader--font-fix")) {
                return;
            }
            const style = pipDoc.createElement("style");
            style.classList.add("darkreader");
            style.classList.add("darkreader--font-fix");
            style.textContent = fontCSS;
            (pipDoc.head || pipDoc.documentElement).appendChild(style);
        }
        function removeFontCSS() {
            getPipDoc()?.querySelector(".darkreader--font-fix")?.remove();
        }
        function onPiPEnter() {
            const pipDoc = getPipDoc();
            if (
                !pipDoc ||
                pipDoc.querySelector('meta[name="darkreader-lock"]')
            ) {
                return;
            }
            const fontCSS = collectFontSheetCSS();
            if (!fontCSS) {
                return;
            }
            injectFontCSS(fontCSS);
            const observer = new MutationObserver(() => {
                if (pipDoc.querySelector('meta[name="darkreader-lock"]')) {
                    observer.disconnect();
                    docPiP.removeEventListener("enter", onPiPEnter);
                    removeFontCSS();
                    return;
                }
                injectFontCSS(fontCSS);
            });
            observer.observe(pipDoc, {childList: true, subtree: true});
            cleaners.push(() => observer.disconnect());
            docPiP.window.addEventListener("unload", () =>
                observer.disconnect()
            );
        }
        docPiP.addEventListener("enter", onPiPEnter);
        cleaners.push(() => {
            docPiP.removeEventListener("enter", onPiPEnter);
            removeFontCSS();
            pipListenerRegistered = false;
        });
    }
    function removeDynamicTheme() {
        slicedWork = null; // sobrio: what was under way stops
        document.documentElement.removeAttribute(`data-darkreader-mode`);
        document.documentElement.removeAttribute(`data-darkreader-scheme`);
        cleanDynamicThemeCache();
        removeNode(document.querySelector(".darkreader--fallback"));
        if (document.head) {
            const selectors = [
                ".darkreader--user-agent",
                ".darkreader--text",
                ".darkreader--invert",
                ".darkreader--inline",
                ".darkreader--override",
                ".darkreader--variables",
                ".darkreader--root-vars",
                'meta[name="darkreader"]'
            ];
            restoreMetaThemeColor();
            selectors.forEach((selector) =>
                removeNode(document.head.querySelector(selector))
            );
            staticStyleMap = new WeakMap();
            removeProxy();
        }
        shadowRootsWithOverrides.forEach((root) => {
            removeNode(root.querySelector(".darkreader--inline"));
            removeNode(root.querySelector(".darkreader--override"));
            removeNode(root.querySelector(".darkreader--invert")); // sobrio: it stayed, over the light page
        });
        shadowRootsWithOverrides.clear();
        forEach(styleManagers.keys(), (el) => removeManager(el));
        loadingStyles.clear();
        cleanLoadingLinks();
        forEach(document.querySelectorAll(".darkreader"), removeNode);
        removeStyleContainer();
        adoptedStyleManagers.forEach((manager) => manager.destroy());
        adoptedStyleManagers.splice(0);
        metaObserver && metaObserver.disconnect();
        scheduleInversionStyleUpdate.cancel();
        cleaners.forEach((clean) => clean());
        cleaners.splice(0);
        setRendering(false);
    }
    // sobrio: for a page that goes away for good. What Dark Reader keeps of its styles (on
    // GitHub, half a million small objects) hangs from its observers and listeners, and there
    // Firefox lets it go only after its cycle collector walks all of it, in the process of the
    // page that follows. Nothing of the page is touched: it may still be on screen.
    function forget() {
        slicedWork = null;
        stopWatchingForUpdates();
        styleManagers.forEach((manager) => manager.forget());
        styleManagers.clear();
        forgetReadings();
        variablesStore.clear();
    }
    function cleanDynamicThemeCache() {
        forgetReadings();
        variablesStore.clear();
        parsedURLCache.clear();
        cleanFilterSelectors();
        removeDocumentVisibilityListener();
        stopWatchingForUpdates();
        cleanModificationCache();
        clearColorCache();
        // sobrio: with no palette to let go, and no theme before to compare the next one with
        staticStyleInjector = null;
    }

    function parseCSS(cssText) {
        cssText = removeCSSComments(cssText);
        cssText = cssText.trim();
        if (!cssText) {
            return [];
        }
        const rules = [];
        const excludeRanges = getTokenExclusionRanges(cssText);
        const bracketRanges = getAllOpenCloseRanges(
            cssText,
            "{",
            "}",
            excludeRanges
        );
        let ruleStart = 0;
        bracketRanges.forEach((brackets) => {
            const key = cssText.substring(ruleStart, brackets.start).trim();
            const content = cssText.substring(
                brackets.start + 1,
                brackets.end - 1
            );
            if (key.startsWith("@")) {
                const typeEndIndex = key.search(/[\s\(]/);
                const rule = {
                    type:
                        typeEndIndex < 0 ? key : key.substring(0, typeEndIndex),
                    query:
                        typeEndIndex < 0
                            ? ""
                            : key.substring(typeEndIndex).trim(),
                    rules: parseCSS(content)
                };
                rules.push(rule);
            } else {
                const rule = {
                    selectors: parseSelectors(key),
                    declarations: parseDeclarations(content)
                };
                rules.push(rule);
            }
            ruleStart = brackets.end;
        });
        return rules;
    }
    function getAllOpenCloseRanges(
        input,
        openToken,
        closeToken,
        excludeRanges = []
    ) {
        const ranges = [];
        let i = 0;
        let range;
        while (
            (range = getOpenCloseRange(
                input,
                i,
                openToken,
                closeToken,
                excludeRanges
            ))
        ) {
            ranges.push(range);
            i = range.end;
        }
        return ranges;
    }
    function getTokenExclusionRanges(cssText) {
        const singleQuoteGoesFirst =
            cssText.indexOf("'") < cssText.indexOf('"');
        const firstQuote = singleQuoteGoesFirst ? "'" : '"';
        const secondQuote = singleQuoteGoesFirst ? '"' : "'";
        const excludeRanges = getAllOpenCloseRanges(
            cssText,
            firstQuote,
            firstQuote
        );
        excludeRanges.push(
            ...getAllOpenCloseRanges(
                cssText,
                secondQuote,
                secondQuote,
                excludeRanges
            )
        );
        excludeRanges.push(
            ...getAllOpenCloseRanges(cssText, "[", "]", excludeRanges)
        );
        excludeRanges.push(
            ...getAllOpenCloseRanges(cssText, "(", ")", excludeRanges)
        );
        return excludeRanges;
    }
    function parseSelectors(selectorText) {
        const excludeRanges = getTokenExclusionRanges(selectorText);
        return splitExcluding(selectorText, ",", excludeRanges);
    }
    function parseDeclarations(cssDeclarationsText) {
        const declarations = [];
        const excludeRanges = getTokenExclusionRanges(cssDeclarationsText);
        splitExcluding(cssDeclarationsText, ";", excludeRanges).forEach(
            (part) => {
                const colonIndex = part.indexOf(":");
                if (colonIndex > 0) {
                    const importantIndex = part.indexOf("!important");
                    declarations.push({
                        property: part.substring(0, colonIndex).trim(),
                        value: part
                            .substring(
                                colonIndex + 1,
                                importantIndex > 0
                                    ? importantIndex
                                    : part.length
                            )
                            .trim(),
                        important: importantIndex > 0
                    });
                }
            }
        );
        return declarations;
    }
    function isParsedStyleRule(rule) {
        return "selectors" in rule;
    }

    function formatCSS(cssText) {
        const parsed = parseCSS(cssText);
        return formatParsedCSS(parsed);
    }
    function formatParsedCSS(parsed) {
        const lines = [];
        const tab = "    ";
        function formatRule(rule, indent) {
            if (isParsedStyleRule(rule)) {
                formatStyleRule(rule, indent);
            } else {
                formatAtRule(rule, indent);
            }
        }
        function formatAtRule({type, query, rules}, indent) {
            lines.push(`${indent}${type} ${query} {`);
            rules.forEach((child) => formatRule(child, `${indent}${tab}`));
            lines.push(`${indent}}`);
        }
        function formatStyleRule({selectors, declarations}, indent) {
            const lastSelectorIndex = selectors.length - 1;
            selectors.forEach((selector, i) => {
                lines.push(
                    `${indent}${selector}${i < lastSelectorIndex ? "," : " {"}`
                );
            });
            const sorted = sortDeclarations(declarations);
            sorted.forEach(({property, value, important}) => {
                lines.push(
                    `${indent}${tab}${property}: ${value}${important ? " !important" : ""};`
                );
            });
            lines.push(`${indent}}`);
        }
        clearEmptyRules(parsed);
        parsed.forEach((rule) => formatRule(rule, ""));
        return lines.join("\n");
    }
    function sortDeclarations(declarations) {
        const prefixRegex = /^-[a-z]-/;
        return [...declarations].sort((a, b) => {
            const aProp = a.property;
            const bProp = b.property;
            const aPrefix = aProp.match(prefixRegex)?.[0] ?? "";
            const bPrefix = bProp.match(prefixRegex)?.[0] ?? "";
            const aNorm = aPrefix ? aProp.replace(prefixRegex, "") : aProp;
            const bNorm = bPrefix ? bProp.replace(prefixRegex, "") : bProp;
            if (aNorm === bNorm) {
                return aPrefix.localeCompare(bPrefix);
            }
            return aNorm.localeCompare(bNorm);
        });
    }
    function clearEmptyRules(rules) {
        for (let i = rules.length - 1; i >= 0; i--) {
            const rule = rules[i];
            if (isParsedStyleRule(rule)) {
                if (rule.declarations.length === 0) {
                    rules.splice(i, 1);
                }
            } else {
                clearEmptyRules(rule.rules);
                if (rule.rules.length === 0) {
                    rules.splice(i, 1);
                }
            }
        }
    }

    const blobRegex = /url\(\"(blob\:.*?)\"\)/g;
    async function replaceBlobs(text) {
        const promises = [];
        getMatches(blobRegex, text, 1).forEach((url) => {
            const promise = loadAsDataURL(url);
            promises.push(promise);
        });
        const data = await Promise.all(promises);
        return text.replace(blobRegex, () => `url("${data.shift()}")`);
    }
    const banner = `/*
                        _______
                       /       \\
                      .==.    .==.
                     ((  ))==((  ))
                    / "=="    "=="\\
                   /____|| || ||___\\
       ________     ____    ________  ___    ___
       |  ___  \\   /    \\   |  ___  \\ |  |  /  /
       |  |  \\  \\ /  /\\  \\  |  |  \\  \\|  |_/  /
       |  |   )  /  /__\\  \\ |  |__/  /|  ___  \\
       |  |__/  /  ______  \\|  ____  \\|  |  \\  \\
_______|_______/__/ ____ \\__\\__|___\\__\\__|___\\__\\____
|  ___  \\ |  ____/ /    \\   |  ___  \\ |  ____|  ___  \\
|  |  \\  \\|  |___ /  /\\  \\  |  |  \\  \\|  |___|  |  \\  \\
|  |__/  /|  ____/  /__\\  \\ |  |   )  |  ____|  |__/  /
|  ____  \\|  |__/  ______  \\|  |__/  /|  |___|  ____  \\
|__|   \\__\\____/__/      \\__\\_______/ |______|__|   \\__\\
                https://darkreader.org
*/

/*! Dark reader generated CSS | Licensed under MIT https://github.com/darkreader/darkreader/blob/main/LICENSE */
`;
    async function collectCSS() {
        const css = [banner];
        function addStaticCSS(selector, comment) {
            const staticStyle = document.querySelector(selector);
            if (staticStyle && staticStyle.textContent) {
                css.push(`/* ${comment} */`);
                css.push(staticStyle.textContent);
                css.push("");
            }
        }
        addStaticCSS(".darkreader--fallback", "Fallback Style");
        addStaticCSS(".darkreader--user-agent", "User-Agent Style");
        addStaticCSS(".darkreader--text", "Text Style");
        addStaticCSS(".darkreader--invert", "Invert Style");
        addStaticCSS(".darkreader--variables", "Variables Style");
        const modifiedCSS = [];
        document.querySelectorAll(".darkreader--sync").forEach((element) => {
            forEach(element.sheet.cssRules, (rule) => {
                rule && rule.cssText && modifiedCSS.push(rule.cssText);
            });
        });
        if (modifiedCSS.length) {
            const formattedCSS = formatCSS(modifiedCSS.join("\n"));
            css.push("/* Modified CSS */");
            css.push(await replaceBlobs(formattedCSS));
            css.push("");
        }
        addStaticCSS(".darkreader--override", "Override Style");
        return css.join("\n");
    }

    let isDarkReaderEnabled = false;
    const isIFrame = (() => {
        try {
            return window.self !== window.top;
        } catch (err) {
            console.warn(err);
            return true;
        }
    })();
    function enable(themeOptions = {}, fixes = null) {
        const theme = {...DEFAULT_THEME, ...themeOptions};
        if (theme.engine !== ThemeEngine.dynamicTheme) {
            throw new Error("Theme engine is not supported.");
        }
        createOrUpdateDynamicThemeInternal(theme, fixes, isIFrame);
        isDarkReaderEnabled = true;
    }
    function isEnabled() {
        return isDarkReaderEnabled;
    }
    function disable() {
        removeDynamicTheme();
        isDarkReaderEnabled = false;
    }
    const darkScheme =
        typeof matchMedia === "function"
            ? matchMedia("(prefers-color-scheme: dark)")
            : undefined;
    let store = {
        themeOptions: null,
        fixes: null
    };
    function handleColorScheme() {
        if (darkScheme?.matches) {
            enable(store.themeOptions, store.fixes);
        } else {
            disable();
        }
    }
    function auto(themeOptions = {}, fixes = null) {
        if (themeOptions) {
            store = {themeOptions, fixes};
            handleColorScheme();
            if (isMatchMediaChangeEventListenerSupported) {
                darkScheme?.addEventListener("change", handleColorScheme);
            } else {
                darkScheme?.addListener(handleColorScheme);
            }
        } else {
            if (isMatchMediaChangeEventListenerSupported) {
                darkScheme?.removeEventListener("change", handleColorScheme);
            } else {
                darkScheme?.removeListener(handleColorScheme);
            }
            disable();
        }
    }
    async function exportGeneratedCSS() {
        return await collectCSS();
    }
    const setFetchMethod = setFetchMethod$1;

    exports.auto = auto;
    exports.disable = disable;
    exports.enable = enable;
    exports.exportGeneratedCSS = exportGeneratedCSS;
    exports.forget = forget;
    exports.isEnabled = isEnabled;
    exports.setFetchMethod = setFetchMethod;
    // sobrio: for page.js, as forget
    exports.isRendering = isRendering;
    exports.setBeforeSlice = setBeforeSlice;
    exports.setRenderingListener = setRenderingListener;

    Object.defineProperty(exports, "__esModule", {value: true});
});
