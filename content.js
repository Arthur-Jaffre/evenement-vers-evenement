(() => {

    const REPLACEMENTS = [
        [/événements/g, "évènements"],
        [/Événements/g, "Évènements"],
        [/événement/g, "évènement"],
        [/Événement/g, "Évènement"]
    ];

    function remplacer(node) {

        if (node.nodeType === Node.TEXT_NODE) {

            let text = node.nodeValue;

            if (!text.includes("vénement"))
                return;

            for (const [regex, replacement] of REPLACEMENTS) {
                text = text.replace(regex, replacement);
            }

            node.nodeValue = text;
            return;
        }

        if (node.nodeType !== Node.ELEMENT_NODE)
            return;

        switch (node.tagName) {
            case "SCRIPT":
            case "STYLE":
            case "NOSCRIPT":
                return;
        }

        for (const enfant of node.childNodes) {
            remplacer(enfant);
        }
    }

    function traiter() {
        if (document.body) {
            remplacer(document.body);
        }
    }

    traiter();

    let scheduled = false;

    const observer = new MutationObserver(() => {

        if (scheduled)
            return;

        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            traiter();
        });

    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true
    });

})();