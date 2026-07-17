(() => {
    "use strict";

    const REGEX = /\b([Éé])vénement(s?)\b/g;

    // à ignorer
    const SKIP = new Set([
        "SCRIPT",
        "STYLE",
        "NOSCRIPT",
        "TEXTAREA",
        "INPUT",
        "OPTION",
        "CODE",
        "PRE",
        "SVG",
        "CANVAS"
    ]);

    function replaceText(text) {
        if (!text.includes("vénement"))
            return text;

        return text.replace(REGEX, (_, e, plural) => {
            return `${e}vènement${plural}`;
        });
    }

    function processTextNode(node) {
        const value = node.nodeValue;

        if (!value || !value.includes("vénement"))
            return;

        const replaced = replaceText(value);

        if (replaced !== value)
            node.nodeValue = replaced;
    }

    function process(root) {
        if (!root)
            return;

        if (root.nodeType === Node.TEXT_NODE) {
            processTextNode(root);
            return;
        }

        if (root.nodeType !== Node.ELEMENT_NODE)
            return;

        if (SKIP.has(root.tagName))
            return;

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {
                    const parent = node.parentElement;

                    if (!parent)
                        return NodeFilter.FILTER_REJECT;

                    if (SKIP.has(parent.tagName))
                        return NodeFilter.FILTER_REJECT;

                    if (!node.nodeValue.includes("vénement"))
                        return NodeFilter.FILTER_REJECT;

                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        let current;

        while ((current = walker.nextNode())) {
            processTextNode(current);
        }
    }

    // Premier passage
    process(document.body);

    // Gestion du contenu dynamique
    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                process(node);
            }

            if (
                mutation.type === "characterData" &&
                mutation.target.nodeType === Node.TEXT_NODE
            ) {
                processTextNode(mutation.target);
            }
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true
    });

})();